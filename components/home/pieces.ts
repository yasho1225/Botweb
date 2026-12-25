/**
 * Builds words out of real-looking things: flowers, pencils, fruit.
 *
 * 1. The words are drawn on a small hidden canvas, one stretch per line so every line fills the width.
 * 2. `pack` drops things into the letters, big ones where the strokes are thick.
 * 3. WebGL draws each thing twice, once as its own shadow, from a sheet of 16 renders.
 *
 * The page says how far the scroll has gone, and the same things travel from the letters to a frame.
 */

export type Sheet = { src: string; long: number; size: number };
export type Rect = { x: number; y: number; w: number; h: number };
type Spot = { x: number; y: number; r: number; a: number };

const MAX = 1500;
const STRETCH = ["condensed", "semi-condensed", "normal", "semi-expanded", "expanded"];
const CAP = 0.72;

const rand = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Every way to break a few words into lines, in order. */
function breaks(words: string[]): string[][] {
  if (words.length < 2) return [words];
  const out: string[][] = [];
  const n = Math.min(words.length - 1, 6);
  for (let m = 0; m < 1 << n; m++) {
    const lines = [words[0]];
    for (let i = 1; i < words.length; i++) {
      if (i <= n && m & (1 << (i - 1))) lines.push(words[i]);
      else lines[lines.length - 1] += ` ${words[i]}`;
    }
    if (lines.length < 5) out.push(lines);
  }
  return out;
}

function typeset(ctx: CanvasRenderingContext2D, text: string, family: string, W: number, H: number) {
  const words = text.trim().toUpperCase().split(/\s+/).slice(0, 8);
  const gap = 0.13;
  let best: { score: number; lines: { t: string; font: string; sx: number; x: number; base: number }[] } | null = null;
  for (const lines of breaks(words)) {
    const full = H / (lines.length + gap * (lines.length - 1));
    // The widest line may have to bring the height down for all of them.
    const fit = (cap: number) => lines.map((t) => {
      let pick: { font: string; sx: number; w: number } | null = null;
      for (const name of STRETCH) {
        const font = `900 ${name} ${cap / CAP}px ${family}`;
        ctx.font = font;
        const w = ctx.measureText(t).width;
        const sx = Math.min(1.5, Math.max(0.84, W / w));
        const now = { font, sx, w: w * sx };
        if (!pick || Math.abs(now.w - W) < Math.abs(pick.w - W) - 1) pick = now;
      }
      return { t, ...pick! };
    });
    let cap = full, set = fit(cap);
    const over = Math.max(...set.map((l) => l.w)) / W;
    if (over > 1.001) { cap = full / over; set = fit(cap); }
    const area = set.reduce((s, l) => s + Math.min(l.w, W) * cap, 0);
    const score = area * (0.6 + 0.4 * (cap / full));
    if (!best || score > best.score) {
      const block = cap * (lines.length + gap * (lines.length - 1));
      best = { score, lines: set.map((l, i) => ({ t: l.t, font: l.font, sx: l.sx, x: (W - l.w) / 2, base: (H - block) / 2 + cap * (i + 1) + cap * gap * i })) };
    }
  }
  return best!.lines;
}

