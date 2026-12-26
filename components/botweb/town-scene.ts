import * as THREE from "three";
import town from "@/lib/town.json";

/**
 * The town: one mesh, lit once in Blender for day, for night and for lamplight, and coloured here.
 * Every building carries a number. A small table says, for each number, whether that group can be found (red),
 * whether it is standing yet, how far it is lifted and whether its lights are on.
 */

/** Where the camera stands. `shift` slides the picture across the window so words have room beside it. */
export type View = { at: [number, number, number]; to: [number, number, number]; fov: number; shift: [number, number]; night: number; blur?: number };

const IDS = 128;
export const byName = (n: string) => town.buildings.find((b) => b[1] === n)![0] as number;
const boxes = town.buildings.filter((b) => !["stake", "string", "frame", "walls", "lid", "fit"].includes(b[1] as string) && !(b[1] as string).startsWith("screen")).map(([id, , c, s, r]) => {
  const [x, y, z] = c as number[], [w, d, h] = s as number[];
  return { id: id as number, box: new THREE.Box3(new THREE.Vector3(-w / 2, 0, -d / 2), new THREE.Vector3(w / 2, h, d / 2)), inv: new THREE.Matrix4().makeRotationY(((r as number) * Math.PI) / 180).setPosition(x, z, -y).invert() };
});

/** Colours of the model, by material: wall, glass, roof, trim, road, water, leaf, screen, land, letters. Then the found building. */
export type Palette = { mat: string[]; found: [string, string, string]; sun: string; sky: string; day: [string, string]; dusk: [string, string]; night: [string, string]; shade: string; lamp: string };
export const PALETTE: Palette = {
  mat: ["#efece4", "#30444a", "#66808a", "#fffdf6", "#e6e3d9", "#5f94a3", "#4f7763", "#1c2526", "#a3b490", "#fffdf6"],
  found: ["#dc9626", "#8a5220", "#fff6e2"], sun: "#ffdfae", sky: "#a4cbdb",
  day: ["#eef1ea", "#7fa9b8"], dusk: ["#e0a273", "#3f5c68"], night: ["#17302f", "#061213"], shade: "#2d5454", lamp: "#ffb352",
};

const lin = (h: string, k = 1) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r * k, c.g * k, c.b * k); };

const noise = /* glsl */ `
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }`;

/** The air: one gradient for the sky, and the same gradient swallows whatever is far away. */
const air = /* glsl */ `
uniform vec3 horizon; uniform vec3 zenith; uniform vec3 sunCol; uniform float sunK;
vec3 airAt(vec3 d) { float h = clamp(d.y, 0.0, 1.0); vec3 c = mix(horizon, zenith, 1.0 - pow(1.0 - h, 3.2)); float g = max(0.0, dot(normalize(vec3(d.x, d.y * 1.6, d.z)), normalize(vec3(-0.86, 0.12, 0.47)))); return c + sunCol * sunK * 0.16 * pow(g, 5.0); }
vec3 finish(vec3 c) { c *= 1.06; c = c * (1.0 + c / 5.5) / (1.0 + c * 0.42); return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }`;

