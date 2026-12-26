import * as THREE from "three";
import town from "@/lib/town.json";

/**
 * The town: one mesh, lit once in Blender for day, for night and for lamplight, and coloured here.
 * Every building carries a number. A small table says, for each number, whether that group can be found (red),
 * whether it is standing yet, how far it is lifted and whether its lights are on.
 */

/** Where the camera stands. `shift` slides the picture across the window so words have room beside it. */
export type View = { at: [number, number, number]; to: [number, number, number]; fov: number; shift: [number, number]; night: number };

const IDS = 128;
export const byName = (n: string) => town.buildings.find((b) => b[1] === n)![0] as number;
const boxes = town.buildings.filter((b) => !["stake", "string", "frame", "walls", "lid", "fit"].includes(b[1] as string) && !(b[1] as string).startsWith("screen")).map(([id, , c, s, r]) => {
  const [x, y, z] = c as number[], [w, d, h] = s as number[];
  return { id: id as number, box: new THREE.Box3(new THREE.Vector3(-w / 2, 0, -d / 2), new THREE.Vector3(w / 2, h, d / 2)), inv: new THREE.Matrix4().makeRotationY(((r as number) * Math.PI) / 180).setPosition(x, z, -y).invert() };
});

const vertex = /* glsl */ `
attribute vec2 luv; attribute float bid; attribute float kind;
uniform sampler2D state; uniform sampler2D home; uniform float still;
varying vec2 vUv; varying float vOn; varying float vLamp; varying float vId; varying vec3 vPos; flat varying int vKind;
void main() {
  float u = (bid + 0.5) / ${IDS}.0;
  vec4 s = texture2D(state, vec2(u, 0.5)); vec4 h = texture2D(home, vec2(u, 0.5));
  vec3 p = position;
  if (bid > 0.5) { p.y = h.y + (p.y - h.y) * s.g + s.b; if (s.g < 0.004) p = vec3(0.0, -50.0, 0.0); }
  vUv = luv; vOn = s.r; vLamp = s.a; vId = bid; vPos = p; vKind = int(kind + 0.5);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D dayMap; uniform sampler2D nightMap; uniform sampler2D lampMap;
uniform float night; uniform float alpha; uniform float glow; uniform vec3 sky; uniform vec4 lit[8];
varying vec2 vUv; varying float vOn; varying float vLamp; varying float vId; varying vec3 vPos; flat varying int vKind;
vec3 c(int h) { return vec3(float((h >> 16) & 255), float((h >> 8) & 255), float(h & 255)) / 255.0; }
void main() {
  float d = texture2D(dayMap, vUv).r; d = d * d; float n = texture2D(nightMap, vUv).r; n = n * n; float l = texture2D(lampMap, vUv).r; l = l * l;
  // Shade and sunlit side of each material: wall and land, glass, roof, white trim, road, water, leaf, screen.
  vec3 lo = c(0x6f9ce2), hi = c(0xb9d6fb), nl = c(0x0a1846), nh = c(0x1c3886);
  vec3 rlo = c(0xb3222b), rhi = c(0xff5546), rnl = c(0x4a0e33), rnh = c(0xc93247);
  if (vKind == 1) { lo = c(0x2c55aa); hi = c(0x5c8ae0); nl = c(0x060f30); nh = c(0x14296b); rlo = c(0x701222); rhi = c(0xa31d2c); rnl = nl; rnh = nh; }
  else if (vKind == 2) { lo = c(0x5c8bd8); hi = c(0xa3c6f7); nl = c(0x081440); nh = c(0x1e3a88); rlo = c(0x951824); rhi = c(0xec3a33); rnl = c(0x3d0a2c); rnh = c(0x97203c); }
  else if (vKind == 3) { lo = c(0xa4c4f3); hi = c(0xffffff); nl = c(0x1c3277); nh = c(0x5f80cf); rlo = c(0xf3b4b0); rhi = c(0xffffff); rnl = c(0x6d2a4c); rnh = c(0xe58f97); }
  else if (vKind == 4) { lo = c(0x9fc0f2); hi = c(0xf6faff); nl = c(0x12265f); nh = c(0x3d60bb); }
  else if (vKind == 5) { lo = c(0x4a80dc); hi = c(0x7fb0f5); nl = c(0x071238); nh = c(0x16307c); }
  else if (vKind == 6) { lo = c(0x5785d6); hi = c(0x9dc3f8); nl = c(0x081440); nh = c(0x1f3c8c); }
  vec3 day = mix(mix(lo, hi, d), mix(rlo, rhi, d), vOn);
  vec3 dark = mix(mix(nl, nh, n), mix(rnl, rnh, n), vOn);
  // Lamplight only falls where somebody is in: on their own walls, and on the ground near them.
  float near = vLamp;
  if (vId < 0.5) for (int i = 0; i < 8; i++) near = max(near, lit[i].w * smoothstep(9.0, 3.0, distance(vPos.xz, lit[i].xz)));
  dark += vec3(1.0, 0.66, 0.26) * l * near * 1.15;
  if (vKind == 1) { dark = mix(dark, vec3(1.0, 0.83, 0.46), vLamp); }
  vec3 col = mix(day, dark, night);
  float far = smoothstep(40.0, 78.0, length(vPos.xz * vec2(1.0, 1.06) + vec2(0.0, 2.0)));
  gl_FragColor = vec4(mix(col, sky, far), alpha);
}`;