/** Fills the letters. Long things lie along the strokes; round ones overlap like a bouquet. */
export function pack(text: string, family: string, box: Rect, sheet: Sheet, seed = 7): Spot[] {
  const k = Math.min(1, 860 / box.w);
  const W = Math.max(8, Math.round(box.w * k)), H = Math.max(8, Math.round(box.h * k));
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const m = W * 0.012;
  for (const l of typeset(ctx, text, family, W - m * 2, H - m * 2)) {
    ctx.save();
    ctx.translate(l.x + m, l.base + m);
    ctx.scale(l.sx, 1);
    ctx.font = l.font;
    ctx.fillText(l.t, 0, 0);
    ctx.restore();
  }
  const px = ctx.getImageData(0, 0, W, H).data;
  const d = new Float32Array(W * H);
  for (let i = 0; i < d.length; i++) d[i] = px[i * 4 + 3] > 110 ? 1e4 : 0;
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (d[i]) d[i] = Math.min(d[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414);
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x;
    if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414);
  }
  const inside: number[] = [];
  const thick: number[] = [];
  for (let i = 0; i < d.length; i++) if (d[i] > 0.5) { inside.push(i); if (i % 7 === 0) thick.push(d[i]); }
  if (!inside.length) return [];
  thick.sort((a, b) => a - b);
  const stroke = Math.max(3, thick[Math.floor(thick.length * 0.9)]);
  const R = rand(seed);
  const cell = Math.max(3, stroke * 0.6), gw = Math.ceil(W / cell) + 1, gh = Math.ceil(H / cell) + 1;
  const out: Spot[] = [];
  const steps = sheet.long > 1 ? [-0.7, 0, 0.7] : [0];

  const layer = (r0: number, r1: number, inset: number, space: number, tries: number, loose: number) => {
    const grid: number[][] = Array.from({ length: gw * gh }, () => []);
    const pts: number[] = [];
    for (let n = 0; n < tries && out.length < MAX; n++) {
      const i = inside[Math.floor(R() * inside.length)];
      const x = i % W, y = Math.floor(i / W);
      const r = r0 + (r1 - r0) * R() ** 1.6;
      let a = R() * Math.PI * 2;
      const half = r / sheet.long; // half the thickness of a long thing
      if (d[i] < (sheet.long > 1 ? half : r) * inset) continue;
      if (sheet.long > 1) {
        const gx = at(x + 3, y) - at(x - 3, y), gy = at(x, y + 3) - at(x, y - 3);
        a = Math.hypot(gx, gy) > 0.8 ? Math.atan2(gy, gx) + Math.PI / 2 : a;
        a += (R() - 0.5) * loose + (R() < 0.5 ? Math.PI : 0);
        const ex = Math.cos(a) * r * 0.86, ey = Math.sin(a) * r * 0.86;
        if (at(Math.round(x + ex), Math.round(y + ey)) < half * 0.35 || at(Math.round(x - ex), Math.round(y - ey)) < half * 0.35) continue;
      }
      const body = sheet.long > 1 ? half * 1.25 : r;
      let ok = true;
      const mine = steps.map((s) => [x + Math.cos(a) * r * s, y + Math.sin(a) * r * s]);
      for (const [mx, my] of mine) {
        const cx = Math.floor(mx / cell), cy = Math.floor(my / cell), reach = Math.ceil(((body + r1) * space) / cell);
        for (let gy2 = Math.max(0, cy - reach); ok && gy2 <= Math.min(gh - 1, cy + reach); gy2++)
          for (let gx2 = Math.max(0, cx - reach); ok && gx2 <= Math.min(gw - 1, cx + reach); gx2++)
            for (const q of grid[gy2 * gw + gx2]) {
              const dx = pts[q] - mx, dy = pts[q + 1] - my, need = (pts[q + 2] + body) * space;
              if (dx * dx + dy * dy < need * need) { ok = false; break; }
            }
        if (!ok) break;
      }
      if (!ok) continue;
      for (const [mx, my] of mine) {
        const g = Math.min(gh - 1, Math.max(0, Math.floor(my / cell))) * gw + Math.min(gw - 1, Math.max(0, Math.floor(mx / cell)));
        grid[g].push(pts.length);
        pts.push(mx, my, body);
      }
      out.push({ x: box.x + x / k, y: box.y + y / k, r: r / k, a });
    }
  };
  const s = stroke * sheet.size, L = sheet.long;
  if (L > 1) {
    layer(s * 0.95, s * 1.25, 0.5, 0.62, 9000, 0.5);
    layer(s * 0.95, s * 1.45, 0.7, 0.8, 7000, 0.7);
  } else {
    layer(s * 0.36, s * 0.5, 0.55, 0.62, 9000, 0);
    layer(s * 0.5, s * 0.78, 0.72, 0.72, 9000, 0);
    layer(s * 0.8, s * 1.02, 0.8, 1.05, 1500, 0);
  }
  return out;
}

