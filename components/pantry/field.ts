/**
 * A field of grain. Dark grains lie combed across the whole window, and a few thousand cream ones pour into whatever the page
 * is saying: the headline, a time, four plates, a clock, an address. A pointer or finger moves through them like a hand.
 * Nothing here carries meaning on its own. Every word it spells is also real text in the page.
 */
const VERT = `#version 300 es
in vec2 corner; in vec3 grain; in vec3 kind;   // grain: x, y, angle. kind: size, type, shade
uniform vec2 uRes, uShift; uniform float uSize, uField, uPad;
out vec2 at; flat out vec3 look; flat out vec2 lit;
void main() {
  float t = kind.y;
  // Rice is long, peas and lentils are round, a bean is somewhere between. The field is long and thin.
  vec2 half_ = t < .5 ? vec2(1., .30) : t < 1.5 ? vec2(1., .37) : t < 2.5 ? vec2(.62, .60) : t < 3.5 ? vec2(.92, .58) : vec2(.68, .66);
  half_ *= kind.x * (t < .5 ? uField : uSize) * .5;
  vec2 q = corner * (half_ + uPad), dir = vec2(cos(grain.z), sin(grain.z));
  vec2 p = grain.xy + uShift + vec2(q.x * dir.x - q.y * dir.y, q.x * dir.y + q.y * dir.x);
  at = q / half_; look = vec3(t, kind.z, half_.y); lit = vec2(dot(vec2(-.45, -.9), dir), dot(vec2(-.45, -.9), vec2(-dir.y, dir.x)));
  gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec2 at; flat in vec3 look; flat in vec2 lit; uniform float uShade, uDim; out vec4 color;
void main() {
  float round_ = look.x < 1.5 ? 2.5 : 2.;
  float d = pow(abs(at.x), round_) + at.y * at.y, soft = fwidth(d);
  float a = 1. - smoothstep(1. - soft, 1. + soft, d);
  if (uShade > 0.) { a = 1. - smoothstep(.35, 1.5, d); color = vec4(0.008, 0.055, 0.03, 1.) * a * uShade; return; }
  float light = dot(at, lit) * (1. - .25 * d), t = look.x, s = look.y;
  vec3 c = t < .5 ? mix(vec3(.050, .215, .130), vec3(.098, .345, .205), s) : t < 1.5 ? mix(vec3(.925, .875, .735), vec3(1., .975, .89), s) : t < 2.5 ? vec3(.62, .80, .36) : t < 3.5 ? vec3(.035, .10, .065) : mix(vec3(.98, .72, .16), vec3(1., .82, .30), s);
  c += (t < .5 ? .035 : t > 2.5 && t < 3.5 ? .10 : .085) * light;
  color = vec4(c, 1.) * a * (t < .5 ? uDim : 1.);
}`;

export type Say = { people: number; bringing: boolean[]; hours: readonly [number, number] };
export type Field = { measure(say: Say): void; stop(): void };
type Spot = [x: number, y: number, angle: number];
type Shape = { name: string; mid: number; top: number; bottom: number; cream: Spot[]; yolk: Spot[]; gap: number };

