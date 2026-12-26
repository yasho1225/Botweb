import {
  BufferAttribute, CanvasTexture, DoubleSide, Group, LinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer,
} from "three";

export type TabText = { title: string; note: string };
type Strip = {
  group: Group; mesh: Mesh; geo: PlaneGeometry; mat: ShaderMaterial; w: number; len: number;
  bend: number; bendV: number; twist: number; twistV: number; pull: number; want: number;
  state: "on" | "tearing" | "free" | "gone"; t: number; vx: number; vy: number; spin: number; held: boolean;
};

const ROWS = 18;
const vertex = /* glsl */ `
  uniform float uShadow; uniform vec2 uShift;
  varying vec2 vUv; varying vec3 vN; varying float vZ;
  void main() {
    vUv = uv; vN = normalize(normalMatrix * normal);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vZ = w.z;
    if (uShadow > 0.5) w.xyz = vec3(w.x + uShift.x + w.z * 0.42, w.y - uShift.y - w.z * 0.55, -1.0);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const fragment = /* glsl */ `
  uniform sampler2D uMap; uniform vec3 uPaper; uniform float uShadow; uniform float uAlpha;
  varying vec2 vUv; varying vec3 vN; varying float vZ;
  void main() {
    if (uShadow > 0.5) { gl_FragColor = vec4(0.0, 0.06, 0.04, uAlpha); return; }
    vec3 n = normalize(gl_FrontFacing ? vN : -vN);
    float lit = dot(n, normalize(vec3(-0.5, 0.62, 0.72)));
    float shade = clamp(0.44 + 0.80 * lit, 0.42, 1.12);
    vec4 ink = texture2D(uMap, vUv);
    vec3 col = gl_FrontFacing ? mix(uPaper, ink.rgb, ink.a) : mix(uPaper, vec3(1.0), 0.18);
    // Thin paper lets a little light through on the side turned away from the sun.
    col *= shade;
    gl_FragColor = vec4(col, 1.0);
  }`;

function print(text: TabText, w: number, len: number, ink: string, title: string, body: string) {
  const c = document.createElement("canvas"), k = 2;
  c.width = Math.round(w * k); c.height = Math.round(len * k);
  const x = c.getContext("2d")!;
  x.scale(k, k); x.fillStyle = ink; x.textBaseline = "alphabetic";
  // Turned a quarter, reading down the strip, the way take-one flyers are cut.
  x.translate(0, 0); x.rotate(Math.PI / 2);
  const room = len - 30;
  let size = Math.min(w * 0.5, 62);
  x.font = `900 ${size}px ${title}`;
  size = Math.min(size, (size * room) / x.measureText(text.title).width);
  x.font = `900 ${size}px ${title}`;
  const small = Math.max(12, Math.min(15, w * 0.15));
  const block = size * 0.74 + (text.note ? small * 1.5 : 0);
  const top = -(w + block) / 2 + size * 0.72;
  x.fillText(text.title, 18, top);
  if (text.note) { x.font = `500 ${small}px ${body}`; x.fillText(text.note, 19, top + small * 1.42, room); }
  const t = new CanvasTexture(c);
  t.minFilter = LinearFilter; t.generateMipmaps = false; t.premultiplyAlpha = false;
  return t;
}

/**
 * The fringe of the flyer. Every strip is a real sheet of points bent by the wind, by the pointer and by being pulled.
 * One scene unit is one CSS pixel at the wall, so the strips meet the HTML flyer exactly.
 */
export class TabsScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(30, 1, 10, 6000);
  private strips: Strip[] = [];
  private raf = 0; private last = 0; private time = 0; private on = false;
  private pointer = { x: -9999, y: -9999, v: 0 };
  private box = { w: 1, h: 1 };
  onFrame?: () => void;

  constructor(private canvas: HTMLCanvasElement, private look: { paper: string; ink: string; title: string; body: string }) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    this.renderer.setClearColor(0, 0);
  }

  layout(w: number, h: number, places: { x: number; y: number; w: number; len: number; text: TabText; gone: boolean }[]) {
    this.box = { w, h };
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setSize(w, h, false);
    const d = 1700;
    this.camera.fov = (2 * Math.atan(h / 2 / d) * 180) / Math.PI;
    this.camera.aspect = w / h; this.camera.position.set(0, 0, d); this.camera.updateProjectionMatrix();
    this.clear();
    const hex = this.look.paper;
    const paper = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    places.forEach((p) => {
      const geo = new PlaneGeometry(p.w, p.len, 2, ROWS);
      const uniforms = () => ({ uMap: { value: map }, uPaper: { value: paper }, uShadow: { value: 0 }, uAlpha: { value: 0 }, uShift: { value: new Vector2() } });
      const map = print(p.text, p.w, p.len, this.look.ink, this.look.title, this.look.body);
      const mat = new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: uniforms(), side: DoubleSide, transparent: true });
      const mesh = new Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 1; // drawn after every shadow, so none falls on a neighbour
      const group = new Group(); group.add(mesh);
      // Three soft copies stand in for the blurred edge of a sunlit shadow.
      [[5, 7, 0.16], [9, 12, 0.12], [14, 18, 0.08]].forEach(([sx, sy, a]) => {
        const m = new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: uniforms(), side: DoubleSide, transparent: true, depthWrite: false, depthTest: false });
        m.uniforms.uShadow.value = 1; m.uniforms.uAlpha.value = a; m.uniforms.uShift.value.set(sx, sy);
        const s = new Mesh(geo, m); s.frustumCulled = false; s.renderOrder = -1; group.add(s);
      });
      group.position.set(p.x + p.w / 2 - w / 2, h / 2 - p.y, 0);
      group.visible = !p.gone;
      this.scene.add(group);
      this.strips.push({ group, mesh, geo, mat, w: p.w, len: p.len, bend: 0, bendV: 0, twist: 0, twistV: 0, pull: 0, want: 0, state: p.gone ? "gone" : "on", t: 0, vx: 0, vy: 0, spin: 0, held: false });
    });
    this.step(0.016); this.renderer.render(this.scene, this.camera);
  }

  move(x: number, y: number) { const dx = x - this.pointer.x; if (Math.abs(dx) < 200) this.pointer.v += dx * 0.02; this.pointer.x = x; this.pointer.y = y; }
  leave() { this.pointer.x = this.pointer.y = -9999; }
  hover(i: number, on: boolean) { if (this.strips[i]) this.strips[i].want = on ? 1 : 0; }
  pull(i: number, dy: number) { if (this.strips[i]?.state === "on") this.strips[i].pull = Math.max(0, dy); }
  tear(i: number) { const s = this.strips[i]; if (s && s.state === "on") { s.state = "tearing"; s.t = 0; } }

  play() { if (this.on) return; this.on = true; this.last = performance.now(); const f = (n: number) => { if (!this.on) return; this.raf = requestAnimationFrame(f); this.step(Math.min(0.033, (n - this.last) / 1000)); this.last = n; this.renderer.render(this.scene, this.camera); }; this.raf = requestAnimationFrame(f); }
  pause() { this.on = false; cancelAnimationFrame(this.raf); }

  private step(dt: number) {
    const T = (this.time += dt);
    this.pointer.v *= Math.exp(-dt * 5);
    this.strips.forEach((s, i) => {
      if (s.state === "gone") return;
      const cx = s.group.position.x + this.box.w / 2;
      // A gust runs along the wall from left to right, so neighbours lift one after another.
      const gust = Math.pow(Math.max(0, Math.sin(T * 0.75 - cx * 0.0032)), 3) * 0.62 + Math.sin(T * 1.9 + i * 1.7) * 0.05;
      const near = Math.exp(-Math.pow((this.pointer.x - cx) / (s.w * 1.1), 2)) * (this.pointer.y > this.box.h / 2 - s.group.position.y - 20 ? 1 : 0);
      const taut = Math.min(1, s.pull / 30);
      const goal = (0.13 + gust + near * 0.35 + s.want * 0.25) * (1 - taut);
      s.bendV += ((goal - s.bend) * 46 - s.bendV * 6.5) * dt; s.bend += s.bendV * dt;
      const turn = (Math.sin(T * 1.1 + i * 2.1) * 0.09 + gust * 0.22 * Math.sin(i * 5.3 + 1) + near * this.pointer.v * 0.5) * (1 - taut);
      s.twistV += ((turn - s.twist) * 40 - s.twistV * 5) * dt; s.twist += s.twistV * dt;
      if (s.state === "tearing") {
        s.t += dt / 0.16;
        s.group.rotation.z = -0.2 * Math.min(1, s.t);
        s.group.position.y -= 60 * dt;
        if (s.t >= 1) { s.state = "free"; s.vy = -120; s.vx = 60 + (i % 3) * 40; s.spin = 1.6 + (i % 2) * 1.4; s.t = 0; }
      } else if (s.state === "free") {
        s.t += dt; s.vy -= 2100 * dt; s.vy *= Math.exp(-dt * 1.2);
        s.group.position.x += (s.vx + Math.sin(s.t * 9) * 160) * dt; s.group.position.y += s.vy * dt; s.group.position.z += 260 * dt;
        s.group.rotation.x += s.spin * dt; s.group.rotation.z -= dt * 0.9; s.bend = 0.5 + Math.sin(s.t * 12) * 0.4;
        if (s.group.position.y < -this.box.h) { s.state = "gone"; s.group.visible = false; }
      }
      this.shape(s);
    });
  }

  private shape(s: Strip) {
    const p = s.geo.attributes.position as BufferAttribute;
    let y = 0, z = 0;
    const stretch = 1 + Math.min(0.05, s.pull * 0.0011), ds = (s.len / ROWS) * stretch;
    for (let r = 0; r <= ROWS; r++) {
      const f = r / ROWS;
      if (r) { const a = s.bend * (0.25 + 1.5 * f * f); y -= Math.cos(a) * ds; z += Math.sin(a) * ds; }
      const tw = s.twist * f * f * 2.2, c = Math.cos(tw), n = Math.sin(tw);
      for (let k = 0; k < 3; k++) { const x = (k / 2 - 0.5) * s.w; p.setXYZ(r * 3 + k, x * c, y, z + x * n); }
    }
    p.needsUpdate = true; s.geo.computeVertexNormals();
  }

  private clear() {
    this.strips.forEach((s) => { s.group.children.forEach((c) => ((c as Mesh).material as ShaderMaterial).dispose()); (s.mat.uniforms.uMap.value as CanvasTexture).dispose(); s.geo.dispose(); this.scene.remove(s.group); });
    this.strips = [];
  }
  dispose() { this.pause(); this.clear(); this.renderer.dispose(); }
}