/** The same things again, gathered along the edges of a rectangle and heavier in two corners. */
function wreath(n: number, box: Rect, unit: number, seed = 3): Spot[] {
  const R = rand(seed);
  const per = 2 * (box.w + box.h);
  const out: Spot[] = [];
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0, nx = 0, ny = 0;
    for (let t = 0; t < 6; t++) {
      let s = R() * per;
      if (s < box.w) [x, y, nx, ny] = [box.x + s, box.y, 0, -1];
      else if ((s -= box.w) < box.h) [x, y, nx, ny] = [box.x + box.w, box.y + s, 1, 0];
      else if ((s -= box.h) < box.w) [x, y, nx, ny] = [box.x + s, box.y + box.h, 0, 1];
      else [x, y, nx, ny] = [box.x, box.y + s - box.w, -1, 0];
      const u = (x - box.x) / box.w, v = (y - box.y) / box.h;
      const heavy = Math.exp(-(((u - 0.04) ** 2) / 0.07 + ((v - 1) ** 2) / 0.16)) + 0.8 * Math.exp(-(((u - 1) ** 2) / 0.02 + ((v - 0.3) ** 2) / 0.1));
      if (R() < 0.13 + heavy) break;
    }
    const u = (x - box.x) / box.w, v = (y - box.y) / box.h;
    const heavy = Math.exp(-(((u - 0.04) ** 2) / 0.09 + ((v - 1) ** 2) / 0.2)) + 0.8 * Math.exp(-(((u - 1) ** 2) / 0.02 + ((v - 0.3) ** 2) / 0.12));
    const off = (R() + R() + R() - 0.72) * unit * (0.55 + heavy * 1.25);
    out.push({ x: x + nx * off + ny * (R() - 0.5) * unit, y: y + ny * off + nx * (R() - 0.5) * unit, r: i % 5 < 2 ? 0 : unit * (0.42 + R() * 0.45 + heavy * 0.4 * R()), a: R() * 6.283 });
  }
  return out;
}

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 aPos;   // x, y, half size, angle
layout(location=1) in vec3 aMore;  // frame, lift, fade
uniform vec2 uView;
out vec2 vUv; out vec2 vCell; flat out float vShade; out float vFade; flat out float vLift; out vec2 vQ;
const vec2 Q[6] = vec2[6](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(-1,1),vec2(1,-1),vec2(1,1));
void main(){
  int v = gl_VertexID;
  bool shade = v < 6;
  vec2 q = Q[v % 6];
  float c = cos(aPos.w), s = sin(aPos.w);
  vec2 p = mat2(c,s,-s,c) * q * aPos.z;
  float lift = aPos.z * (.13 + aMore.y);
  vec2 at = aPos.xy + p * (shade ? 1.03 : 1.) + (shade ? vec2(.55,1.) * lift : vec2(0.));
  vec2 clip = at / uView * 2. - 1.;
  gl_Position = vec4(clip.x, -clip.y, 0., 1.);
  float f = aMore.x;
  vCell = vec2(mod(f,4.), floor(f/4.)) * .25;
  vUv = (q * .5 + .5) * .25;
  vShade = shade ? 1. : 0.; vFade = aMore.z; vLift = aMore.y; vQ = q;
}`;
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uSheet; uniform vec3 uShadow;
in vec2 vUv; in vec2 vCell; flat in float vShade; in float vFade; flat in float vLift; in vec2 vQ;
out vec4 o;
void main(){
  if (vShade > .5) {
    float a = textureLod(uSheet, vCell + vUv, 3.4 + vLift * 3.).a;
    a = smoothstep(.02, .95, a) * mix(.62, .3, clamp(vLift, 0., 1.)) * vFade * (1. - smoothstep(.72, .99, length(vQ)));
    o = vec4(uShadow * a, a);
  } else {
    vec4 t = texture(uSheet, vCell + vUv, -.6);
    o = t * vFade;
  }
}`;

type Opts = { family: string; onReady?: () => void };

export class PieceField {
  private gl: WebGL2RenderingContext;
  private buf: WebGLBuffer;
  private view: WebGLUniformLocation; private shadow: WebGLUniformLocation;
  private data = new Float32Array(MAX * 7);
  private n = 0;
  // where each thing is, how fast it moves, where it belongs in the word, and in the frame
  private x = new Float32Array(MAX); private y = new Float32Array(MAX); private r = new Float32Array(MAX); private a = new Float32Array(MAX);
  private vx = new Float32Array(MAX); private vy = new Float32Array(MAX); private vr = new Float32Array(MAX); private va = new Float32Array(MAX);
  private tx = new Float32Array(MAX); private ty = new Float32Array(MAX); private tr = new Float32Array(MAX); private ta = new Float32Array(MAX);
  private wx = new Float32Array(MAX); private wy = new Float32Array(MAX); private wr = new Float32Array(MAX); private wa = new Float32Array(MAX);
  private ox = new Float32Array(MAX); private oy = new Float32Array(MAX); private ovx = new Float32Array(MAX); private ovy = new Float32Array(MAX);
  private wait = new Float32Array(MAX); private late = new Float32Array(MAX); private frame = new Uint8Array(MAX);
  private sheets = new Map<string, WebGLTexture>();
  private tex: WebGLTexture | null = null;
  private box: Rect = { x: 0, y: 0, w: 1, h: 1 }; private win: Rect = { x: 0, y: 0, w: 1, h: 1 };
  private W = 1; private H = 1; private dpr = 1;
  private raf = 0; private last = 0; private calm = 0;
  private px = -1e4; private py = -1e4; private push = 0;
  private p = 0;
  private text = ""; private sheet: Sheet | null = null; private job = 0;
  still = false;

