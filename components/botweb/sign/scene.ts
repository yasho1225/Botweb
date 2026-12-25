import gsap from "gsap";
import * as THREE from "three";
import { Font, type FontData } from "three/examples/jsm/loaders/FontLoader.js";
import { fit, rowBase, signHeight, type Fit, type SignFont } from "./layout";
import { ground, makeBarley, makeGround, makeRidges } from "./land";
import { makeSky } from "./sky";

export type Box = { left: number; top: number; right: number; bottom: number };
export type SignScene = {
  setName(name: string): void;
  /** 0 is the front of the sign, 1 is round the back at the end of the day. */
  setWalk(p: number): void;
  /** Moves to the last shot, with the sign lit. */
  setNight(on: boolean): void;
  setRunning(on: boolean): void;
  destroy(): void;
};

const RED = "#d8321c", CREAM = "#fff6e6";
/** Everything the time of day changes. Colors are as painted, before the film curve. */
type Hour = { top: string; low: string; glow: string; cloud: string; shade: string; sun: string; power: number; fillUp: string; fillDown: string; fill: number; az: number; el: number; lit: string; root: string; tip: string; amount: number; stars: number; back: number; lamps: number; haze: number; exposure: number };
const HOURS: Hour[] = [
  { top: "#0f55b8", low: "#a9d3ee", glow: "#ffe3b0", cloud: "#ffffff", shade: "#8fb2d6", sun: "#ffe0ac", power: 6, fillUp: "#a9cdf5", fillDown: "#d08a30", fill: 1.7, az: -0.82, el: 0.42, lit: "#d48a12", root: "#5a340a", tip: "#ffc136", amount: 1, stars: 0, back: 0.25, lamps: 0, haze: 0.0032, exposure: 1 },
  { top: "#3d3f8f", low: "#ee7440", glow: "#ff7a30", cloud: "#ffa078", shade: "#a0567c", sun: "#ff9a4a", power: 4, fillUp: "#8d7fc4", fillDown: "#8a4a2a", fill: 1.2, az: -0.55, el: 0.13, lit: "#c98233", root: "#43230f", tip: "#ffc27a", amount: 1, stars: 0, back: 1.5, lamps: 0.12, haze: 0.0045, exposure: 1 },
  { top: "#050a22", low: "#27376f", glow: "#1b2450", cloud: "#33406f", shade: "#121a3c", sun: "#8fa6e8", power: 0.55, fillUp: "#3a4d92", fillDown: "#141a30", fill: 0.75, az: -1.2, el: 0.7, lit: "#8a7a56", root: "#16141c", tip: "#c9b48a", amount: 0.8, stars: 1, back: 0, lamps: 1, haze: 0.004, exposure: 1.05 },
];
const COLORS = ["top", "low", "glow", "cloud", "shade", "sun", "fillUp", "fillDown", "lit", "root", "tip"] as const;
const NUMBERS = ["power", "fill", "az", "el", "amount", "stars", "back", "lamps", "haze", "exposure"] as const;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

type Letter = { ch: string; pivot: THREE.Group; lamp: THREE.InstancedMesh | null };
type Glyph = { geo: THREE.BufferGeometry; lamps: THREE.Vector2[] };

/** Whether a point is inside a closed outline. */
function inside(p: THREE.Vector2, line: THREE.Vector2[]) {
  let on = false;
  for (let i = 0, j = line.length - 1; i < line.length; j = i++) if (line[i].y > p.y !== line[j].y > p.y && p.x < ((line[j].x - line[i].x) * (p.y - line[i].y)) / (line[j].y - line[i].y) + line[i].x) on = !on;
  return on;
}

