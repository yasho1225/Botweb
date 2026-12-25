import * as THREE from "three";
import { parts, type PartId } from "./parts";

const ORANGE = "#ff6a13";
type Pose = { p: THREE.Vector3; q: THREE.Quaternion; s: number };
type Piece = { id: PartId; group: THREE.Group; home: Pose; wide: Pose; tall: Pose; delay: number; now: Pose };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const quat = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

const metal = () => new THREE.MeshStandardMaterial({ color: "#f1f3f2", metalness: 1, roughness: 0.14 });
const steel = () => new THREE.MeshStandardMaterial({ color: "#c9cfcc", metalness: 1, roughness: 0.38 });
const plastic = (color: string, roughness = 0.42) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.35, clearcoatRoughness: 0.35 });

function slab(w: number, d: number, r: number) {
  const s = new THREE.Shape(), x = w / 2, y = d / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
const up = (shape: THREE.Shape, h: number, bevel = 0, seg = 5) => new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 18 }).rotateX(-Math.PI / 2);
const rod = (points: [number, number, number][], r: number, tension = 0, n = 60) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "catmullrom", tension), n, r, 7);

function build(id: PartId): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m;
  };
  if (id === "lid") {
    const s = slab(2.76, 1.26, 0.3);
    for (const z of [-0.3, 0.3]) { const h = slab(2, 0.27, 0.08); s.holes.push(new THREE.Path(h.getPoints(10).map((p) => new THREE.Vector2(p.x - 0.12, p.y + z)))); }
    add(up(s, 0.05, 0.12, 10), metal(), 0, 0, 0);
  } else if (id === "jacket") {
    const s = slab(3, 1.5, 0.42); s.holes.push(new THREE.Path(slab(2.9, 1.4, 0.37).getPoints(18)));
    add(up(s, 1.34, 0.012, 2), new THREE.MeshPhysicalMaterial({ color: "#fff4d8", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }));
    for (let i = 0; i < 3; i++) for (const z of [-0.757, 0.757]) add(new THREE.CylinderGeometry(0.014, 0.014, 2, 8), steel(), 0, 0.36 + i * 0.1, z, 0, 0, Math.PI / 2);
    add(new THREE.BoxGeometry(0.02, 0.92, 0.11), new THREE.MeshStandardMaterial({ color: "#10201b", roughness: 0.8 }), 1.51, 0.74, 0.18);
  } else if (id === "base") {
    add(up(slab(2.94, 1.44, 0.4), 0.14, 0.06, 6), plastic(ORANGE), 0, 0.14, 0);
    for (const x of [-1.05, 1.05]) for (const z of [-0.44, 0.44]) add(new THREE.CylinderGeometry(0.13, 0.11, 0.1, 24), plastic("#14251f", 0.8), x, 0.05, z);
  } else if (id === "tray") {
    add(up(slab(2.5, 1, 0.08), 0.02, 0.01, 2), steel());
    for (const z of [-0.5, 0.5]) add(new THREE.BoxGeometry(2.45, 0.09, 0.025), steel(), 0, 0.05, z);
    add(new THREE.BoxGeometry(0.06, 0.13, 0.6), plastic(ORANGE), -1.3, 0.06, 0);
    const crumb = new THREE.MeshStandardMaterial({ color: "#9a5a22", roughness: 1 });
    for (let i = 0; i < 46; i++) { const f = (k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 9871.3; return v - Math.floor(v); }; add(new THREE.DodecahedronGeometry(0.014 + f(3) * 0.032), crumb, -1.05 + f(1) * 2.15, 0.05, -0.42 + f(2) * 0.84, i, i * 2); }
  } else if (id === "elements") {
    const mica = new THREE.MeshStandardMaterial({ color: "#d9cfb6", roughness: 0.75 }), wire = new THREE.MeshStandardMaterial({ color: "#ff7a2a", emissive: "#ff4a00", emissiveIntensity: 0.5, roughness: 0.5 });
    for (const z of [-0.58, 0, 0.58]) {
      add(new THREE.BoxGeometry(2.1, 1.02, 0.03), mica, 0, 0, z);
      const pts: [number, number, number][] = [];
      for (let i = 0; i < 17; i++) { const x = -0.94 + i * 0.1175; pts.push(i % 2 ? [x, 0.45, 0.026] : [x, -0.45, 0.026], i % 2 ? [x, -0.45, 0.026] : [x, 0.45, 0.026]); }
      add(rod(pts, 0.0105, 0, 560), wire, 0, 0, z); add(rod(pts, 0.0105, 0, 560), wire, 0, 0, z - 0.052);
    }
  } else if (id === "cages") {
    for (const z of [-0.41, -0.17, 0.17, 0.41]) {
      for (let i = 0; i < 7; i++) add(new THREE.CylinderGeometry(0.014, 0.014, 1.02, 7), steel(), -0.9 + i * 0.3, 0, z);
      for (const y of [-0.5, 0.5]) add(new THREE.CylinderGeometry(0.02, 0.02, 1.96, 7), steel(), 0, y, z, 0, 0, Math.PI / 2);
    }
  } else if (id === "bread") {
    const s = new THREE.Shape(); s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.bezierCurveTo(0.58, -0.5, 0.56, -0.4, 0.56, -0.3); s.lineTo(0.54, 0.12); s.bezierCurveTo(0.8, 0.3, 0.72, 0.6, 0.3, 0.58); s.lineTo(-0.3, 0.58); s.bezierCurveTo(-0.72, 0.6, -0.8, 0.3, -0.54, 0.12); s.lineTo(-0.56, -0.3); s.bezierCurveTo(-0.56, -0.4, -0.58, -0.5, -0.5, -0.5);
    const crust = new THREE.MeshStandardMaterial({ color: "#8a4a1c", roughness: 0.95 }), crumbs = new THREE.MeshStandardMaterial({ map: toast(), roughness: 1 });
    for (const z of [-0.3, 0.3]) {
      add(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 20 }), crust, z * 0.4, 0, z - 0.05);
      const face = new THREE.ShapeGeometry(s, 20), uv = face.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.5 + 0.5, uv.getY(i) / 1.5 + 0.5);
      add(face, crumbs, z * 0.4, 0, z + 0.0815).scale.setScalar(0.95); add(face, crumbs, z * 0.4, 0, z - 0.0815, 0, Math.PI).scale.setScalar(0.95);
    }
  } else if (id === "carriage") {
    add(new THREE.BoxGeometry(0.05, 0.3, 0.9), steel(), -0.18, 0, 0); add(new THREE.BoxGeometry(0.36, 0.035, 0.24), steel(), 0, 0, 0.18);
    for (const z of [-0.3, 0.3]) add(new THREE.BoxGeometry(1.1, 0.035, 0.05), steel(), -0.72, -0.1, z);
    const s = slab(0.2, 0.46, 0.1); add(up(s, 0.13, 0.035, 5), plastic(ORANGE), 0.26, -0.06, 0.18);
  } else if (id === "spring") {
    const pts: [number, number, number][] = []; for (let i = 0; i <= 260; i++) { const a = (i / 260) * Math.PI * 26; pts.push([Math.cos(a) * 0.1, -0.5 + i / 260, Math.sin(a) * 0.1]); }
    add(rod(pts, 0.017, 0.5, 620), steel());
  } else if (id === "magnet") {
    add(new THREE.BoxGeometry(0.62, 0.07, 0.42), steel(), 0, -0.24, 0); add(new THREE.CylinderGeometry(0.09, 0.09, 0.56, 24), steel(), 0, 0.05, 0);
    const copper = new THREE.MeshStandardMaterial({ color: "#d2691e", metalness: 0.85, roughness: 0.32 }); for (let i = 0; i < 11; i++) add(new THREE.TorusGeometry(0.17, 0.021, 8, 36), copper, 0, -0.17 + i * 0.037, 0, Math.PI / 2);
    for (const y of [-0.2, 0.25]) add(new THREE.CylinderGeometry(0.23, 0.23, 0.025, 32), plastic("#f4f1e6"), 0, y, 0);
  } else if (id === "timer") {
    add(up(slab(0.9, 0.86, 0.04), 0.035), plastic("#0a8f63", 0.5)); const black = plastic("#15181a", 0.5);
    add(new THREE.BoxGeometry(0.3, 0.07, 0.17), black, -0.12, 0.08, -0.12); for (let i = 0; i < 4; i++) for (const z of [-0.23, -0.01]) add(new THREE.BoxGeometry(0.03, 0.02, 0.05), steel(), -0.23 + i * 0.075, 0.045, z);
    add(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 28), plastic("#2a49c8"), 0.26, 0.16, 0.2); add(new THREE.CylinderGeometry(0.085, 0.085, 0.01, 28), steel(), 0.26, 0.285, 0.2); add(new THREE.CylinderGeometry(0.065, 0.065, 0.16, 24), plastic("#2a49c8"), 0.29, 0.12, -0.12);
    for (let i = 0; i < 3; i++) add(new THREE.CapsuleGeometry(0.028, 0.09, 4, 12), plastic("#e2c9a0"), -0.3 + i * 0.13, 0.065, 0.25, 0, 0, Math.PI / 2).rotation.y = Math.PI / 2;
  } else if (id === "knob") {
    const s = new THREE.Shape(); for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2, r = 0.27 + 0.012 * Math.cos(a * 24); if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(r, 0); }
    add(up(s, 0.16, 0.025, 4), plastic(ORANGE)); add(new THREE.BoxGeometry(0.035, 0.014, 0.17), plastic("#ffffff"), 0, 0.19, -0.14);
  } else if (id === "screws") {
    [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].forEach(([x, z], i) => {
      const o = new THREE.Group(); o.position.set(x, 0.09, z); o.rotation.set(Math.PI / 2, 0, 0.5 + i * 0.9); g.add(o);
      const bit = (geo: THREE.BufferGeometry, y: number, m: THREE.Material = steel()) => { const b = new THREE.Mesh(geo, m); b.position.y = y; b.castShadow = true; o.add(b); return b; };
      bit(new THREE.CylinderGeometry(0.095, 0.075, 0.05, 28), 0.15); bit(new THREE.CylinderGeometry(0.035, 0.022, 0.3, 14), -0.02);
      for (let k = 0; k < 7; k++) bit(new THREE.TorusGeometry(0.036, 0.009, 6, 18), -0.14 + k * 0.036).rotation.x = Math.PI / 2 + 0.12;
      const slot = plastic("#111"); bit(new THREE.BoxGeometry(0.11, 0.012, 0.018), 0.172, slot); bit(new THREE.BoxGeometry(0.018, 0.012, 0.11), 0.172, slot);
    });
  } else if (id === "fuse") {
    add(new THREE.CapsuleGeometry(0.085, 0.36, 8, 28), metal(), 0, 0, 0, 0, 0, Math.PI / 2); add(new THREE.CylinderGeometry(0.088, 0.088, 0.1, 28), plastic(ORANGE), 0.1, 0, 0, 0, 0, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 8), steel(), 0.5, 0, 0, 0, 0, Math.PI / 2); add(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 8), steel(), -0.5, 0, 0, 0, 0, Math.PI / 2);
  } else if (id === "cord") {
    const rubber = plastic("#14251f", 0.7), pts: [number, number, number][] = [];
    for (let i = 0; i <= 70; i++) { const a = (i / 70) * Math.PI * 5.4, r = 0.4 + i * 0.0052; pts.push([Math.cos(a) * r * 1.35, 0.06 + (i % 24 > 11 ? 0.02 : 0), Math.sin(a) * r * 0.9]); }
    const end = pts.at(-1)!; pts.push([end[0] - 0.5, 0.06, end[2] + 0.1], [1.32, 0.09, -0.3], [1.55, 0.09, -0.3]);
    add(rod(pts, 0.052, 0.5, 420), rubber); add(new THREE.BoxGeometry(0.36, 0.17, 0.26), rubber, 1.72, 0.09, -0.3); for (const z of [-0.37, -0.23]) add(new THREE.BoxGeometry(0.24, 0.09, 0.022), steel(), 2, 0.09, z);
  }
  return g;
}