const TAU = Math.PI * 2, GOLDEN = 2.399963;
/** The same numbers every visit, so the field never looks broken by bad luck. */
function dice(seed: number) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Finds places for grains inside words. Each grain lies along the stroke it is in, which keeps small letters readable. */
function spell(lines: { text: string; font: string; x: number; y: number; w: number; h: number }[], count: number) {
  const x0 = Math.min(...lines.map((l) => l.x)) - 24, y0 = Math.min(...lines.map((l) => l.y)) - 24;
  const w = Math.max(...lines.map((l) => l.x + l.w)) + 24 - x0, h = Math.max(...lines.map((l) => l.y + l.h)) + 24 - y0;
  const q = Math.min(1, Math.sqrt(420_000 / (w * h))), W = Math.ceil(w * q), H = Math.ceil(h * q);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.scale(q, q); x.textBaseline = "alphabetic";
  for (const l of lines) { x.font = l.font; const m = x.measureText(l.text), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent; x.fillText(l.text, l.x - x0, l.y - y0 + (l.h * up) / (up + down)); }
  const px = x.getImageData(0, 0, W, H).data, ink = new Float32Array(W * H);
  let area = 0;
  for (let i = 0; i < ink.length; i++) { ink[i] = px[i * 4 + 3] / 255; area += ink[i]; }
  // Blurred, the letters become hills, and the direction along a hillside is the direction of the stroke.
  let hill = ink;
  const r = Math.max(2, Math.round((lines[0].h * q) / 26));
  for (let pass = 0; pass < 2; pass++) {
    const mid = new Float32Array(W * H), out = new Float32Array(W * H);
    for (let j = 0; j < H; j++) { let s = 0; for (let i = -r; i < W; i++) { if (i + r < W) s += hill[j * W + i + r]; if (i - r - 1 >= 0) s -= hill[j * W + i - r - 1]; if (i >= 0) mid[j * W + i] = s; } }
    for (let i = 0; i < W; i++) { let s = 0; for (let j = -r; j < H; j++) { if (j + r < H) s += mid[(j + r) * W + i]; if (j - r - 1 >= 0) s -= mid[(j - r - 1) * W + i]; if (j >= 0) out[j * W + i] = s; } }
    hill = out;
  }
  const rnd = dice(7), spots: Spot[] = [];
  const inside = (a: number, b: number) => (a > 0 && b > 0 && a < W - 1 && b < H - 1 ? ink[(b | 0) * W + (a | 0)] : 0);
  const lay = (a: number, b: number) => {
    const i = (b | 0) * W + (a | 0), gx = hill[i + 1] - hill[i - 1], gy = hill[i + W] - hill[i - W];
    spots.push([a / q + x0, b / q + y0, Math.atan2(gx, -gy) + (rnd() - 0.5) * 0.5]);
  };
  const step = Math.sqrt(area / (count * 0.9)), rim = step * 0.4;
  // Grains have a width, so they keep off the very edge and the holes in an e stay open.
  const deep = (a: number, b: number) => Math.min(inside(a, b), inside(a - rim, b), inside(a + rim, b), inside(a, b - rim), inside(a, b + rim));
  for (let b = step / 2, row = 0; b < H; b += step * 0.93, row++) for (let a = (row % 2) * step * 0.5; a < W; a += step * 1.075) {
    const u = a + (rnd() - 0.5) * step * 0.6, v = b + (rnd() - 0.5) * step * 0.6;
    if (deep(u, v) > 0.5) lay(u, v);
  }
  for (let tries = 0; spots.length < count && tries < count * 60; tries++) { const u = rnd() * W, v = rnd() * H; if (deep(u, v) > 0.7) lay(u, v); }
  return { spots, gap: step / q };
}

/** Seeds on a sunflower: an even way to fill a circle with any number of grains. */
const flower = (x: number, y: number, r: number, n: number, turn = 0): Spot[] => Array.from({ length: n }, (_, i) => { const a = i * GOLDEN + turn, d = r * Math.sqrt((i + 0.5) / n); return [x + Math.cos(a) * d, y + Math.sin(a) * d, a + Math.PI / 2]; });

/** Four foods as four patterns. None of them is a drawing of the food, only of how it moves. */
const plates: ((r: number, n: number, rnd: () => number) => Spot[])[] = [
  // Rice falls.
  (r, n, rnd) => { const s = Math.sqrt((Math.PI * r * r) / n), out: Spot[] = [], a = -1.05; for (let v = -r; v < r; v += s * 0.72) { const slip = rnd() * 9; for (let u = -r; u < r; u += s * 1.39) { const p = u + slip, x = Math.cos(a) * p - Math.sin(a) * v, y = Math.sin(a) * p + Math.cos(a) * v; if (x * x + y * y < r * r) out.push([x, y, a + (rnd() - 0.5) * 0.12]); } } return out; },
  // Peanut butter is one turn of a knife.
  (r, n, rnd) => { const out: Spot[] = [], turns = 3.6; for (let i = 0; i < n; i++) { const t = Math.sqrt((i + 0.5) / n), a = t * turns * TAU, d = t * r * 0.93, lane = (rnd() - 0.5) * r * 0.165; out.push([Math.cos(a) * (d + lane), Math.sin(a) * (d + lane), a + Math.PI / 2 + 0.12]); } return out; },
  // Milk is one drop.
  (r, n, rnd) => { const rings = 6, out: Spot[] = [], total = Array.from({ length: rings }, (_, k) => k + 0.7).reduce((a, b) => a + b, 0); for (let k = 0; k < rings; k++) { const m = Math.round((n * (k + 0.7)) / total), d = (r * (k + 0.55)) / rings; for (let i = 0; i < m; i++) { const a = (i / m) * TAU + rnd() * 0.02; const e = d + (rnd() - 0.5) * r * 0.085; out.push([Math.cos(a) * e, Math.sin(a) * e, a + Math.PI / 2]); } } return out; },
  // Cereal is a crowd of small loops.
  (r, n, rnd) => { const out: Spot[] = [], loops = 19, each = Math.round(n / loops), size = r * 0.142; const seats: [number, number][] = [[0, 0]]; for (let k = 0; k < 6; k++) seats.push([Math.cos((k * TAU) / 6) * r * 0.42, Math.sin((k * TAU) / 6) * r * 0.42]); for (let k = 0; k < 12; k++) seats.push([Math.cos(((k + 0.5) * TAU) / 12) * r * 0.83, Math.sin(((k + 0.5) * TAU) / 12) * r * 0.83]); for (const [x, y] of seats) for (let i = 0; i < each; i++) { const a = (i / each) * TAU, e = size + (rnd() - 0.5) * r * 0.085; out.push([x + Math.cos(a) * e, y + Math.sin(a) * e, a + Math.PI / 2]); } return out; },
];