/** Grain and board joints for painted timber. */
function boards(base: string, joint: number) {
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d")!;
  let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += joint) { x.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "70,50,30"},${r() * 0.09})`; x.fillRect(i, 0, joint, 512); x.fillStyle = "rgba(60,40,25,.34)"; x.fillRect(i, 0, 1.6, 512); }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(80,55,30,${r() * 0.05})`; x.fillRect(r() * 512, r() * 512, 0.8, 20 + r() * 150); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export function createSign(host: HTMLElement, canvas: HTMLCanvasElement, data: SignFont, opts: { reduced: boolean; onBox: (b: Box) => void }): SignScene | null {
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  const small = matchMedia("(max-width: 899px), (pointer: coarse)").matches;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.3, 900);
  const time = { value: 0 }, sunDir = { value: new THREE.Vector3() };
  const land = { uTime: time, uSun: sunDir, uBack: { value: 0 }, uLit: { value: new THREE.Color() }, uRoot: { value: new THREE.Color() }, uTip: { value: new THREE.Color() } };
  const sky = makeSky(sunDir, time), ridges = makeRidges(), soil = makeGround(land), fog = new THREE.FogExp2(0xffffff, 0.004);
  scene.fog = fog; scene.add(sky.mesh, ridges, soil);
  let barley: THREE.Mesh | null = null, stalks = small ? 32000 : 76000;

  const fill = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight();
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2.5;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 13, bottom: -9, near: 1, far: 90 });
  const flood = [-1, 0, 1].map(() => { const l = new THREE.PointLight("#ffb867", 0, 26, 1.6); scene.add(l); return l; });
  scene.add(fill, sun, sun.target);

  const face = new THREE.MeshStandardMaterial({ map: boards(CREAM, 64), roughness: 0.82, emissive: "#ffb15c" });
  const side = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.8, emissive: RED });
  const wood = new THREE.MeshStandardMaterial({ map: boards("#a8743f", 170), roughness: 0.95 });
  const bulb = new THREE.MeshBasicMaterial({ color: "#ffffff" }), bulbGeo = new THREE.SphereGeometry(1, 8, 6);

  const font = new Font({ ...data, glyphs: Object.fromEntries(Object.entries(data.glyphs).map(([k, g]) => [k, { ...g, x_min: 0, x_max: g.ha }])) } as unknown as FontData);
  const made = new Map<string, Glyph>();
  const DEPTH = 0.26;
  /** One letter, a cap height tall, standing on y = 0 with its back at z = 0. */
  function glyph(ch: string) {
    let g = made.get(ch); if (g) return g;
    const shapes = font.generateShapes(ch, data.resolution / data.capHeight);
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: DEPTH, curveSegments: 7, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
    const lamps: THREE.Vector2[] = [];
    for (const s of shapes) for (const path of [s, ...s.holes]) {
      const pts = path.getSpacedPoints(Math.max(3, Math.round(path.getLength() / 0.155))), hole = path !== s, ccw = THREE.ShapeUtils.area(pts) > 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[(i - 1 + pts.length - 1) % (pts.length - 1)], b = pts[i + 1], t = b.clone().sub(a).normalize(), k = (ccw !== hole ? 1 : -1) * 0.095;
        const q = new THREE.Vector2(pts[i].x - t.y * k, pts[i].y + t.x * k);
        if (inside(q, pts) !== hole && !lamps.some((l) => l.distanceTo(q) < 0.1)) lamps.push(q);
      }
    }
    g = { geo, lamps }; made.set(ch, g); return g;
  }

  const sign = new THREE.Group(), frame = new THREE.Group(); scene.add(sign, frame);
  const state = { walk: 0, night: 0 }, lighting = { n: 0 };
  let letters: Letter[] = [], laid: Fit | null = null, name = "", W = 1, H = 1, box = { w: 20, h: 6, cap: 4.4 }, foot = 0, accent = 0, running = false, dirty = true, shadows = true, gone = false;
  const poke = () => { dirty = true; };
  const repaint = () => { dirty = true; shadows = true; };

  function makeLetter(ch: string): Letter {
    const g = glyph(ch), pivot = new THREE.Group(), mesh = new THREE.Mesh(g.geo, [face, side]);
    mesh.castShadow = mesh.receiveShadow = true; pivot.add(mesh);
    const lamp = new THREE.InstancedMesh(bulbGeo, bulb, g.lamps.length), m = new THREE.Matrix4();
    g.lamps.forEach((p, i) => { lamp.setMatrixAt(i, m.makeScale(0.024, 0.024, 0.024).setPosition(p.x, p.y, DEPTH + 0.022)); lamp.setColorAt(i, new THREE.Color("#ffffff")); });
    pivot.add(lamp); sign.add(pivot);
    return { ch, pivot, lamp };
  }
  const drop = (l: Letter) => { gsap.killTweensOf([l.pivot.position, l.pivot.rotation, l.pivot.scale]); sign.remove(l.pivot); l.lamp?.dispose(); };

  /** Names the typeface cannot spell are painted on one board instead. */
  function board(text: string) {
    const c = document.createElement("canvas"), x = c.getContext("2d")!; c.width = 2048; c.height = 512;
    x.fillStyle = CREAM; x.fillRect(0, 0, 2048, 512); x.fillStyle = RED; x.textAlign = "center"; x.textBaseline = "middle";
    let size = 330; do { x.font = `900 ${size}px system-ui, sans-serif`; size -= 10; } while (x.measureText(text).width > 1900 && size > 60);
    x.fillText(text, 1024, 268);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const w = box.w, h = Math.min(w / 4, box.h), m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), [side, side, side, side, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, emissiveMap: t, emissive: "#ffb15c", emissiveIntensity: 0 }), wood]);
    m.position.set(w / 2, h / 2, 0.25); m.castShadow = true;
    const pivot = new THREE.Group(); pivot.position.set(-w / 2, foot, 0); pivot.add(m); sign.add(pivot);
    letters = [{ ch: "", pivot, lamp: null }];
    laid = { cap: h, rows: 1, width: w / h, letters: [], ok: true, accent: false };
  }

  function timber(f: Fit) {
    frame.traverse((o) => { if (o instanceof THREE.InstancedMesh) { o.geometry.dispose(); o.dispose(); } }); frame.clear();
    const w = f.cap * f.width, h = f.cap * signHeight(f.rows), parts: THREE.Matrix4[] = [], x0 = -w / 2;
    const beam = (a: THREE.Vector3, b: THREE.Vector3, t: number) => { const d = b.clone().sub(a); parts.push(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), new THREE.Vector3(t, d.length(), t * 0.7))); };
    const rowW = (r: number) => { const l = f.letters.filter((q) => q.row === r); if (!l.length) return w; const e = l[l.length - 1]; return f.cap * (e.x + data.glyphs[e.ch].ha / data.capHeight); };
    const n = Math.max(2, Math.round(w / 2.9)), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    for (let i = 0; i <= n; i++) {
      const x = x0 + 0.25 + ((w - 0.5) * i) / n; let top = 0;
      for (let r = 0; r < f.rows; r++) if (x - x0 <= rowW(r) + 0.3) { top = foot + (rowBase(r, f.rows) + 0.86) * f.cap; break; }
      if (!top) continue;
      const wob = Math.sin(i * 7.3) * 0.05;
      beam(v(x, ground(x, -0.2) - 0.4, -0.2), v(x + wob, top, -0.2), 0.2);
      const reach = Math.min(3.4, 1 + h * 0.36);
      beam(v(x, ground(x, -reach) - 0.3, -reach), v(x + wob, foot + (top - foot) * 0.8, -0.24), 0.17);
      beam(v(x, foot + (top - foot) * 0.26, -0.22), v(x, foot + (top - foot) * 0.3, -reach * 0.66), 0.11);
    }
    for (let r = 0; r < f.rows; r++) for (const k of [0.2, 0.74]) { const y = foot + (rowBase(r, f.rows) + k) * f.cap; beam(v(x0 - 0.12, y + 0.03, -0.09), v(x0 + rowW(r) + 0.14, y - 0.03, -0.09), 0.16); }
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), wood, parts.length);
    parts.forEach((p, i) => m.setMatrixAt(i, p)); m.castShadow = m.receiveShadow = true; frame.add(m);
  }

  function build(animate: boolean) {
    const f = fit(name, data, box.w, box.h, box.cap), still = !animate || opts.reduced;
    // Small letters are lifted clear of the barley.
    foot = ground(0, 0) + 0.95 + Math.max(0, 2.1 - f.cap) * 0.4; accent = f.accent ? 0.3 : 0;
    if (!f.ok) { letters.forEach(drop); letters = []; board(name); }
    else {
      const old = letters.filter((l) => l.ch); letters.filter((l) => !l.ch).forEach(drop);
      letters = f.letters.map((p, i) => {
        const had = old[i], stay = had && had.ch === p.ch, l = stay ? had : makeLetter(p.ch);
        const x = f.cap * (p.x - f.width / 2), y = foot + f.cap * rowBase(p.row, f.rows), tilt = Math.sin(i * 12.9) * 0.012;
        if (stay && !still) { gsap.to(l.pivot.position, { x, y, z: 0, duration: 0.5, ease: "power3.out", onUpdate: repaint }); gsap.to(l.pivot.scale, { x: f.cap, y: f.cap, z: f.cap, duration: 0.5, ease: "power3.out" }); }
        else {
          l.pivot.position.set(x, y, 0); l.pivot.scale.setScalar(f.cap); l.pivot.rotation.set(0, 0, tilt);
          if (!still) { l.pivot.rotation.x = -1.75; gsap.to(l.pivot.rotation, { x: 0, duration: 0.95, delay: Math.min(0.6, i * 0.045), ease: "back.out(1.5)", onUpdate: repaint }); }
        }
        if (had && !stay) drop(had);
        return l;
      });
      old.slice(f.letters.length).forEach(drop);
      laid = f;
    }
    timber(laid!); repaint(); report();
  }

  // Camera
  const shotAt = (walk: number, night: number) => {
    const wide = W / H, tan = Math.tan((camera.fov * Math.PI) / 360) * 2, tall = laid ? laid.cap * signHeight(laid.rows) : box.h;
    const span = Math.max(box.w / (wide > 1.1 ? 0.86 : 0.92), 9) / (tan * wide), w = smooth(walk);
    const front = { az: -0.2, dist: span, up: 1.5, aim: foot + box.h * 0.46, side: wide > 1.1 ? -0.028 : -0.01, drop: wide > 1.1 ? -0.035 : 0.1 };
    const back = { az: -2.62, dist: wide > 1.1 ? 15.5 : 20, up: 1.35, aim: foot + tall * 0.42, side: wide > 1.1 ? -0.3 : 0, drop: wide > 1.1 ? 0 : 0.22 };
    const dark = { az: 0.24, dist: span * 1.04, up: 1.3, aim: foot + box.h * 0.46, side: wide > 1.1 ? 0.028 : 0.01, drop: wide > 1.1 ? 0.02 : 0.06 };
    const o = {} as typeof front; (Object.keys(front) as (keyof typeof front)[]).forEach((k) => { o[k] = night ? dark[k] : mix(front[k], back[k], w); });
    // Swing wide of the end of the sign on the way round.
    if (!night) o.dist += Math.sin(w * Math.PI) * (wide > 1.1 ? 5 : 0);
    return o;
  };
  function place() {
    const s = shotAt(state.walk, state.night), sway = opts.reduced ? 0 : Math.sin(time.value * 0.21) * 0.006, a = s.az + sway;
    const x = Math.sin(a) * s.dist, z = Math.cos(a) * s.dist;
    camera.position.set(x, ground(x, z) + s.up, z); camera.lookAt(0, s.aim, 0);
    camera.setViewOffset(W, H, s.side * W, s.drop * H, W, H); camera.updateMatrixWorld();
  }
  function report() {
    if (!laid) return;
    place();
    const w = (laid.cap * laid.width) / 2, h = laid.cap * (signHeight(laid.rows) + accent), b = { left: 1e9, top: 1e9, right: -1e9, bottom: -1e9 }, p = new THREE.Vector3();
    for (const x of [-w, w]) for (const y of [0, h]) for (const z of [0, DEPTH * laid.cap]) { p.set(x, foot + y, z).project(camera); const px = (p.x * 0.5 + 0.5) * W, py = (0.5 - p.y * 0.5) * H; b.left = Math.min(b.left, px); b.right = Math.max(b.right, px); b.top = Math.min(b.top, py); b.bottom = Math.max(b.bottom, py); }
    opts.onBox(b);
  }

  // Light
  const from = new THREE.Color(), to = new THREE.Color();
  function light() {
    const t = state.night ? 2 : smooth(Math.min(1, state.walk * 1.15)), a = HOURS[Math.min(1, Math.floor(t))], b = HOURS[Math.min(2, Math.floor(t) + 1)], k = t - Math.min(1, Math.floor(t));
    const c = {} as Record<(typeof COLORS)[number], THREE.Color>, n = {} as Record<(typeof NUMBERS)[number], number>;
    COLORS.forEach((q) => { c[q] = from.set(a[q]).clone().lerp(to.set(b[q]), k); }); NUMBERS.forEach((q) => { n[q] = mix(a[q], b[q], k); });
    const u = sky.uniforms; u.uTop.value.copy(c.top); u.uLow.value.copy(c.low); u.uGlow.value.copy(c.glow); u.uCloud.value.copy(c.cloud); u.uShade.value.copy(c.shade); u.uStars.value = n.stars; u.uAmount.value = n.amount;
    sunDir.value.set(Math.sin(n.az) * Math.cos(n.el), Math.sin(n.el), Math.cos(n.az) * Math.cos(n.el));
    sun.color.copy(c.sun); sun.intensity = n.power; sun.target.position.set(0, foot + 1.5, 0); sun.position.copy(sunDir.value).multiplyScalar(45).add(sun.target.position);
    fill.color.copy(c.fillUp); fill.groundColor.copy(c.fillDown); fill.intensity = n.fill;
    land.uLit.value.copy(c.lit); land.uRoot.value.copy(c.root); land.uTip.value.copy(c.tip); land.uBack.value = n.back;
    fog.color.copy(c.low); fog.density = n.haze; renderer.toneMappingExposure = n.exposure;
    ridges.children.forEach((r) => { const m = r as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; m.material.color.copy(c.shade).multiplyScalar(0.55).lerp(c.low, m.userData.haze); });
    const on = n.lamps; bulb.color.setScalar(mix(0.9, 2.6, on)).multiply(to.set("#ffd59a"));
    face.emissiveIntensity = 0.34 * Math.max(0, on - 0.1); side.emissiveIntensity = 0.1 * on;
    const w = laid ? laid.cap * laid.width : 10; flood.forEach((l, i) => { l.position.set((i - 1) * w * 0.36, foot + 1.1, 3.2); l.intensity = 34 * Math.max(0, on - 0.12); });
  }

  // Frame loop, on the same clock as everything else that moves.
  const quality = { ratio: Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75), slow: 0, seen: 0 };
  let last = 0;
  const tick = (now: number) => {
    const dt = last ? now - last : 0; last = now;
    if (!opts.reduced) { time.value += Math.min(dt, 0.05); dirty = true; }
    if (!dirty) return;
    dirty = false; draw();
    // Machines that cannot keep up get fewer pixels first, then fewer stalks.
    if (dt > 0 && dt < 1) { quality.seen++; if (dt > 0.026) quality.slow++; }
    if (quality.seen >= 50) {
      if (quality.slow > 30) {
        if (quality.ratio > 1) { quality.ratio = Math.max(1, quality.ratio - 0.35); renderer.setPixelRatio(quality.ratio); renderer.setSize(W, H, false); }
        else if (barley && stalks > 12000) { stalks = Math.round(stalks * 0.65); (barley.geometry as THREE.InstancedBufferGeometry).instanceCount = stalks; }
      }
      quality.seen = quality.slow = 0;
    }
  };
  function draw() { place(); light(); if (shadows) { renderer.shadowMap.needsUpdate = true; shadows = false; } renderer.render(scene, camera); }

  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    // Phone toolbars coming and going should not rebuild a hillside.
    const same = w === W && Math.abs(h - H) < 140 && barley; W = w; H = h;
    renderer.setPixelRatio(quality.ratio); renderer.setSize(W, H, false); camera.aspect = W / H;
    const wide = W / H;
    if (!same) {
      box = wide > 1.1 ? { w: Math.min(21, 10.5 * wide), h: 5.6, cap: 4.3 } : { w: 10, h: wide < 0.62 ? 7.6 : 6, cap: 4 };
      foot = ground(0, 0) + 0.95;
      if (barley) { scene.remove(barley); barley.geometry.dispose(); (barley.material as THREE.Material).dispose(); }
      const shots = [0, 0, 0, 0.18, 0.28, 0.36, 0.43, 0.5, 0.57, 0.65, 0.76, 1, 1].map((p) => shotAt(p, 0)).concat([shotAt(0, 1), shotAt(0, 1)]);
      barley = makeBarley(stalks, shots, Math.atan(Math.tan((camera.fov * Math.PI) / 360) * wide), land); scene.add(barley);
      if (name) build(false);
    }
    repaint(); report(); if (running) draw();
  }
  const watch = new ResizeObserver(size); watch.observe(host); size();

  return {
    setName(next) { const n = next.trim() || "Your group"; if (n === name) return; const first = !name; name = n; build(!first); if (running) poke(); },
    setWalk(p) { if (state.night || p === state.walk) return; state.walk = p; repaint(); },
    setNight(on) {
      if (!!state.night === on) return; state.night = on ? 1 : 0; repaint(); report();
      // The letters come on one after another.
      gsap.killTweensOf(lighting);
      letters.forEach((l) => { if (l.lamp) l.lamp.visible = !on || opts.reduced; });
      if (on && !opts.reduced) { lighting.n = 0; gsap.to(lighting, { n: letters.length, duration: Math.min(2.2, 0.5 + letters.length * 0.09), delay: 0.25, ease: "none", onUpdate: () => letters.forEach((l, i) => { if (l.lamp) l.lamp.visible = i < lighting.n; }) }); }
    },
    setRunning(on) { if (on === running || gone) return; running = on; last = 0; if (on) { repaint(); gsap.ticker.add(tick); } else gsap.ticker.remove(tick); },
    destroy() {
      gone = true; gsap.ticker.remove(tick); watch.disconnect(); letters.forEach(drop); made.forEach((g) => g.geo.dispose());
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); [m.material].flat().forEach((q) => q?.dispose()); });
      renderer.dispose();
    },
  };
}