/** Browned bread, painted once into a small picture. */
function toast() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!;
  const g = x.createRadialGradient(128, 132, 20, 128, 128, 140); g.addColorStop(0, "#d18a3c"); g.addColorStop(0.55, "#dc9d50"); g.addColorStop(1, "#ecc283"); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${i % 3 ? "96,46,12" : "255,226,170"},${0.05 + (i % 7) * 0.025})`; x.beginPath(); x.ellipse((i * 97.13) % 256, (i * 53.77 + i * i * 0.013) % 256, 1 + (i % 5) * 0.7, 1 + (i % 4) * 0.5, i, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** What the shiny parts reflect: a green bench, two long lamps and a dark ceiling. */
function room(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  const box = (color: string, power: number, w: number, h: number, d: number, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  box("#a3bfb6", 0.62, 40, 24, 40, 0, 8, 0); box("#0f7a5f", 1, 38, 0.2, 38, 0, -3, 0); const wall = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 2.6, 48, 1, true), new THREE.MeshBasicMaterial({ color: "#0a3a2f", side: THREE.DoubleSide })); wall.position.y = 0.6; s.add(wall);
  box("#ffffff", 9, 14, 0.2, 3, 0, 14, -9); box("#ffffff", 6, 3, 9, 0.2, -13, 8, 6); box("#fff1dc", 7, 0.2, 7, 9, 15, 8, 0); box("#ff7a30", 2.4, 5, 2, 0.2, 6, 3, 18);
  const gen = new THREE.PMREMGenerator(renderer), t = gen.fromScene(s, 0.012).texture; gen.dispose(); return t;
}

export class Toaster {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.5, 80);
  private pieces: Piece[] = [];
  private spin = new THREE.Group();
  private raf = 0;
  private settle = 0;
  private w = 1; private h = 1;
  /** 0 is together, 1 is laid out. */
  progress = 0;
  turn = 0;
  private turnNow = 0;
  private bench: { off: PartId[]; hold?: PartId } | null = null;
  onFrame?: (at: (id: PartId) => [number, number]) => void;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0, 0); this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 0.8;
    this.scene.environment = room(this.renderer);
    const sun = new THREE.DirectionalLight("#fff3e0", 3.1); sun.position.set(-5, 11, 5.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 26 }); this.scene.add(sun);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: "#032019", opacity: 0.55 })); floor.receiveShadow = true; this.scene.add(floor);
    const lines = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      vertexShader: "varying vec2 p; varying float d; void main(){ p = position.xz; vec4 v = modelViewMatrix*vec4(position,1.); d = -v.z; gl_Position = projectionMatrix*v; }",
      fragmentShader: "varying vec2 p; varying float d; float g(float s, float w){ vec2 q = p/s; vec2 a = abs(fract(q-.5)-.5)/fwidth(q); return 1.-min(min(a.x,a.y)/w,1.); } void main(){ float a = g(1.,1.5)*.34 + g(.2,1.)*.1; gl_FragColor = vec4(1.,1.,1.,a*smoothstep(34.,16.,d)); }" }));
    lines.position.y = 0.001; this.scene.add(lines); this.scene.add(this.spin);

    const home: Record<PartId, [number, number, number, number?, number?, number?]> = { lid: [0, 1.76, 0], jacket: [0, 0.34, 0], base: [0, 0, 0], tray: [0, 0.34, 0], elements: [-0.12, 1.02, 0], cages: [-0.12, 1.02, 0], bread: [-0.12, 1.13, 0], carriage: [1.36, 1.2, 0], spring: [1.22, 0.95, 0.42], magnet: [1.12, 0.62, -0.3], timer: [1.38, 0.8, -0.35, 0, 0, -Math.PI / 2], knob: [1.52, 0.72, -0.34, 0, 0, -Math.PI / 2], screws: [0, 0.12, 0], fuse: [-1.2, 0.62, 0.2, 0, 1.57, 0], cord: [-0.6, 0, -2.2] };
    const flat: Partial<Record<PartId, [number, number, number, number]>> = { elements: [-Math.PI / 2, 0, 0, 0.62], cages: [-Math.PI / 2, 0, 0, 0.42], bread: [-Math.PI / 2, 0, 0, 0.32], spring: [Math.PI / 2, 0, 0, 0.13], magnet: [-0.0, 0.3, 0, 0.29], carriage: [0, 0, 0, 0.2], fuse: [0, 0.5, 0, 0.13] };
    parts.forEach((part, i) => {
      const group = build(part.id); (part.id === "cord" ? this.scene : this.spin).add(group);
      const [x, y, z, rx, ry, rz] = home[part.id], [fx, fy, fz, fh] = flat[part.id] ?? [0, 0, 0, 0.02];
      const s = part.id === "fuse" ? 1.5 : 1;
      const lay = (at: readonly number[]): Pose => ({ p: new THREE.Vector3(at[0], fh, at[1]), q: quat(fx, fy, fz), s });
      const h: Pose = { p: new THREE.Vector3(x, y, z), q: quat(rx, ry, rz), s: part.id === "fuse" ? 0.6 : part.id === "screws" ? 0.4 : 1 };
      this.pieces.push({ id: part.id, group, home: h, wide: lay(part.wide), tall: lay(part.tall), delay: { bread: 0, lid: 0.08, jacket: 0.16 }[part.id as "lid"] ?? 0.22 + (i / parts.length) * 0.22, now: { p: h.p.clone(), q: h.q.clone(), s: h.s } });
    });
    this.resize();
  }

  /** Splits flat stacks: laid out, the boards and cages lie side by side instead of on top of each other. */
  private fan(piece: Piece, k: number) {
    if (piece.id === "elements") piece.group.children.forEach((c, i) => { const n = Math.floor(i / 3) - 1; c.position.z = n * (0.58 - 0.5 * k) + (i % 3 === 2 ? -0.052 : 0); c.position.x = n * 0.24 * k; c.position.y = -n * 0.26 * k; });
    if (piece.id === "bread") piece.group.children.forEach((c, i) => { const n = i < 3 ? -1 : 1; c.position.x = n * (0.12 + 0.24 * k); c.position.y = -n * 0.36 * k; c.position.z = n * (0.3 - 0.2 * k) + [-0.05, 0.0815, -0.0815][i % 3]; });
    if (piece.id === "cages") piece.group.children.forEach((c) => { c.userData.z ??= c.position.z; c.userData.y ??= c.position.y; const n = c.userData.z > 0 ? 1 : -1; c.position.z = c.userData.z - n * 0.12 * k; c.position.y = c.userData.y - n * 0.18 * k; c.position.x = (c.userData.x ??= c.position.x) + n * 0.18 * k; });
  }

  open(off: PartId[], hold?: PartId) { this.bench = { off, hold }; this.wake(); }
  resize() {
    this.w = this.canvas.clientWidth || 1; this.h = this.canvas.clientHeight || 1;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.w < 700 ? 2 : 1.6)); this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h; this.camera.updateProjectionMatrix(); this.wake();
  }
  wake() { this.settle = 90; if (!this.raf) this.raf = requestAnimationFrame(this.tick); }
  destroy() { cancelAnimationFrame(this.raf); this.raf = -1; this.scene.environment?.dispose(); this.scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); ([] as THREE.Material[]).concat(o.material).forEach((m) => m.dispose()); } }); this.renderer.dispose(); }

  private tick = () => {
    if (this.raf === -1) return;
    this.raf = 0; const tall = this.w / this.h < 0.85;
    this.turnNow += (this.turn - this.turnNow) * 0.12;
    if (this.bench) this.poseBench(tall); else this.poseScroll(tall);
    this.renderer.render(this.scene, this.camera);
    const v = new THREE.Vector3();
    this.onFrame?.((id) => { const g = this.pieces.find((p) => p.id === id)!.group; g.getWorldPosition(v).project(this.camera); return [(v.x * 0.5 + 0.5) * this.w, (-v.y * 0.5 + 0.5) * this.h]; });
    if (--this.settle > 0) this.raf = requestAnimationFrame(this.tick);
  };

  private poseScroll(tall: boolean) {
    const P = this.progress, cam = ease(clamp((P - 0.12) / 0.62));
    for (const piece of this.pieces) {
      const to = tall ? piece.tall : piece.wide, k = clamp((P - piece.delay) / 0.42), e = ease(k), { group, home } = piece;
      group.position.lerpVectors(home.p, to.p, e); group.quaternion.slerpQuaternions(home.q, to.q, e); group.scale.setScalar(home.s + (to.s - home.s) * e);
      const lift = Math.sin(k * Math.PI) * (piece.id === "base" || piece.id === "cord" ? 0.1 : 1.5); group.position.y += lift; if (piece.id === "bread") group.position.y += Math.sin(clamp(P / 0.16) * Math.PI) * 0.7 + 0.42 * (1 - e);
      this.fan(piece, e);
    }
    this.spin.rotation.y = this.turnNow * (1 - cam);
    const el = 0.36 + (Math.PI / 2 - 0.361) * cam, az = -0.52 * (1 - cam), near = tall ? 17 : 14.2, far = tall ? Math.max(27, 16.2 / this.camera.aspect) : Math.max(18.6, 34.5 / this.camera.aspect), dist = near + (far - near) * cam;
    const tx = (tall ? 0 : -2.7) * (1 - cam), ty = (tall ? 1.05 : 1.75) * (1 - cam), tz = (tall ? 1.55 : 0.72) * cam;
    const c = Math.cos(az), s = Math.sin(az);
    this.camera.position.set(tx * c + Math.cos(el) * Math.sin(az) * dist, ty + Math.sin(el) * dist, tz - tx * s + Math.cos(el) * Math.cos(az) * dist); this.camera.lookAt(tx * c, ty, tz - tx * s);
  }

  /** The repair bench: removed parts wait at the back, the one that matters comes to the front. */
  private poseBench(tall: boolean) {
    const { off, hold } = this.bench!, away: Partial<Record<PartId, [number, number, number]>> = { lid: [-2.6, 0.02, -2.6], jacket: [1.2, 0.02, -2.9], screws: [-2.7, 0.02, 0.4], cord: [-0.4, 0, -2.9], tray: [-3, 0.02, 0.4], bread: [2.7, 0.32, -1.4], elements: [0.2, 0.62, 2], carriage: [2.6, 0.2, 1], fuse: [0, 0.13, 2] };
    for (const piece of this.pieces) {
      const gone = off.includes(piece.id), held = hold === piece.id; let p = piece.home.p, q = piece.home.q, s = piece.home.s;
      if (gone) { p = new THREE.Vector3(...(away[piece.id] ?? [0, 0, 0])); q = piece.wide.q; s = piece.wide.s; }
      if (held && gone) { p = new THREE.Vector3(0.2, { fuse: 0.9, elements: 1.1, carriage: 0.9, cord: 0.2, jacket: 0.3, screws: 0.7, bread: 0.9 }[piece.id as "fuse"] ?? 0.6, 2.3); q = quat({ elements: -0.35, bread: -0.3, tray: 0.35, screws: 0.7 }[piece.id as "tray"] ?? 0, { fuse: 0.35 }[piece.id as "fuse"] ?? -0.25, 0); s = { fuse: 2.6, screws: 1.7, carriage: 1.5, jacket: 0.8, bread: 1.1 }[piece.id as "fuse"] ?? 1; }
      piece.now.p.lerp(p, 0.09); piece.now.q.slerp(q, 0.09); piece.now.s += (s - piece.now.s) * 0.09;
      piece.group.position.copy(piece.now.p); piece.group.quaternion.copy(piece.now.q); piece.group.scale.setScalar(piece.now.s);
    }
    this.spin.rotation.y = this.turnNow;
    const el = 0.46, az = -0.42, d = tall ? 19 : 14; this.camera.position.set(Math.cos(el) * Math.sin(az) * d, 0.7 + Math.sin(el) * d, Math.cos(el) * Math.cos(az) * d); this.camera.lookAt(0, 0.55, 0);
  }
}
