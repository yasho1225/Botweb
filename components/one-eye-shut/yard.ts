import * as THREE from "three";
import { legs, lenses, spots, type CourtId, type Lens, type Pose } from "./places";
import { displayFace, drawArt, type Art } from "./art";

/**
 * The yard: five courts whose light was calculated in Blender and stored in one picture per court.
 * The painted pictures are not in those files. Each is projected from its spot, exactly like the real trick:
 * a point gets paint if it can be seen from the spot and lies inside the picture.
 */

const COURTS = ["A", "B", "C", "D", "E", "G"] as const;
type Part = (typeof COURTS)[number];
type Meta = Record<Part, Record<"pos" | "uv" | "nor" | "col" | "idx", [offset: number, count: number]>>;
const DIR = "/one-eye-shut/";
/** Light is stored as (light / MAX) ^ (1 / 2.2). The light files are written with the same number. */
const LIGHT_MAX = 1.6;

const vertex = /* glsl */ `
in vec2 uvs; in vec4 tint;
out vec3 vW; out vec3 vN; out vec2 vU; out vec4 vC;
void main() { vW = position; vN = normal; vU = vec2(uvs.x, 1.0 - uvs.y); vC = tint; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tLight, tPaint, tChalk, tDepth; uniform mat4 paintM; uniform vec3 eye; uniform float hasLight, fill, chalk, painted;
in vec3 vW; in vec3 vN; in vec2 vU; in vec4 vC; out vec4 o;
float h(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() {
  vec3 light = mix(vec3(0.72), pow(texture(tLight, vU).rgb, vec3(2.2)) * ${LIGHT_MAX.toFixed(2)}, hasLight);
  light = mix(vec3(0.72), light, vC.a);
  vec3 base = pow(vC.rgb, vec3(2.2));
  float grain = n(vW * 2.3) * 0.6 + n(vW * vec3(9.0, 5.0, 9.0)) * 0.4;
  if (painted > 0.5) {
    vec4 p = paintM * vec4(vW, 1.0); vec2 q = p.xy / p.w * 0.5 + 0.5;
    if (p.w > 0.0 && q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
      vec3 to = eye - vW; float d = length(to); float facing = dot(normalize(vN), to / d);
      vec2 e = vec2(1.0 / 1536.0, 0.0); // the farthest of the neighbours, so no thin line is left where one thing hides another
      float far = max(texture(tDepth, q).r, max(max(texture(tDepth, q + e.xy).r, texture(tDepth, q - e.xy).r), max(texture(tDepth, q + e.yx).r, texture(tDepth, q - e.yx).r)));
      float seen = step(d, far + 0.05 + 0.0016 * d / max(facing, 0.03)) * step(0.0, facing);
      vec4 a = texture(tPaint, q); a.a *= seen * smoothstep(0.0, 0.004, fill * 1.01 - q.x);
      if (a.a > 0.003) base = mix(base, pow(a.rgb / max(texture(tPaint, q).a, 0.01), vec3(2.2)), a.a);
      float c = texture(tChalk, q).a * seen * chalk; base = mix(base, vec3(0.95), c * (0.55 + 0.45 * grain));
    }
  }
  vec3 col = base * light * 1.1 * (0.95 + 0.1 * grain);
  o = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

const depthFragment = /* glsl */ `precision highp float; uniform vec3 eye; in vec3 vW; out vec4 o; void main() { o = vec4(length(vW - eye), 0.0, 0.0, 1.0); }`;

export type Offset = { x: number; y: number; z: number };
export type YardState = { ready: boolean; failed: boolean; near: CourtId | "top"; aside: boolean; moved: boolean; walking: boolean };

const toThree = (x: number, y: number, z: number) => new THREE.Vector3(x, z, -y);
const rad = Math.PI / 180;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Smooth curve through a list of poses. */
function along(list: Pose[], t: number): Pose {
  const n = list.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i;
  const at = (k: number) => list[clamp(k, 0, n)];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const cr = (k: "x" | "y" | "z" | "yaw" | "pitch") => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f);
  return { x: cr("x"), y: cr("y"), z: cr("z"), yaw: cr("yaw"), pitch: cr("pitch"), lens: t < 1 ? b.lens : c.lens };
}

export class Yard {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(50, 1, 0.08, 220);
  private mats = {} as Record<Part, THREE.ShaderMaterial>;
  private meshes = {} as Record<Part, THREE.Mesh>;
  private depth = {} as Partial<Record<CourtId, THREE.WebGLRenderTarget>>;
  private depthMat: THREE.ShaderMaterial;
  private blank: THREE.DataTexture;
  private w = 1; private h = 1; private raf = 0; private last = 0; private dead = false;
  private leg: Pose[] = [spots.A, spots.A]; private t = 0;
  private off: Offset = { x: 0, y: 0, z: 0 }; private goal: Offset = { x: 0, y: 0, z: 0 }; private speed: Offset = { x: 0, y: 0, z: 0 };
  private stiff = 26; private covered = 0;
  private listeners = new Set<() => void>(); private frames = new Set<() => void>();
  private arts = {} as Partial<Record<CourtId, Art>>;
  private painted = new Set<string>();
  state: YardState = { ready: false, failed: false, near: "A", aside: false, moved: false, walking: false };

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the shader writes screen values itself
    this.renderer.setClearColor(0, 0);
    this.camera.rotation.order = "YXZ";
    this.blank = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.blank.needsUpdate = true;
    this.depthMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vertex, fragmentShader: depthFragment, uniforms: { eye: { value: new THREE.Vector3() } }, side: THREE.DoubleSide });
  }

  /* ---- loading ---- */
  async load(first: CourtId) {
    const [meta, bin] = await Promise.all([fetch(`${DIR}yard.json`).then((r) => r.json() as Promise<Meta>), fetch(`${DIR}yard.bin`).then((r) => r.arrayBuffer())]);
    if (this.dead) return;
    for (const id of COURTS) {
      const m = meta[id], g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(bin, ...m.pos), 3));
      g.setAttribute("uvs", new THREE.BufferAttribute(new Uint16Array(bin, ...m.uv), 2, true));
      g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(bin, ...m.nor), 4, true));
      g.setAttribute("tint", new THREE.BufferAttribute(new Uint8Array(bin, ...m.col), 4, true));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, ...m.idx), 1));
      const u = { tLight: { value: this.blank }, tPaint: { value: this.blank }, tChalk: { value: this.blank }, tDepth: { value: this.blank }, paintM: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, hasLight: { value: 0 }, fill: { value: 1 }, chalk: { value: 0 }, painted: { value: 0 } };
      this.mats[id] = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vertex, fragmentShader: fragment, uniforms: u, side: THREE.DoubleSide });
      this.meshes[id] = new THREE.Mesh(g, this.mats[id]);
      this.scene.add(this.meshes[id]);
    }
    await document.fonts.load(`100px ${displayFace()}`, "ONEYSHUT").catch(() => null);
    await this.light(first);
    if (this.dead) return;
    this.paintAll();
    this.set({ ready: true });
    this.draw();
    for (const id of COURTS) if (id !== first) { await this.light(id); if (this.dead) return; this.wake(); }
  }

  private async light(id: Part) {
    const small = Math.min(screen.width, screen.height) < 700 || this.renderer.capabilities.maxTextureSize < 4096;
    try {
      const blob = await fetch(`${DIR}light-${id}${small && id !== "G" ? "-s" : ""}.webp`).then((r) => r.blob());
      const bmp = await createImageBitmap(blob);
      if (this.dead) return bmp.close();
      const t = new THREE.Texture(bmp as unknown as HTMLImageElement);
      t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; t.onUpdate = () => bmp.close();
      this.renderer.initTexture(t);
      this.mats[id].uniforms.tLight.value = t; this.mats[id].uniforms.hasLight.value = 1;
    } catch { /* the court stays evenly lit */ }
  }

  /* ---- painting ---- */
  private get tall() { return this.w / this.h < 0.8; }

  private paintAll() {
    const shape = this.tall ? "tall" : "wide";
    if (this.painted.has(shape)) return;
    this.painted.clear(); this.painted.add(shape);
    this.paint("A", { kind: "sign" }, "spot"); this.paint("B", { kind: "sun" }, "spot");
    if (this.arts.E) this.paint("E", this.arts.E, "spot");
  }

  /**
   * Paints a picture into a court. The first time, and with `from`, it also decides where the picture is seen from:
   * its own spot, or wherever the camera stands now. Later calls only change the paint.
   */
  paint(id: CourtId, art: Art, from?: "spot" | "here") {
    this.arts[id] = art;
    const mat = this.mats[id];
    if (!mat) return;
    const u = mat.uniforms, lens = this.lensFor(id === "A" ? "sign" : id === "B" ? "sun" : "word");
    const drawn = drawArt(art, lens, this.tall);
    const tex = (key: "tPaint" | "tChalk", c: HTMLCanvasElement | null) => {
      if (u[key].value !== this.blank) u[key].value.dispose();
      if (!c) { u[key].value = this.blank; return; }
      const t = new THREE.CanvasTexture(c);
      t.anisotropy = 8; t.premultiplyAlpha = true; t.minFilter = THREE.LinearMipmapLinearFilter;
      u[key].value = t;
    };
    tex("tPaint", drawn.paint); tex("tChalk", drawn.chalk);
    if (!u.painted.value || from) this.aim(id, lens, from === "here");
    this.wake();
  }

  /** A second camera, standing on the spot, sees exactly the picture. What it sees gets paint; what is hidden from it does not. */
  private aim(id: CourtId, lens: { u: number; v: number; hu: number; hv: number }, here: boolean) {
    const u = this.mats[id].uniforms, cam = new THREE.PerspectiveCamera(), n = 0.1;
    cam.rotation.order = "YXZ";
    if (here) { cam.position.copy(this.camera.position); cam.rotation.copy(this.camera.rotation); }
    else cam.position.copy(toThree(spots[id].x, spots[id].y, spots[id].z));
    // Three works the projection out again from these if we let it, so the lens is set by hand and kept.
    cam.projectionMatrix.makePerspective((lens.u - lens.hu) * n, (lens.u + lens.hu) * n, (lens.v + lens.hv) * n, (lens.v - lens.hv) * n, n, 90);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.updateMatrixWorld();
    u.paintM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    u.eye.value.copy(cam.position); u.painted.value = 1;
    const target = this.depth[id] ??= new THREE.WebGLRenderTarget(1536, 1536, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.depthMat.uniforms.eye.value.copy(cam.position);
    const mesh = this.meshes[id], only = new THREE.Scene();
    mesh.material = this.depthMat; only.add(mesh);
    this.renderer.setRenderTarget(target);
    this.renderer.render(only, cam);
    this.renderer.setRenderTarget(null);
    mesh.material = this.mats[id]; this.scene.add(mesh);
    u.tDepth.value = target.texture;
  }

  /** How far a picture has got: chalk outline 0 to 1, paint from left to right 0 to 1. */
  stage(id: CourtId, chalk: number, fill: number) {
    const u = this.mats[id]?.uniforms;
    if (!u || (u.chalk.value === chalk && u.fill.value === fill)) return;
    u.chalk.value = chalk; u.fill.value = fill; this.wake();
  }

  /* ---- standing and walking ---- */
  private lensFor(name: Lens) { const l = lenses[name]; return this.tall && l.tall ? { ...l, ...l.tall } : l; }

  /** 0 = the first spot, 1 = the next... Between whole numbers the visitor is walking. */
  walk(p: number) {
    const i = clamp(Math.floor(p), 0, legs.length - 1), t = clamp(p - i, 0, 1);
    this.leg = legs[i]; this.t = smooth(t); this.near(this.leg, t); this.wake();
  }
  stand(pose: Pose) { this.leg = [pose, pose]; this.t = 0; this.near(this.leg, 0); this.wake(); }
  private near(leg: Pose[], t: number) {
    const p = t < 0.5 ? leg[0] : leg[leg.length - 1];
    const near = (Object.keys(spots) as (CourtId | "top")[]).find((k) => spots[k] === p) ?? this.state.near;
    const walking = t > 0.05 && t < (p === spots.top ? 0.94 : 0.72);
    if (near !== this.state.near || walking !== this.state.walking) this.set({ near, walking });
  }

  /** Steps away from the spot, in metres. */
  step(goal: Offset, opts: { aside?: boolean; quick?: boolean; soft?: boolean } = {}) {
    this.goal = goal; this.stiff = opts.soft ? 5 : 26;
    if (opts.quick || this.still) { this.off = { ...goal }; this.speed = { x: 0, y: 0, z: 0 }; }
    const aside = opts.aside ?? false, moved = Math.hypot(goal.x, goal.y, goal.z) > 0.02;
    if (aside !== this.state.aside || moved !== this.state.moved) this.set({ aside, moved });
    this.wake();
  }
  get offset() { return this.goal; }

  /* ---- drawing ---- */
  resize() {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.w = r.width; this.h = r.height;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.w < 700 ? 2 : 1.75));
    this.renderer.setSize(this.w, this.h, false);
    if (this.state.ready) this.paintAll();
    this.wake();
  }

  /** How many pixels at the bottom the tool covers, so the word is always painted above it. */
  cover(px: number) { if (this.covered !== px) { this.covered = px; this.wake(); } }

  /** Focal length and centre in pixels that put a picture inside the free part of the window. */
  private frame(name: Lens) {
    const l = this.lensFor(name), s = [...(this.tall ? l.safeTall : l.safe)];
    if (name === "word" && this.covered) { s[2] = 0.05; s[3] = Math.max(0.2, 1 - this.covered / this.h - 0.04); }
    const f = Math.min(((s[1] - s[0]) * this.w) / (2 * l.hu), ((s[3] - s[2]) * this.h) / (2 * l.hv));
    return { f, cx: ((s[0] + s[1]) / 2) * this.w - f * l.u, cy: ((s[2] + s[3]) / 2) * this.h + f * l.v };
  }

  private pose() {
    const leg = this.leg, p = along(leg, this.t);
    const a = this.frame(leg[0].lens), b = this.frame(leg[leg.length - 1].lens), m = smooth(this.t), mix = (x: number, y: number) => x + (y - x) * m;
    const f = Math.exp(mix(Math.log(a.f), Math.log(b.f))), cx = mix(a.cx, b.cx), cy = mix(a.cy, b.cy);
    const { x, y, z } = this.off;
    this.camera.position.copy(toThree(p.x + x, p.y + y, Math.max(0.5, p.z + z)));
    const reach = p.reach ?? 10;
    this.camera.rotation.set((p.pitch - Math.atan2(z, reach) / rad) * rad, -(p.yaw - Math.atan2(x, reach - y) / rad) * rad, 0);
    const n = 0.08;
    this.camera.projectionMatrix.makePerspective((-cx / f) * n, ((this.w - cx) / f) * n, (cy / f) * n, (-(this.h - cy) / f) * n, n, 220);
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    this.camera.updateMatrixWorld();
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (this.dead || !this.state.ready) return;
    // small steps, so a slow frame moves as far as it should and the spring stays calm
    const dt = Math.min(0.2, this.last ? (now - this.last) / 1000 : 0.016), steps = Math.ceil(dt / 0.012); this.last = now;
    let busy = false;
    for (const k of ["x", "y", "z"] as const) {
      const c = 2 * Math.sqrt(this.stiff);
      for (let i = 0; i < steps; i++) {
        this.speed[k] += ((this.goal[k] - this.off[k]) * this.stiff - this.speed[k] * c) * (dt / steps);
        this.off[k] += this.speed[k] * (dt / steps);
      }
      if (Math.abs(this.goal[k] - this.off[k]) > 0.0008 || Math.abs(this.speed[k]) > 0.002) busy = true;
      else { this.off[k] = this.goal[k]; this.speed[k] = 0; }
    }
    this.draw();
    if (busy) this.wake(); else this.last = 0;
  };
  private draw() { this.pose(); this.renderer.render(this.scene, this.camera); this.frames.forEach((f) => f()); }
  wake() { if (!this.raf && !this.dead) { this.raf = requestAnimationFrame(this.tick); } }

  /** Where a point of the yard is on the screen, in pixels. */
  project(x: number, y: number, z: number) {
    const v = toThree(x, y, z).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h, front: v.z < 1 };
  }
  /** Where the visitor stands: metres east and north, and the direction in degrees. */
  get here() { const p = this.camera.position; return { x: p.x, y: -p.z, yaw: -this.camera.rotation.y / rad }; }

  picture(): Promise<Blob | null> { this.draw(); return new Promise((done) => this.canvas.toBlob(done, "image/png")); }

  /* ---- telling React ---- */
  private set(s: Partial<YardState>) { this.state = { ...this.state, ...s }; this.listeners.forEach((f) => f()); }
  subscribe = (f: () => void) => { this.listeners.add(f); return () => { this.listeners.delete(f); }; };
  onFrame(f: () => void) { this.frames.add(f); return () => { this.frames.delete(f); }; }
  fail() { this.set({ failed: true }); }

  dispose() {
    this.dead = true; cancelAnimationFrame(this.raf);
    for (const id of COURTS) {
      this.meshes[id]?.geometry.dispose();
      const m = this.mats[id];
      if (m) { for (const k of ["tLight", "tPaint", "tChalk"]) m.uniforms[k].value.dispose(); m.dispose(); }
    }
    Object.values(this.depth).forEach((d) => d?.dispose()); this.depthMat.dispose(); this.renderer.dispose();
  }
}