const screenVertex = `uniform vec2 grow; varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const screenFragment = `precision highp float; uniform sampler2D map; uniform float on; varying vec2 vUv; void main(){ vec4 t = texture2D(map, vUv); gl_FragColor = vec4(t.rgb * on, t.a); }`;

const DAY = new THREE.Color().setHex(0xb9d6fb, THREE.LinearSRGBColorSpace), NIGHT = new THREE.Color().setHex(0x1c3886, THREE.LinearSRGBColorSpace);

async function inflate(url: string) {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error("no town");
  return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

export class TownScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(30, 1, 2, 400);
  private scene = new THREE.Scene();
  private state = new Float32Array(IDS * 4);
  private stateTex: THREE.DataTexture;
  private homeTex: THREE.DataTexture;
  private shared: Record<string, THREE.IUniform>;
  private screens: THREE.ShaderMaterial[] = [];
  private sign?: { ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; mesh: THREE.Mesh; text: string };
  private ray = new THREE.Raycaster();
  /** What each building should look like. The scene eases toward it. */
  readonly want = Array.from({ length: IDS }, () => ({ on: 0, show: 1, lift: 0, lamp: 0 }));
  readonly sky = new THREE.Color();
  size = { w: 1, h: 1 };
  private bin: THREE.Texture[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the colours above are final
    this.stateTex = new THREE.DataTexture(this.state, IDS, 1, THREE.RGBAFormat, THREE.FloatType);
    const home = new Float32Array(IDS * 4);
    for (const [id, , c] of town.buildings) { const [x, y, z] = c as number[]; home.set([x, z, -y, 0], (id as number) * 4); }
    this.homeTex = new THREE.DataTexture(home, IDS, 1, THREE.RGBAFormat, THREE.FloatType);
    this.homeTex.needsUpdate = true;
    for (let i = 0; i < IDS; i++) this.state[i * 4 + 1] = 1;
    this.shared = {
      state: { value: this.stateTex }, home: { value: this.homeTex }, night: { value: 0 }, sky: { value: this.sky }, still: { value: 0 }, glow: { value: 0 },
      dayMap: { value: null }, nightMap: { value: null }, lampMap: { value: null }, lit: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
    };
  }

  private texture(url: string, mips = true) {
    return new THREE.TextureLoader().loadAsync(url).then((t) => {
      t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      this.bin.push(t);
      return t;
    });
  }

  async load(small: boolean) {
    const big = !small && this.renderer.capabilities.maxTextureSize >= 4096;
    const [buf, day, night, lamp] = await Promise.all([inflate("/botweb/town.bin"), this.texture(`/botweb/light-day${big ? "" : "-s"}.webp`, big), this.texture("/botweb/light-night.webp", false), this.texture("/botweb/light-lamp.webp", false)]);
    Object.assign(this.shared.dayMap, { value: day }); Object.assign(this.shared.nightMap, { value: night }); Object.assign(this.shared.lampMap, { value: lamp });
    let at = 0;
    town.meta.forEach(([nv, ni], k) => {
      const axis = (n: number, s: number, norm: number) => {
        const out = new Float32Array(nv * n), src = new Int16Array(buf, at, nv * n);
        for (let a = 0; a < n; a++) for (let i = 0; i < nv; i++) out[i * n + a] = src[a * nv + i] / s + norm;
        at += nv * n * 2;
        return new THREE.BufferAttribute(out, n);
      };
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", axis(3, town.scale, 0));
      g.setAttribute("luv", axis(2, 65535, 32768 / 65535));
      const lv = g.getAttribute("luv"); for (let i = 0; i < nv; i++) lv.setY(i, 1 - lv.getY(i));
      g.setAttribute("bid", new THREE.BufferAttribute(new Uint8Array(buf, at, nv), 1)); at += nv;
      g.setAttribute("kind", new THREE.BufferAttribute(new Uint8Array(buf, at, nv), 1)); at += nv;
      at += (4 - (at % 4)) % 4;
      const d = new Int32Array(buf, at, ni), idx = new Uint32Array(ni); at += ni * 4;
      for (let i = 0, v = 0; i < ni; i++) idx[i] = v += d[i];
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      const m = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: { ...this.shared, alpha: { value: 1 } }, transparent: k === 2, polygonOffset: k === 2, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; if (k === 2) { mesh.renderOrder = 2; this.shadow = m; }
      this.scene.add(mesh);
    });
  }
  private shadow?: THREE.ShaderMaterial;

  /** Hangs the first screen of each example site on its board at the edge of town. */
  async hang(urls: string[]) {
    await Promise.all(urls.map(async (u, i) => {
      const t = await this.texture(u); t.flipY = true; t.needsUpdate = true;
      const b = town.buildings.find((x) => x[1] === `screen${i}`)!, [x, y] = b[2] as number[], [w, h, z] = b[3] as number[];
      const m = new THREE.ShaderMaterial({ vertexShader: screenVertex, fragmentShader: screenFragment, uniforms: { map: { value: t }, on: { value: 0.35 }, grow: { value: new THREE.Vector2(1, 1) } } });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.y = ((b[4] as number) * Math.PI) / 180; p.position.set(x, z + h / 2, -y); p.translateZ(0.05);
      this.screens[i] = m; this.scene.add(p);
    }));
  }
  screen(i: number, on: number) { const u = this.screens[i]?.uniforms.on; if (!u) return false; const d = on - u.value; u.value += Math.abs(d) < 0.01 ? d : d * 0.14; return Math.abs(d) > 0.01; }

  /** The board over the new building's door. It takes whatever name is typed into the form. */
  name(text: string, font: string) {
    if (!this.sign) {
      const c = document.createElement("canvas"); c.width = 1024; c.height = 140;
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8;
      const b = town.buildings.find((x) => x[1] === "fit")!, [x, y] = b[2] as number[], d = (b[3] as number[])[1];
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.615), new THREE.ShaderMaterial({ vertexShader: screenVertex, fragmentShader: screenFragment, uniforms: { map: { value: tex }, on: { value: 1 }, grow: { value: new THREE.Vector2(1, 1) } }, transparent: true }));
      mesh.rotation.y = ((b[4] as number) * Math.PI) / 180; mesh.position.set(x, 1.58, -y); mesh.translateZ(d / 2 + 0.23); mesh.renderOrder = 3;
      this.scene.add(mesh); this.sign = { ctx: c.getContext("2d")!, tex, mesh, text: "\0" };
    }
    if (this.sign.text === text) return;
    this.sign.text = text;
    const { ctx, tex } = this.sign, W = 1024;
    ctx.clearRect(0, 0, W, 140); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    let s = 96; do { ctx.font = `${s}px ${font}`; s -= 4; } while (s > 24 && ctx.measureText(text).width > W - 70);
    ctx.fillText(text, W / 2, 64); tex.needsUpdate = true;
  }

  resize(w: number, h: number) {
    this.size = { w, h };
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 800 ? 2 : 1.75));
    this.renderer.setSize(w, h, false);
  }

  /** Which building is under the pointer. x and y run from -1 to 1. */
  pick(x: number, y: number) {
    this.ray.setFromCamera(new THREE.Vector2(x, y), this.camera);
    let best = 0, dist = Infinity; const hit = new THREE.Vector3(), r = new THREE.Ray();
    for (const b of boxes) {
      r.copy(this.ray.ray).applyMatrix4(b.inv);
      if (r.intersectBox(b.box, hit)) { const d = hit.distanceTo(r.origin); if (d < dist) { dist = d; best = b.id; } }
    }
    return best;
  }

  /** Eases every building toward what it should be. Returns true while something is still moving. */
  step(dt: number, jump = false) {
    let busy = false; const s = this.state, k = jump ? 1 : 1 - Math.exp(-dt * 7);
    const frame = byName("frame"), wall = s[byName("walls") * 4 + 1];
    for (const [id] of town.buildings) {
      const i = (id as number) * 4, w = this.want[id as number];
      // The timber frame is taken away behind finished walls, or its edges show through them.
      if (id === frame && wall > 0.02) { s[i] = w.on; s[i + 1] = w.show && wall < 0.98 ? 1 : 0; continue; }
      [w.on, w.show, w.lift, w.lamp].forEach((v, j) => { const d = v - s[i + j]; if (Math.abs(d) > 0.002) { s[i + j] += d * k; busy = true; } else s[i + j] = v; });
    }
    this.stateTex.needsUpdate = true;
    const lit = this.shared.lit.value as THREE.Vector4[]; let n = 0;
    for (const [id, , c] of town.buildings) { const l = s[(id as number) * 4 + 3]; if (l > 0.02 && n < 8) { const p = c as number[]; lit[n++].set(p[0], 0, -p[1], l); } }
    for (; n < 8; n++) lit[n].w = 0;
    const fit = byName("fit"), walls = byName("walls");
    if (this.shadow) this.shadow.uniforms.alpha.value = s[walls * 4 + 1];
    if (this.sign) { this.sign.mesh.visible = s[fit * 4 + 1] > 0.97; }
    return busy;
  }

  draw(v: View) {
    const c = this.camera, { w, h } = this.size;
    c.position.set(...v.at); c.up.set(0, 1, 0); c.fov = v.fov; c.aspect = w / h; c.lookAt(...v.to);
    c.setViewOffset(w, h, -v.shift[0] * w, -v.shift[1] * h, w, h); c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.shared.night.value = v.night;
    this.sky.copy(DAY).lerp(NIGHT, v.night);
    this.renderer.setClearColor(this.sky, 1);
    this.renderer.render(this.scene, c);
  }

  dispose() { this.bin.forEach((t) => t.dispose()); this.scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } }); this.renderer.dispose(); }
}