const vertex = /* glsl */ `
attribute vec2 luv; attribute float bid; attribute float kind;
uniform sampler2D state; uniform sampler2D home;
varying vec2 vUv; varying float vOn; varying float vLamp; varying float vId; varying vec3 vPos; flat varying int vKind; flat varying vec3 vHome;
void main() {
  float u = (bid + 0.5) / ${IDS}.0;
  vec4 s = texture2D(state, vec2(u, 0.5)); vec4 h = texture2D(home, vec2(u, 0.5));
  vec3 p = position;
  if (bid > 0.5) { p.y = h.y + (p.y - h.y) * s.g + s.b; if (s.g < 0.004) p = vec3(0.0, -50.0, 0.0); }
  vUv = luv; vOn = s.r; vLamp = s.a; vId = bid; vPos = p; vKind = int(kind + 0.5); vHome = h.xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

const fragment = /* glsl */ `
precision highp float; precision highp int;
uniform sampler2D sunMap; uniform sampler2D skyMap; uniform sampler2D lampMap;
uniform vec3 mat[10]; uniform vec3 found[3]; uniform vec3 skyCol; uniform vec3 lampCol; uniform float night; uniform float alpha; uniform vec4 lit[8]; uniform vec2 bare;
varying vec2 vUv; varying float vOn; varying float vLamp; varying float vId; varying vec3 vPos; flat varying int vKind; flat varying vec3 vHome;
${air}${noise}
// A room behind the glass: four walls, a floor, something on the shelves. Cheap, and it moves the way a real room would.
vec3 room(vec3 V, vec3 N, float w, float rise) {
  vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N)); vec3 q = vPos - vHome;
  vec2 size = vec2(w, rise), at = vec2(dot(q, T) + w * 0.5, q.y), cell = floor(at / size), p = at - cell * size;
  vec3 d = vec3(dot(V, T), V.y, max(0.05, -dot(V, N))); float deep = 1.7;
  vec3 far = vec3((step(0.0, d.xy) * size - p) / (d.xy + sign(d.xy) * 1e-4), deep / d.z);
  float t = min(min(far.x, far.y), far.z); vec3 hit = vec3(p, 0.0) + d * t;
  vec3 c = vec3(0.86, 0.72, 0.52);
  if (t == far.y) c = d.y < 0.0 ? vec3(0.34, 0.22, 0.13) : vec3(0.95, 0.86, 0.7);
  else if (t == far.z) {
    vec2 k = vec2(floor(hit.x * 7.0), floor(hit.y * 2.2)), f = fract(vec2(hit.x * 7.0, hit.y * 2.2)); float n = hash(vec3(k, cell.x + vId));
    if (hit.y < 1.36) { c *= 0.62; if (f.y < 0.3 + 0.5 * n && f.x > 0.08 && n > 0.2) c = mix(vec3(0.36, 0.2, 0.1), n > 0.6 ? vec3(0.62, 0.62, 0.52) : vec3(0.7, 0.34, 0.12), fract(n * 7.0)); if (f.y > 0.92) c = vec3(0.3, 0.17, 0.08); }
  }
  float lamp = 1.0 / (1.0 + 1.1 * dot(hit - vec3(w * 0.5, rise * 0.92, deep * 0.45), hit - vec3(w * 0.5, rise * 0.92, deep * 0.45)));
  vec3 o = vec3(p, 0.0) - vec3(w * 0.5, rise * 0.7, deep * 0.45), dd = normalize(d); float near = length(o - dd * dot(o, dd));
  return mix(c * (0.3 + 1.3 * lamp), vec3(2.2, 1.9, 1.4), 1.0 - smoothstep(0.13, 0.16, near));
}
void main() {
  float S = texture2D(sunMap, vUv).r; S = S * S * 1.4; float A = texture2D(skyMap, vUv).r; A = A * A; float L = texture2D(lampMap, vUv).r; L = L * L * 3.0;
  vec3 V = vPos - cameraPosition; float far = length(V); V /= far;
  vec3 N = normalize(cross(dFdx(vPos), dFdy(vPos)));
  // Land outside the model is too large to have been lit in Blender.
  if (max(abs(vPos.x) / 46.4, abs(vPos.z) / 42.4) > 1.0) { S = max(0.0, dot(N, normalize(vec3(-6.4, 3.7, 3.5)))) ; A = 0.75 + 0.25 * N.y; }
  if (vKind == 9) { S = 0.42; A = 0.85; L = 1.1; }
  // The timber stands inside the finished walls, where the stored light is dark. It gets plain daylight instead, and the color of wood.
  bool wood = abs(vId - bare.x) < 0.5 || abs(vId - bare.y) < 0.5;
  if (wood) { vec3 F = dot(N, V) > 0.0 ? -N : N; S = 0.95 * max(0.0, dot(F, normalize(vec3(-6.4, 3.7, 3.5)))); A = 0.62 + 0.3 * F.y; L = 0.0; }
  vec3 a = mat[vKind];
  if (wood) a = vec3(0.62, 0.42, 0.22) * (0.9 + 0.2 * vnoise(vPos * vec3(5.0, 1.2, 5.0)));
  // No two houses are painted quite alike.
  float own = vId > 0.5 ? hash(vec3(vId * 1.7, vId * 0.3, 4.0)) : 0.5;
  if (vKind == 0 || vKind == 2) a *= 0.86 + 0.26 * own;
  if (vKind == 0) a = mix(a, found[0], vOn); else if (vKind == 2) a = mix(a, found[1], vOn); else if (vKind == 3 || vKind == 9) a = mix(a, found[2], vOn);
  if (vKind == 0 && vId > 0.5) a *= 0.93 + 0.14 * vnoise(vPos * vec3(1.1, 0.5, 1.1)); if (vKind == 2) a *= 0.9 + 0.2 * vnoise(vPos * vec3(2.6, 0.7, 2.6));
  // Boards on the walls and courses on the roofs, as fine as a model maker's knife. They fade before they shimmer.
  if ((vKind == 0 || vKind == 2) && vId > 0.5) {
    float n = vKind == 0 ? 9.0 : 7.0, y = vPos.y * n, w = fwidth(y);
    if (w > 0.002) a *= 1.0 - (vKind == 0 ? 0.16 : 0.3) * smoothstep(0.62 + w, 0.98, fract(y)) * (1.0 - smoothstep(0.18, 0.5, w));
  }
  if (vKind == 6) a *= 0.62 + 0.76 * vnoise(vPos * 6.5);
  if (vKind == 8) a *= 0.93 + 0.14 * vnoise(vPos * vec3(0.5, 3.0, 0.5));
  vec3 light = sunCol * S * sunK + skyCol * A * (0.8 + 0.2 * N.y);
  vec3 col = a * light;
  if (vKind == 1 || vKind == 5) { float f = 0.1 + 0.7 * pow(1.0 - abs(dot(V, N)), 3.0); vec3 r = reflect(V, N); r.y = abs(r.y); col = mix(col, airAt(r) * (vKind == 1 ? 0.75 : 0.9), f * min(1.0, A * 1.3)); }
  // Lamplight falls only where somebody can be found: on their own walls, and on the ground around them.
  float near = vLamp;
  if (vId < 0.5) for (int i = 0; i < 8; i++) near = max(near, lit[i].w * smoothstep(8.5, 2.5, distance(vPos.xz, lit[i].xz)));
  col += (a + 0.05) * lampCol * L * near * 1.5;
  if (vKind == 1) {
    float glow = max(vLamp, vOn * 0.3), close = 1.0 - smoothstep(35.0, 60.0, far);
    vec3 inside = lampCol * (1.05 + 0.35 * vnoise(vPos * 3.0));
    if (glow > 0.01 && close > 0.0) inside = mix(inside, lampCol * room(V, N, 2.7, 2.35) * 1.5, close);
    col = mix(col, inside + col * 0.6, glow);
  }
  float mist = 1.0 - exp(-pow(max(0.0, far - 40.0) / 100.0, 1.35)); mist = max(mist, smoothstep(120.0, 230.0, length(vPos.xz)));
  gl_FragColor = vec4(finish(mix(col, airAt(vec3(V.x, max(V.y, 0.0), V.z)), mist)), alpha);
}`;

const airVertex = `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`;
const airFragment = `precision highp float; varying vec3 vDir; ${air} void main(){ gl_FragColor = vec4(finish(airAt(normalize(vDir))), 1.0); }`;
const screenVertex = `uniform vec4 crop; varying vec2 vUv; void main(){ vUv = uv * crop.xy + crop.zw; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const screenFragment = `precision highp float; uniform sampler2D map; uniform float on; varying vec2 vUv; void main(){ vec4 t = texture2D(map, vUv); gl_FragColor = vec4(t.rgb * on, t.a); }`;

/** A lens focused on one place, so the rest goes soft like a photograph of a small model. */
const flat2 = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const softFragment = /* glsl */ `precision highp float; varying vec2 vUv; uniform sampler2D map; uniform vec2 dir;
void main(){ vec4 c = texture2D(map, vUv) * 0.1964; c += (texture2D(map, vUv + dir * 1.411) + texture2D(map, vUv - dir * 1.411)) * 0.2969; c += (texture2D(map, vUv + dir * 3.294) + texture2D(map, vUv - dir * 3.294)) * 0.0945; c += (texture2D(map, vUv + dir * 5.18) + texture2D(map, vUv - dir * 5.18)) * 0.0104; gl_FragColor = c; }`;
const lensHead = /* glsl */ `precision highp float; varying vec2 vUv; uniform sampler2D map; uniform sampler2D depth; uniform vec2 clip; uniform float focus; uniform float blur;
float away(vec2 u){ float z = texture2D(depth, u).r * 2.0 - 1.0; return 2.0 * clip.x * clip.y / (clip.y + clip.x - z * (clip.y - clip.x)); }
float loose(float d){ return smoothstep(0.16, 0.8, d < focus ? (focus - d) / focus * 2.1 : (d - focus) / d * 1.25) * blur; }`;
/** Only what is out of focus goes into the soft copy. A sharp roof would otherwise leak a pale edge into the sky behind it. */
const sortFragment = lensHead + `void main(){ float k = max(loose(away(vUv)), 0.004); gl_FragColor = vec4(texture2D(map, vUv).rgb * k, k); }`;
const lensFragment = lensHead + /* glsl */ `uniform sampler2D soft;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ vec4 s = texture2D(soft, vUv); vec3 o = mix(texture2D(map, vUv).rgb, s.rgb / s.a, loose(away(vUv))); gl_FragColor = vec4(o + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0); }`;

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
  size = { w: 1, h: 1 };
  private tier = 0; private slow = 0; private seen = 0;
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
      state: { value: this.stateTex }, home: { value: this.homeTex }, night: { value: 0 }, sunK: { value: 1 },
      mat: { value: [] }, found: { value: [] }, sunCol: { value: new THREE.Vector3() }, skyCol: { value: new THREE.Vector3() }, lampCol: { value: new THREE.Vector3() }, horizon: { value: new THREE.Vector3() }, zenith: { value: new THREE.Vector3() },
      sunMap: { value: null }, skyMap: { value: null }, lampMap: { value: null }, bare: { value: new THREE.Vector2(byName("string"), byName("frame")) }, lit: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
    };
    this.paint(PALETTE);
    const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), new THREE.ShaderMaterial({ vertexShader: airVertex, fragmentShader: airFragment, uniforms: this.shared, side: THREE.BackSide, depthWrite: false, depthFunc: THREE.LessEqualDepth }));
    dome.frustumCulled = false; dome.renderOrder = 1; this.scene.add(dome);
    const plane = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: flat2, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.soften = plane(softFragment, { map: { value: null }, dir: { value: new THREE.Vector2() } });
    const lens = { map: { value: null }, soft: { value: null }, depth: { value: null }, clip: { value: new THREE.Vector2(2, 400) }, focus: { value: 40 }, blur: { value: 1 } };
    this.lens = plane(lensFragment, lens); this.sort = plane(sortFragment, lens);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.lens); this.quad.frustumCulled = false; this.flat.add(this.quad);
  }

  private pal: Record<string, THREE.Vector3> = {};
  paint(p: Palette) {
    this.shared.mat.value = p.mat.map((h) => lin(h)); this.shared.found.value = p.found.map((h) => lin(h));
    this.pal = { sun: lin(p.sun, 1.85), sky: lin(p.sky, 0.62), shade: lin(p.shade, 0.85), lamp: lin(p.lamp, 1.25), d0: lin(p.day[0]), d1: lin(p.day[1]), k0: lin(p.dusk[0]), k1: lin(p.dusk[1]), n0: lin(p.night[0]), n1: lin(p.night[1]) };
    (this.shared.lampCol.value as THREE.Vector3).copy(this.pal.lamp);
  }

  private flat = new THREE.Scene();
  private quad: THREE.Mesh;
  private soften: THREE.ShaderMaterial;
  private lens: THREE.ShaderMaterial;
  private sort: THREE.ShaderMaterial;
  private full?: THREE.WebGLRenderTarget;
  private half: THREE.WebGLRenderTarget[] = [];

  private texture(url: string, mips = true) {
    return new THREE.TextureLoader().loadAsync(url).then((t) => {
      t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      this.bin.push(t);
      return t;
    });
  }

  async load(small: boolean) {
    const big = !small && this.renderer.capabilities.maxTextureSize >= 4096;
    const [buf, sun, sky, lamp] = await Promise.all([inflate("/botweb/town.bin"), this.texture(`/botweb/light-sun${big ? "" : "-s"}.webp`, big), this.texture(`/botweb/light-sky${small ? "-s" : ""}.webp`, false), this.texture(`/botweb/light-lamp${small ? "-s" : ""}.webp`, false)]);
    Object.assign(this.shared.sunMap, { value: sun }); Object.assign(this.shared.skyMap, { value: sky }); Object.assign(this.shared.lampMap, { value: lamp });
    const bytes = new Uint8Array(buf);
    let at = 0;
    town.meta.forEach(([nv, ni], k) => {
      // Numbers are stored as steps from the one before, with their bytes sorted by weight. It zips far smaller.
      const axis = (n: number, s: number, norm: number) => {
        const out = new Float32Array(nv * n);
        for (let a = 0; a < n; a++) { for (let i = 0, v = 0; i < nv; i++) { v = (v + bytes[at + i] + bytes[at + nv + i] * 256) & 65535; out[i * n + a] = (v > 32767 ? v - 65536 : v) / s + norm; } at += nv * 2; }
        return new THREE.BufferAttribute(out, n);
      };
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", axis(3, town.scale, 0));
      g.setAttribute("luv", axis(2, 16383, 0));
      const lv = g.getAttribute("luv"); for (let i = 0; i < nv; i++) lv.setY(i, 1 - lv.getY(i));
      g.setAttribute("bid", new THREE.BufferAttribute(new Uint8Array(buf, at, nv), 1)); at += nv;
      g.setAttribute("kind", new THREE.BufferAttribute(new Uint8Array(buf, at, nv), 1)); at += nv;
      const idx = new Uint32Array(ni);
      for (let i = 0, v = 0; i < ni; i++) idx[i] = v = (v + bytes[at + i] + bytes[at + ni + i] * 256 + bytes[at + 2 * ni + i] * 65536 + bytes[at + 3 * ni + i] * 16777216) >>> 0;
      at += ni * 4;
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      const m = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: { ...this.shared, alpha: { value: 1 } }, transparent: k === 2, polygonOffset: k === 2, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; if (k === 2) { mesh.renderOrder = 2; this.shadow = m; }
      this.scene.add(mesh);
    });
  }
  private shadow?: THREE.ShaderMaterial;

  /** Hangs the first screen of each example site on its board at the edge of town. */
  async hang(urls: string[]) {
    await Promise.all(urls.slice(0, 1).map(async (u, i) => {
      const t = await this.texture(u); t.flipY = true; t.needsUpdate = true;
      const image = t.image as { width: number; height: number }, cut = image.width / image.height / 1.6; if (cut < 1) { t.repeat.set(1, cut); t.offset.set(0, (1 - cut) / 2); } else { t.repeat.set(1 / cut, 1); t.offset.set((1 - 1 / cut) / 2, 0); }
      const b = town.buildings.find((x) => x[1] === `screen${i}`)!, [x, y] = b[2] as number[], [w, h, z] = b[3] as number[];
      const m = new THREE.ShaderMaterial({ vertexShader: screenVertex, fragmentShader: screenFragment, uniforms: { map: { value: t }, on: { value: 0.35 }, crop: { value: new THREE.Vector4(t.repeat.x, t.repeat.y, t.offset.x, t.offset.y) } } });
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
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.615), new THREE.ShaderMaterial({ vertexShader: screenVertex, fragmentShader: screenFragment, uniforms: { map: { value: tex }, on: { value: 1 }, crop: { value: new THREE.Vector4(1, 1, 0, 0) } }, transparent: true }));
      mesh.rotation.y = ((b[4] as number) * Math.PI) / 180; mesh.position.set(x, 1.87, -y); mesh.translateZ(d / 2 + 0.185); mesh.renderOrder = 3;
      this.scene.add(mesh); this.sign = { ctx: c.getContext("2d")!, tex, mesh, text: "\0" };
    }
    if (this.sign.text === text) return;
    this.sign.text = text;
    const { ctx, tex } = this.sign, W = 1024;
    ctx.clearRect(0, 0, W, 140); ctx.fillStyle = "#fff6e2"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    let s = 96; do { ctx.font = `600 ${s}px ${font}`; s -= 4; } while (s > 24 && ctx.measureText(text).width > W - 70);
    ctx.fillText(text, W / 2, 64); tex.needsUpdate = true;
  }

  resize(w: number, h: number) {
    this.size = { w, h };
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, (w < 800 ? 1.75 : 1.5) * [1, 0.75, 0.55][this.tier]));
    this.renderer.setSize(w, h, false);
    const d = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.full?.dispose(); this.half.forEach((t) => t.dispose());
    this.full = new THREE.WebGLRenderTarget(d.x, d.y, { samples: this.tier ? 2 : 4, depthTexture: new THREE.DepthTexture(d.x, d.y, THREE.UnsignedIntType) });
    // The soft copy is small: it has no detail to lose, and phones have less to do.
    const k = Math.min(1, 460 / d.y); this.half = [0, 1].map(() => new THREE.WebGLRenderTarget(Math.round(d.x * k), Math.round(d.y * k), { depthBuffer: false, type: THREE.HalfFloatType }));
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
      if (w.show === 0 && s[i + 1] < 0.08) s[i + 1] = 0; // the last sliver would lie on the grass like a plank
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

  /** Steps the sharpness down when a computer can't keep up, so scrolling stays smooth. */
  pace(ms: number) {
    if (ms > 200 || this.tier > 1) return;
    this.seen++; if (ms > 26) this.slow++;
    if (this.seen < 45) return;
    if (this.slow > 18) { this.tier++; this.resize(this.size.w, this.size.h); }
    this.seen = this.slow = 0;
  }

  /** Where a building's roof is in the window, in pixels. */
  where(name: string, id?: number): [number, number] {
    const b = town.buildings.find((x) => (id ? x[0] === id : x[1] === name))!, [x, y, z] = b[2] as number[], h = (b[3] as number[])[2];
    return this.point(x, z + h, -y);
  }

  /** Where a place in town is in the window, in pixels. */
  point(x: number, y: number, z: number): [number, number] {
    const p = new THREE.Vector3(x, y, z).project(this.camera);
    return [(p.x * 0.5 + 0.5) * this.size.w, (0.5 - p.y * 0.5) * this.size.h];
  }

  draw(v: View) {
    const c = this.camera, { w, h } = this.size;
    c.position.set(...v.at); c.up.set(0, 1, 0); c.fov = v.fov; c.aspect = w / h; c.lookAt(...v.to);
    c.setViewOffset(w, h, -v.shift[0] * w, -v.shift[1] * h, w, h); c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.light(v.night);
    const r = this.renderer, full = this.full!, [p, q] = this.half, far = Math.hypot(v.at[0] - v.to[0], v.at[1] - v.to[1], v.at[2] - v.to[2]);
    r.setRenderTarget(full); r.render(this.scene, c);
    const l = this.lens.uniforms; l.map.value = full.texture; l.soft.value = null; l.depth.value = full.depthTexture; l.focus.value = far; l.blur.value = v.blur ?? 1;
    this.quad.material = this.sort; r.setRenderTarget(p); r.render(this.flat, c);
    this.quad.material = this.soften;
    const s = this.soften.uniforms, pass = (from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget, x: number, y: number) => { s.map.value = from.texture; s.dir.value.set(x / to.width, y / to.height); r.setRenderTarget(to); r.render(this.flat, c); };
    pass(p, q, 1, 0); pass(q, p, 0, 1); pass(p, q, 1.6, 0); pass(q, p, 0, 1.6);
    l.soft.value = p.texture; this.quad.material = this.lens; r.setRenderTarget(null); r.render(this.flat, c);
  }

  /** The hour. The sun goes first and turns red, then the sky follows, and lamps are left. */
  private light(n: number) {
    const u = this.shared, p = this.pal, dusk = Math.min(1, n * 2), dark = Math.max(0, n * 2 - 1);
    const three = (to: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => { if (n < 0.5) to.lerpVectors(a, b, dusk); else to.lerpVectors(b, c, dark); };
    u.night.value = n; u.sunK.value = Math.pow(1 - Math.min(1, n * 1.7), 1.4);
    three(u.horizon.value, p.d0, p.k0, p.n0); three(u.zenith.value, p.d1, p.k1, p.n1);
    (u.sunCol.value as THREE.Vector3).copy(p.sun).lerp(new THREE.Vector3(1.5, 0.42, 0.16), Math.min(1, n * 1.6));
    (u.skyCol.value as THREE.Vector3).lerpVectors(p.sky, p.shade, Math.min(1, n * 1.15));
  }

  dispose() { this.full?.dispose(); this.half.forEach((t) => t.dispose()); this.soften.dispose(); this.lens.dispose(); this.sort.dispose(); this.quad.geometry.dispose(); this.bin.forEach((t) => t.dispose()); this.scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } }); this.renderer.dispose(); }
}