  constructor(private canvas: HTMLCanvasElement, private opts: Opts) {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      return s;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) ?? "link");
    gl.useProgram(pr);
    this.view = gl.getUniformLocation(pr, "uView")!; this.shadow = gl.getUniformLocation(pr, "uShadow")!;
    this.buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    for (const [loc, size, off] of [[0, 4, 0], [1, 3, 16]] as const) {
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, off); gl.vertexAttribDivisor(loc, 1);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** `box` is where the word goes and `win` where the frame goes, both in canvas pixels. */
  measure(W: number, H: number, box: Rect, win: Rect) {
    this.W = W; this.H = H; this.box = box; this.win = win;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(W * this.dpr); this.canvas.height = Math.round(H * this.dpr);
    if (this.text && this.sheet && this.tex) { this.place(false); }
  }

  shade(rgb: [number, number, number]) { this.gl.uniform3f(this.shadow, ...rgb); this.wake(); }

  private async load(sheet: Sheet) {
    const had = this.sheets.get(sheet.src);
    if (had) return had;
    const img = new Image();
    img.src = sheet.src;
    await img.decode();
    const bmp = await createImageBitmap(img, { premultiplyAlpha: "premultiply" });
    const gl = this.gl, t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    bmp.close();
    this.sheets.set(sheet.src, t);
    return t;
  }

  /** Say something new, or the same thing in something else. */
  async say(text: string, sheet: Sheet) {
    const job = ++this.job;
    const tex = await this.load(sheet);
    if (job !== this.job) return;
    const first = !this.tex, swap = this.sheet !== sheet;
    this.text = text; this.sheet = sheet; this.tex = tex;
    this.place(true, first || swap, first);
    if (first) this.opts.onReady?.();
  }

  private place(moving: boolean, fresh = false, first = false) {
    const spots = pack(this.text, this.opts.family, this.box, this.sheet!);
    const n = spots.length, was = this.n, R = rand(11);
    const unit = Math.max(16, Math.min(46, Math.min(this.win.w, this.win.h) * 0.07));
    const ring = wreath(n, this.win, unit * (this.sheet!.long > 1 ? 1.25 : 1));
    // Things keep the ones above them above them, so the order of the layers stays. Each takes the nearest free place by going left to right.
    for (let i = 0; i < n; i++) {
      const s = spots[i], w = ring[i];
      this.tx[i] = s.x; this.ty[i] = s.y; this.tr[i] = s.r; this.ta[i] = s.a;
      this.wx[i] = w.x; this.wy[i] = w.y; this.wr[i] = w.r; this.wa[i] = s.a + (R() - 0.5) * 5;
      this.late[i] = 0.42 * (0.55 * ((s.x - this.box.x) / this.box.w) + 0.45 * R());
      if (fresh || i >= was) {
        this.frame[i] = Math.floor(R() * 16);
        if (first || i >= was || fresh) {
          const u = (s.x - this.box.x) / this.box.w;
          this.x[i] = s.x + (R() - 0.5) * this.W * 0.25;
          this.y[i] = -60 - R() * this.H * 0.5;
          this.a[i] = s.a + (R() - 0.5) * 5; this.r[i] = s.r;
          this.vx[i] = this.vy[i] = this.va[i] = this.vr[i] = 0;
          this.wait[i] = fresh ? u * 0.34 + R() * 0.22 + (i / n) * 0.16 : R() * 0.12;
        }
      } else this.wait[i] = 0;
      if (!moving || this.still) { this.x[i] = s.x; this.y[i] = s.y; this.r[i] = s.r; this.a[i] = s.a; this.vx[i] = this.vy[i] = 0; this.wait[i] = 0; }
    }
    this.n = n;
    this.wake();
  }

  pointer(x: number, y: number) { this.px = x; this.py = y; this.push = 1; this.wake(); }
  leave() { this.px = this.py = -1e4; this.wake(); }
  progress(p: number) { if (Math.abs(p - this.p) < 1e-5) return; this.p = p; this.wake(); }

  wake() { this.calm = 0; if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.tick); } }

  private tick = (now: number) => {
    const dt = Math.min(0.032, this.last ? (now - this.last) / 1000 : 0.016);
    this.last = now;
    const busy = this.step(dt);
    this.draw();
    this.calm = busy ? 0 : this.calm + 1;
    this.raf = this.calm > 4 ? 0 : requestAnimationFrame(this.tick);
  };

  private step(dt: number) {
    let busy = false;
    const reach = Math.max(70, Math.min(this.W, this.H) * 0.15), R2 = reach * reach;
    const K = 120, C = 15.5;
    for (let i = 0; i < this.n; i++) {
      if (this.wait[i] > 0) { this.wait[i] -= dt; busy = true; continue; }
      this.vx[i] += ((this.tx[i] - this.x[i]) * K - this.vx[i] * C) * dt; this.x[i] += this.vx[i] * dt;
      this.vy[i] += ((this.ty[i] - this.y[i]) * K - this.vy[i] * C) * dt; this.y[i] += this.vy[i] * dt;
      this.vr[i] += ((this.tr[i] - this.r[i]) * K - this.vr[i] * C) * dt; this.r[i] += this.vr[i] * dt;
      this.va[i] += ((this.ta[i] - this.a[i]) * 60 - this.va[i] * 11) * dt; this.a[i] += this.va[i] * dt;
      if (!this.still) {
        const dx = this.x[i] + this.ox[i] - this.px, dy = this.y[i] + this.oy[i] - this.py, d2 = dx * dx + dy * dy;
        if (d2 < R2 && this.p < 0.5) { const d = Math.sqrt(d2) || 1, f = (1 - d / reach) ** 2 * 5200; this.ovx[i] += (dx / d) * f * dt; this.ovy[i] += (dy / d) * f * dt; }
        this.ovx[i] += (-this.ox[i] * 70 - this.ovx[i] * 9) * dt; this.ox[i] += this.ovx[i] * dt;
        this.ovy[i] += (-this.oy[i] * 70 - this.ovy[i] * 9) * dt; this.oy[i] += this.ovy[i] * dt;
      }
      if (!busy && (Math.abs(this.vx[i]) + Math.abs(this.vy[i]) + Math.abs(this.ovx[i]) + Math.abs(this.ovy[i]) > 0.6)) busy = true;
    }
    return busy;
  }

  private draw() {
    const { gl, data, n } = this;
    let o = 0;
    for (let i = 0; i < n; i++) {
      const raw = Math.min(1, Math.max(0, (this.p - this.late[i]) / 0.58));
      const t = raw * raw * (3 - 2 * raw), up = Math.sin(raw * Math.PI);
      const side = i & 1 ? 1 : -1;
      const off = 1 - t;
      const speed = Math.min(1, Math.hypot(this.vx[i], this.vy[i]) / 900);
      data[o++] = this.x[i] + (this.wx[i] - this.x[i]) * t + this.ox[i] * off + side * up * this.W * 0.06;
      data[o++] = this.y[i] + (this.wy[i] - this.y[i]) * t + this.oy[i] * off - up * this.H * 0.07;
      data[o++] = (this.r[i] + (this.wr[i] - this.r[i]) * t) * 1.15 * (1 + up * 0.35);
      data[o++] = this.a[i] + (this.wa[i] - this.a[i]) * t + (this.ox[i] + this.oy[i]) * 0.006 * off;
      data[o++] = this.frame[i];
      data[o++] = up * 0.9 + speed * 0.7 + Math.min(0.5, (Math.abs(this.ox[i]) + Math.abs(this.oy[i])) * 0.008);
      data[o++] = this.wait[i] > 0 ? 0 : 1;
    }
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (!this.tex) return;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform2f(this.view, this.W, this.H);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 7);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 12, n);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.job++;
  }
}