export function grain(canvas: HTMLCanvasElement, root: HTMLElement, still: boolean, ready: () => void): Field | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s); }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn("grain:", gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program);
  const at = (n: string) => gl.getUniformLocation(program, n), slot = (n: string) => gl.getAttribLocation(program, n);
  const u = { res: at("uRes"), shift: at("uShift"), size: at("uSize"), field: at("uField"), pad: at("uPad"), shade: at("uShade"), dim: at("uDim") };
  const [quad, moving, fixed] = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
  gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(slot("corner")); gl.vertexAttribPointer(slot("corner"), 2, gl.FLOAT, false, 0, 0);
  const aim = (first: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, moving); gl.vertexAttribPointer(slot("grain"), 3, gl.FLOAT, false, 12, first * 12);
    gl.bindBuffer(gl.ARRAY_BUFFER, fixed); gl.vertexAttribPointer(slot("kind"), 3, gl.FLOAT, false, 12, first * 12);
  };
  for (const n of ["grain", "kind"]) { gl.enableVertexAttribArray(slot(n)); gl.vertexAttribDivisor(slot(n), 1); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0.031, 0.145, 0.09, 1);

  // Three pools of grain, one after the other in every array: the field, the cream, the yolk.
  let F = 0, C = 0, Y = 0, N = 0;
  let homeX: Float32Array, homeY: Float32Array, homeA: Float32Array, offX: Float32Array, offY: Float32Array, velX: Float32Array, velY: Float32Array, turn: Float32Array, hold: Float32Array, pull: Float32Array, own: Float32Array, data: Float32Array;
  let w = 0, h = 0, ratio = 1, limit = 2, thin = 1, tile = 0, size = 10, want = 10, dim = 1;
  let shapes: Shape[] = [], shown: Shape | null = null, say: Say = { people: 1, bringing: [], hours: [0, 0] };
  let frame = 0, last = 0, slow = 0, stopped = false, begun = false;
  const hand = { x: -999, y: -999, px: -999, py: -999, live: false }, bursts: [number, number][] = [];

  const plant = () => {
    const small = w < 700, spacing = (small ? 10.5 : 13) / Math.sqrt(thin), rnd = dice(3), field: number[] = [];
    tile = h + 60;
    // Combed in long lazy waves, the way a rake would leave it.
    for (let y = 0, row = 0; y < tile; y += spacing * 0.62, row++) for (let x = (row % 2) * spacing * 0.7 - spacing; x < w + spacing; x += spacing * 1.42) {
      const fx = x + (rnd() - 0.5) * spacing * 0.7, fy = y + (rnd() - 0.5) * spacing * 0.5, wave = Math.sin(fx * 0.0042 + Math.sin((fy / tile) * TAU) * 1.3) * 0.55 + Math.cos((fy / tile) * TAU * 2 + fx * 0.0023) * 0.4;
      field.push(fx, fy, wave + (rnd() - 0.5) * 0.35);
    }
    F = field.length / 3; C = small ? 6400 : Math.min(13000, Math.round((w * h) / 105)); Y = small ? 300 : 560; N = F + C + Y;
    const make = () => new Float32Array(N);
    homeX = make(); homeY = make(); homeA = make(); offX = make(); offY = make(); velX = make(); velY = make(); turn = make(); hold = make(); pull = make(); own = make();
    data = new Float32Array(N * 3);
    const kind = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const c = i - F, food = rnd();
      const type = i < F ? 0 : c >= C ? 4 : food < 0.014 ? 2 : food < 0.026 ? 3 : 1;
      kind.set([(0.82 + rnd() * 0.36) * (type === 3 ? 1.15 : 1), type, rnd()], i * 3);
      pull[i] = 62 + rnd() * 70; own[i] = (rnd() - 0.5) * 6;
      if (i < F) { homeX[i] = field[i * 3]; homeY[i] = field[i * 3 + 1]; homeA[i] = turn[i] = field[i * 3 + 2]; }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, fixed); gl.bufferData(gl.ARRAY_BUFFER, kind, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, moving); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    shown = null;
  };

  const shape = (name: string, box: DOMRect, cream: Spot[], yolk: Spot[], gap: number): Shape => {
    const rnd = dice(11), top = box.top + scrollY, order = (s: Spot[]) => s.map((p) => [p[0] + (rnd() - 0.5) * 90, p] as const).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
    return { name, top, bottom: top + box.height, mid: top + box.height / 2, cream: order(cream), yolk: order(yolk), gap };
  };
  /** Reads where the page wants grain, from the same elements that hold the real words. */
  const look = () => {
    const all: Shape[] = [], down = scrollY;
    const words = (el: Element) => [...el.querySelectorAll<HTMLElement>("[data-line]"), ...(el.matches("[data-line]") ? [el as HTMLElement] : [])].map((l) => {
      const range = document.createRange(); range.selectNodeContents(l);
      const b = range.getBoundingClientRect(), s = getComputedStyle(l);
      return { text: l.textContent!, font: `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, x: b.left, y: b.top + down, w: b.width, h: b.height };
    });
    for (const el of root.querySelectorAll<HTMLElement>("[data-pour]")) {
      const box = el.getBoundingClientRect(), name = el.dataset.pour!;
      if (!box.width) continue;
      const cx = box.left + box.width / 2, cy = box.top + down + box.height / 2;
      if (name === "words" || name === "time" || name === "sign") {
        const { spots, gap } = spell(words(el), C + (name === "time" ? 0 : Y));
        let yolk: Spot[] = [], cream = spots;
        if (name === "time") {
          const seats = root.querySelector<HTMLElement>("[data-people]")!.getBoundingClientRect(), n = say.people, each = Math.floor(Y / n);
          // As few rows as fit, with the rounds as large as they can be.
          let per = n, r = 0;
          for (let k = 1; k <= n; k++) { const fits = Math.min(seats.width / (k * 2.2 - 0.2), seats.height / (Math.ceil(n / k) * 2.2 - 0.2), 44); if (fits > r) { r = fits; per = k; } }
          for (let i = 0; i < n; i++) yolk.push(...flower(seats.left + r + (i % per) * r * 2.2, seats.top + down + r + Math.floor(i / per) * r * 2.2, r * Math.min(0.94, 0.42 + Math.sqrt(each) / 17), each, i));
        } else { const some = dice(23), part = Math.min(Y, w < 700 ? 180 : 270) / spots.length, pick = spots.map((s) => [s, some() < part] as const); yolk = pick.filter((p) => p[1]).map((p) => p[0]); cream = pick.filter((p) => !p[1]).map((p) => p[0]); }
        all.push(shape(name, box, cream, yolk, gap));
      } else if (name === "plates") {
        const seats = [...el.querySelectorAll<HTMLElement>("[data-plate]")].map((p) => p.getBoundingClientRect()), rnd = dice(5), each = Math.floor(C / 4), cream: Spot[] = [], yolk: Spot[] = [];
        const chosen = say.bringing.filter(Boolean).length;
        seats.forEach((b, i) => {
          const r = b.width / 2, x = b.left + r, y = b.top + down + r, on = say.bringing[i];
          cream.push(...plates[i](r * 0.84, each, rnd).map((s): Spot => [s[0] + x, s[1] + y, s[2]]));
          // The yolk goes to whatever somebody has offered to bring. Until then it is shared out.
          if (on) { const n = Math.floor(Y / chosen); for (let k = 0; k < n; k++) { const a = (k / n) * TAU; yolk.push([x + Math.cos(a) * r * (0.95 + (k % 2) * 0.05 * (chosen < 3 ? 1 : 0)), y + Math.sin(a) * r * (0.95 + (k % 2) * 0.05 * (chosen < 3 ? 1 : 0)), a]); } }
          else if (!chosen) { const n = Math.floor(Y / 4); for (let k = 0; k < n; k++) { const a = rnd() * TAU, d = r * 0.82 * Math.sqrt(rnd()); yolk.push([x + Math.cos(a) * d, y + Math.sin(a) * d, a]); } }
        });
        all.push(shape(name, box, cream, yolk, Math.sqrt((Math.PI * (seats[0].width * 0.42) ** 2) / each)));
      } else {
        // A clock with only two hours on it.
        const r = Math.min(box.width, box.height) / 2, [from, to] = say.hours.map((t) => (((t % 12) / 12) * TAU)), long = (to - from + TAU) % TAU, cream: Spot[] = [], yolk: Spot[] = [];
        const n = Math.round(C * 1.2);
        for (const s of flower(cx, cy, r, n)) {
          const a = (Math.atan2(s[0] - cx, cy - s[1]) + TAU) % TAU, d = Math.hypot(s[0] - cx, s[1] - cy), near = Math.abs(((a / TAU) * 12 + 0.5) % 1 - 0.5) * (TAU / 12) * d, into = (a - from + TAU) % TAU;
          if (d < r * 0.09 || (near < r * 0.012 && d > r * 0.8)) continue;
          if (into > long + 0.02 && into < TAU - 0.02) cream.push([s[0], s[1], Math.atan2(s[1] - cy, s[0] - cx) + (d > r * 0.8 ? 0 : Math.PI / 2)]);
        }
        for (let k = 0; k < Y; k++) { const d = r * Math.sqrt(0.02 + 1.02 * ((k + 0.5) / Y)), a = from + long * ((k * 0.618034) % 1) * 0.94 + long * 0.03; yolk.push([cx + Math.sin(a) * d, cy - Math.cos(a) * d, a]); }
        all.push(shape(name, box, cream, yolk, Math.sqrt((Math.PI * r * r) / n)));
      }
    }
    shapes = all;
  };

  /** Sends every grain to its place in another shape. They keep where they are on the screen and travel from there. */
  const pour = (to: Shape, quiet = false) => {
    const fresh = !shown;
    shown = to; for (const el of root.querySelectorAll<HTMLElement>("[data-pour]")) el.toggleAttribute("data-here", el.dataset.pour === to.name); want = Math.min(19, Math.max(w < 700 ? 4.8 : 8, to.gap * 2.05));
    if (fresh) size = want;
    for (const [first, pool, spots] of [[F, C, to.cream], [F + C, Y, to.yolk]] as const) for (let k = 0; k < pool; k++) {
      const i = first + k, s = spots[Math.min(spots.length - 1, Math.floor((k * spots.length) / pool))];
      if (!s) continue;
      const x = homeX[i] + offX[i], y = homeY[i] + offY[i];
      homeX[i] = s[0]; homeY[i] = s[1]; homeA[i] = s[2];
      // More grains than places: the spare ones lie on top, slightly askew.
      if (spots.length < pool && k > 0 && Math.floor(((k - 1) * spots.length) / pool) === Math.floor((k * spots.length) / pool)) { homeX[i] += own[i] * 0.6; homeY[i] += own[i] * 0.4; homeA[i] += own[i] * 0.2; }
      if (fresh || still) { offX[i] = offY[i] = velX[i] = velY[i] = 0; turn[i] = homeA[i]; continue; }
      offX[i] = x - homeX[i]; offY[i] = y - homeY[i];
      const far = Math.abs(offX[i]) + Math.abs(offY[i]);
      if (far > 3 && !quiet) { hold[i] = Math.max(hold[i], Math.random() * 0.42); velX[i] += (Math.random() - 0.5) * 200; velY[i] += Math.random() * 200; }
    }
  };
  const choose = () => {
    const up = scrollY, view = innerHeight, middle = up + view * 0.5;
    let best = shapes[0], near = Infinity;
    for (const s of shapes) { const d = middle < s.top ? s.top - middle : middle > s.bottom ? middle - s.bottom : 0, hidden = Math.max(0, up - s.top) + Math.max(0, s.bottom - up - view), score = d * 0.5 + hidden + Math.abs(s.mid - middle) * 0.01; if (score < near) { near = score; best = s; } }
    if (best && best !== shown) { pour(best); if (!still) last ||= performance.now(); }
  };

  const draw = () => {
    if (!N || stopped) return;
    const down = scrollY;
    for (let i = 0; i < F; i++) { let y = (homeY[i] - down) % tile; if (y < 0) y += tile; const o = i * 3; data[o] = homeX[i] + offX[i]; data[o + 1] = y - 30 + offY[i]; data[o + 2] = turn[i]; }
    for (let i = F; i < N; i++) { const o = i * 3; data[o] = homeX[i] + offX[i]; data[o + 1] = homeY[i] - down + offY[i]; data[o + 2] = turn[i]; }
    gl.bindBuffer(gl.ARRAY_BUFFER, moving); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.res, w, h); gl.uniform1f(u.size, size); gl.uniform1f(u.field, w < 700 ? 13 : 16.5);
    // The field quiets down behind the parts of the page people read.
    dim = 1 - Math.min(1, Math.max(0, down / (h * 0.7))) * 0.62;
    gl.uniform1f(u.dim, dim); gl.uniform1f(u.shade, 0); gl.uniform1f(u.pad, 0.8); gl.uniform2f(u.shift, 0, 0);
    aim(0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, F);
    aim(F); gl.uniform1f(u.shade, 0.55); gl.uniform1f(u.pad, size * 0.16); gl.uniform2f(u.shift, size * 0.1, size * 0.24); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, C + Y);
    gl.uniform1f(u.shade, 0); gl.uniform1f(u.pad, 0.8); gl.uniform2f(u.shift, 0, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, C + Y);
  };

  /** One hand's width of push along the line it just moved. */
  const sweep = (ax: number, ay: number, bx: number, by: number, reach: number, force: number) => {
    const down = scrollY, dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy, speed = Math.min(60, Math.sqrt(len)), reach2 = reach * reach;
    for (let i = 0; i < N; i++) {
      const x = homeX[i] + offX[i]; let y = homeY[i] - down;
      if (i < F) { y %= tile; if (y < 0) y += tile; y -= 30; }
      y += offY[i];
      const t = len ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / len)) : 0, ex = x - ax - dx * t, ey = y - ay - dy * t, d2 = ex * ex + ey * ey;
      if (d2 > reach2) continue;
      const d = Math.sqrt(d2) + 0.01, near = 1 - d / reach, push = near * force * (0.55 + own[i] * 0.09 + 0.45);
      velX[i] += (ex / d) * push + dx * near * 5; velY[i] += (ey / d) * push + dy * near * 5;
      hold[i] = Math.max(hold[i], Math.min(1.25, 0.6 + near + speed * 0.004));
    }
  };

  const tick = (now: number) => {
    frame = 0;
    const took = (now - last) / 1000 || 0.016, dt = Math.min(0.033, Math.max(0.001, took)); last = now;
    slow = took > 0.03 && took < 0.5 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24) { slow = 0; if (limit > 1) { limit = 1; fit(); } else if (thin > 0.5) { thin = 0.5; plant(); look(); choose(); } }
    if (hand.live) { sweep(hand.px, hand.py, hand.x, hand.y, w < 700 ? 46 : 74, 190); hand.px = hand.x; hand.py = hand.y; hand.live = false; }
    for (const [x, y] of bursts.splice(0)) sweep(x, y, x, y, w < 700 ? 96 : 170, 900);
    size += (want - size) * (1 - Math.exp(-dt * 5));
    let busy = Math.abs(want - size) > 0.05;
    const settle = Math.exp(-dt * 1.15), swing = 1 - Math.exp(-dt * 9);
    for (let i = 0; i < N; i++) {
      const ox = offX[i], oy = offY[i], off = Math.abs(ox) + Math.abs(oy);
      if (off < 0.25 && Math.abs(velX[i]) + Math.abs(velY[i]) < 2) { offX[i] = offY[i] = velX[i] = velY[i] = hold[i] = 0; const a = homeA[i] - turn[i]; if (Math.abs(a) > 0.01) { turn[i] += a * swing; busy = true; } continue; }
      busy = true;
      // A pushed grain drags like sand first, then the pull home takes over.
      const held = Math.min(1, hold[i]), k = pull[i] * (1 - held) * (1 - held), drag = held * 5.5 + (1 - held) * 1.75 * Math.sqrt(pull[i]);
      velX[i] = (velX[i] - k * ox * dt) / (1 + drag * dt); velY[i] = (velY[i] - k * oy * dt) / (1 + drag * dt);
      offX[i] += velX[i] * dt; offY[i] += velY[i] * dt;
      hold[i] = Math.max(0, hold[i] * settle - dt * 0.35);
      const loose = Math.min(1, off / 40); turn[i] += (homeA[i] + own[i] * 0.5 * loose - turn[i]) * swing;
    }
    draw();
    if (busy || hand.live || bursts.length) wake();
  };
  const wake = () => { if (!frame && !still && !stopped && begun && !document.hidden) { if (performance.now() - last > 100) last = performance.now() - 16; frame = requestAnimationFrame(tick); } };

  const fit = () => {
    w = root.clientWidth; h = canvas.clientHeight;
    ratio = Math.min(devicePixelRatio || 1, limit, Math.sqrt(3_600_000 / (w * h)));
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); gl.viewport(0, 0, canvas.width, canvas.height);
  };
  let wide = 0, tall = 0;
  const resize = () => {
    if (!begun) return;
    const nw = root.clientWidth, nh = canvas.clientHeight;
    if (nw !== wide || Math.abs(nh - tall) > 1) { wide = nw; tall = nh; fit(); plant(); }
    look(); shown = shown && (shapes.find((s) => s.name === shown!.name) ?? null); if (shown) pour(shown, true); choose(); draw(); wake();
  };
  const move = (x: number, y: number) => { if (hand.px < -900 || !frame) { hand.px = hand.x < -900 ? x : hand.x; hand.py = hand.y < -900 ? y : hand.y; } hand.x = x; hand.y = y; hand.live = true; wake(); };
  const listen: [string, (e: never) => void][] = still ? [] : [
    ["pointermove", (e: PointerEvent) => { if (e.pointerType === "mouse") move(e.clientX, e.clientY); }],
    ["touchstart", (e: TouchEvent) => { hand.x = hand.px = e.touches[0].clientX; hand.y = hand.py = e.touches[0].clientY; }],
    ["touchmove", (e: TouchEvent) => move(e.touches[0].clientX, e.touches[0].clientY)],
    ["pointerdown", (e: PointerEvent) => { if (!(e.target as Element).closest?.("a, button, label, input")) { bursts.push([e.clientX, e.clientY]); wake(); } }],
  ];
  const scroll = () => { if (!begun) return; choose(); if (!frame) { draw(); wake(); } };
  /** Hands the page back its own words and pictures. */
  const bare = () => { delete root.dataset.grain; for (const el of root.querySelectorAll("[data-here]")) el.removeAttribute("data-here"); };
  const lost = (e: Event) => { e.preventDefault(); stopped = true; bare(); };
  const watch = new ResizeObserver(resize);
  for (const [n, f] of listen) window.addEventListener(n, f as EventListener, { passive: true });
  window.addEventListener("scroll", scroll, { passive: true }); document.addEventListener("visibilitychange", wake); canvas.addEventListener("webglcontextlost", lost);

  document.fonts.ready.then(() => {
    if (stopped) return;
    begun = true; watch.observe(root); resize(); ready();
    if (still || scrollY > h * 0.3) return;
    // One hand goes through the words, so people see they can. It takes under two seconds and never repeats.
    const box = shapes[0], start = performance.now() + 700, x0 = w * 0.96, x1 = -80;
    let seen = false;
    const guide = () => {
      if (stopped || seen || scrollY > 40) return;
      const t = (performance.now() - start) / 950;
      if (t >= 1) return;
      if (t > 0) { const e = t * t * (3 - 2 * t); move(x0 + (x1 - x0) * e, box.top + (box.bottom - box.top) * (0.3 + 0.42 * e + 0.12 * Math.sin(e * 5))); }
      requestAnimationFrame(guide);
    };
    window.addEventListener("pointermove", () => { seen = true; }, { once: true, passive: true });
    requestAnimationFrame(guide);
  });

  return {
    measure(next) { say = next; resize(); },
    stop() {
      stopped = true; cancelAnimationFrame(frame); watch.disconnect(); bare();
      for (const [n, f] of listen) window.removeEventListener(n, f as EventListener);
      window.removeEventListener("scroll", scroll); document.removeEventListener("visibilitychange", wake); canvas.removeEventListener("webglcontextlost", lost);
    },
  };
}
