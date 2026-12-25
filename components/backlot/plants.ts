// Vegetables seen from straight above, drawn leaf by leaf. The same bed always grows the same way.
export type Crop = "lettuce" | "kale" | "tomatoes" | "carrots" | "beans" | "squash" | "herbs" | "marigolds" | "leeks" | "cabbage" | "beets";
type G = CanvasRenderingContext2D;
export const random = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
type R = () => number;
const hsl = (h: number, s: number, l: number) => `hsl(${h} ${s * 0.86}% ${l * 0.93}%)`;

function leaf(g: G, x: number, y: number, a: number, len: number, wide: number, h: number, s: number, l: number, vein = 14) {
  g.save(); g.translate(x, y); g.rotate(a);
  const f = g.createLinearGradient(0, 0, len, 0); f.addColorStop(0, hsl(h, s, l - 7)); f.addColorStop(1, hsl(h, s, l + 5));
  g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.25, -wide, len * 0.85, -wide * 0.9, len, 0); g.bezierCurveTo(len * 0.85, wide * 0.9, len * 0.25, wide, 0, 0); g.fill();
  g.fillStyle = "rgba(0,0,0,.13)"; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.25, wide, len * 0.85, wide * 0.9, len, 0); g.fill();
  if (vein) { g.strokeStyle = hsl(h - 6, s * 0.8, l + vein); g.lineWidth = Math.max(0.6, len * 0.03); g.beginPath(); g.moveTo(len * 0.06, 0); g.lineTo(len * 0.88, 0); g.stroke(); }
  g.restore();
}
const rose = (g: G, r: R, x: number, y: number, size: number, rings: [number, number, number, number, number, number][]) => {
  const spin = r() * 7;
  for (const [n, len, wide, h, s, l] of rings) for (let i = 0; i < n; i++) leaf(g, x, y, spin + len * 9 + (i / n) * Math.PI * 2 + (r() - 0.5) * 0.3, size * len * (0.9 + r() * 0.2), size * wide, h + (r() - 0.5) * 8, s, l + (r() - 0.5) * 6);
};
const shade = (g: G, x: number, y: number, r: number) => { const f = g.createRadialGradient(x + r * 0.12, y + r * 0.18, r * 0.2, x + r * 0.12, y + r * 0.18, r); f.addColorStop(0, "rgba(10,6,2,.6)"); f.addColorStop(1, "rgba(10,6,2,0)"); g.fillStyle = f; g.fillRect(x - r * 1.3, y - r * 1.3, r * 2.8, r * 2.8); };

const draw: Record<Crop, (g: G, r: R, x: number, y: number, s: number) => void> = {
  lettuce: (g, r, x, y, s) => rose(g, r, x, y, s, [[9, 1, 0.42, 92, 44, 36], [8, 0.74, 0.36, 88, 50, 46], [6, 0.46, 0.27, 82, 56, 58], [4, 0.24, 0.16, 76, 60, 70]]),
  cabbage: (g, r, x, y, s) => rose(g, r, x, y, s, [[8, 1, 0.52, 150, 20, 34], [7, 0.76, 0.46, 142, 22, 42], [5, 0.5, 0.36, 128, 26, 54], [3, 0.3, 0.24, 110, 30, 66]]),
  kale: (g, r, x, y, s) => rose(g, r, x, y, s, [[11, 1.05, 0.24, 162, 26, 20], [9, 0.78, 0.22, 156, 26, 27], [6, 0.48, 0.17, 146, 28, 36]]),
  beets: (g, r, x, y, s) => { for (let i = 0; i < 9; i++) { const a = r() * 7, l = s * (0.6 + r() * 0.45); g.strokeStyle = "#8c1d46"; g.lineWidth = s * 0.07; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6); g.stroke(); leaf(g, x + Math.cos(a) * l * 0.35, y + Math.sin(a) * l * 0.35, a, l * 0.7, s * 0.2, 112, 36, 28 + r() * 10); } g.fillStyle = "#6d1a3c"; g.beginPath(); g.arc(x, y, s * 0.17, 0, 7); g.fill(); },
  tomatoes: (g, r, x, y, s) => {
    for (let k = 0; k < 13; k++) { const a = r() * 7, d = s * Math.sqrt(r()) * 0.75, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, b = r() * 7; for (let i = -2; i <= 2; i++) leaf(g, px, py, b + i * 0.62, s * (0.52 - Math.abs(i) * 0.09), s * 0.13, 104, 38, 24 + r() * 14, 8); }
    for (let k = 0; k < 5; k++) { const a = r() * 7, d = s * (0.25 + r() * 0.55), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, q = s * (0.14 + r() * 0.05), f = g.createRadialGradient(px - q * 0.4, py - q * 0.4, 0, px, py, q); f.addColorStop(0, "#ff8a62"); f.addColorStop(0.5, "#e0371f"); f.addColorStop(1, "#96180f"); g.fillStyle = f; g.beginPath(); g.arc(px, py, q, 0, 7); g.fill(); for (let i = 0; i < 5; i++) leaf(g, px, py, i * 1.26 + a, q * 0.75, q * 0.16, 100, 40, 30, 0); }
  },
  beans: (g, r, x, y, s) => { for (let k = 0; k < 9; k++) { const a = r() * 7, d = s * Math.sqrt(r()) * 0.7, b = r() * 7; for (let i = 0; i < 3; i++) leaf(g, x + Math.cos(a) * d, y + Math.sin(a) * d, b + i * 2.1, s * 0.42, s * 0.2, 98, 46, 30 + r() * 14, 9); } },
  squash: (g, r, x, y, s) => { for (let k = 0; k < 12; k++) { const a = k * 2.4, d = s * (0.95 - k * 0.07), px = x + Math.cos(a) * d * 0.72, py = y + Math.sin(a) * d * 0.72, q = s * 0.4, l = 26 + k * 1.4; shade(g, px, py, q * 1.1); for (let i = 0; i < 6; i++) leaf(g, px - Math.cos(a) * q * 0.4, py - Math.sin(a) * q * 0.4, a - 1.5 + i * 0.6, q * (1.25 - Math.abs(i - 2.5) * 0.12), q * 0.38, 108, 34, l + r() * 6, 12); } for (let k = 0; k < 2; k++) { const a = r() * 7, px = x + Math.cos(a) * s * 0.5, py = y + Math.sin(a) * s * 0.5; for (let i = 0; i < 5; i++) leaf(g, px, py, i * 1.26, s * 0.24, s * 0.09, 42, 96, 56, 0); } },
  carrots: (g, r, x, y, s) => { for (let k = 0; k < 9; k++) { const a = r() * 7, l = s * (0.7 + r() * 0.5), ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; for (let i = 2; i < 9; i++) { const t = i / 9, px = x + (ex - x) * t, py = y + (ey - y) * t, q = s * 0.3 * (1.15 - t); leaf(g, px, py, a + 0.9, q, q * 0.16, 100, 48, 32 + t * 16, 0); leaf(g, px, py, a - 0.9, q, q * 0.16, 100, 48, 32 + t * 16, 0); } } g.fillStyle = "#e8782a"; g.beginPath(); g.arc(x, y, s * 0.13, 0, 7); g.fill(); },
  leeks: (g, r, x, y, s) => { for (let k = 0; k < 9; k++) leaf(g, x, y, (k % 2 ? 0 : Math.PI) + (r() - 0.5) * 1.5, s * (0.75 + r() * 0.55), s * 0.09, 150, 24, 34 + r() * 14, 12); g.fillStyle = "#dfe6c8"; g.beginPath(); g.arc(x, y, s * 0.13, 0, 7); g.fill(); },
  herbs: (g, r, x, y, s) => { const h = 90 + r() * 50; for (let k = 0; k < 60; k++) { const a = r() * 7, d = s * Math.sqrt(r()) * 0.85; leaf(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r() * 7, s * 0.36, s * 0.13, h, 34, 26 + r() * 22, 8); } },
  marigolds: (g, r, x, y, s) => { draw.herbs(g, r, x, y, s * 0.95); for (let k = 0; k < 4; k++) { const a = r() * 7, d = s * 0.5 * r(), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; for (const [n, q, l] of [[12, 0.34, 48], [9, 0.24, 54], [6, 0.13, 60]] as const) for (let i = 0; i < n; i++) leaf(g, px, py, (i / n) * 6.28 + q * 9, s * q, s * q * 0.26, 34, 98, l, 0); } },
};
/** How far apart each one is planted, in shares of the bed's short side. */
const apart: Record<Crop, number> = { lettuce: 0.36, cabbage: 0.46, kale: 0.46, beets: 0.3, tomatoes: 0.56, beans: 0.3, squash: 0.86, carrots: 0.24, leeks: 0.24, herbs: 0.4, marigolds: 0.36 };

/** A raised bed: timber, soil, and whatever is in it. */
export function bed(g: G, w: number, h: number, crops: Crop[], seed: number) {
  const r = random(seed), short = Math.min(w, h), m = short * 0.055, e = short * 0.06; // m: room for the shadow, e: timber
  g.fillStyle = "rgba(12,7,2,.5)"; g.filter = `blur(${m * 0.55}px)`; g.fillRect(m * 1.2, m * 1.5, w - m * 2, h - m * 2); g.filter = "none";
  const plank = (x: number, y: number, pw: number, ph: number, l: number) => {
    g.fillStyle = hsl(26, 30, l); g.fillRect(x, y, pw, ph); g.save(); g.beginPath(); g.rect(x, y, pw, ph); g.clip();
    const long = pw > ph; for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? "40,22,8" : "255,224,180"},${0.08 + r() * 0.12})`; g.lineWidth = 0.5 + r() * 1.2; const o = r(); g.beginPath(); if (long) { g.moveTo(x, y + ph * o); g.bezierCurveTo(x + pw * 0.3, y + ph * (o + 0.1), x + pw * 0.7, y + ph * (o - 0.1), x + pw, y + ph * o); } else { g.moveTo(x + pw * o, y); g.bezierCurveTo(x + pw * (o + 0.1), y + ph * 0.3, x + pw * (o - 0.1), y + ph * 0.7, x + pw * o, y + ph); } g.stroke(); }
    g.restore();
  };
  plank(m, m, w - m * 2, e, 47); plank(m, h - m - e, w - m * 2, e, 38); plank(m, m + e, e, h - m * 2 - e * 2, 42); plank(w - m - e, m + e, e, h - m * 2 - e * 2, 36);
  const ix = m + e, iy = m + e, iw = w - ix * 2, ih = h - iy * 2;
  g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.fillStyle = "#2e1e12"; g.fill(); g.clip();
  for (let i = 0; i < (iw * ih) / 26; i++) { const q = 0.6 + r() * short * 0.014; g.fillStyle = r() > 0.55 ? `rgba(98,66,40,${0.15 + r() * 0.4})` : `rgba(8,4,2,${0.2 + r() * 0.4})`; g.beginPath(); g.ellipse(ix + r() * iw, iy + r() * ih, q * 1.4, q, r() * 3, 0, 7); g.fill(); }
  const inner = g.createLinearGradient(0, iy, 0, iy + short * 0.16); inner.addColorStop(0, "rgba(0,0,0,.6)"); inner.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = inner; g.fillRect(ix, iy, iw, ih);
  g.restore();
  if (!crops.length) { // Free: raked rows, and a stake.
    g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip(); g.lineCap = "round";
    for (let y = iy + short * 0.12; y < iy + ih; y += short * 0.095) { g.strokeStyle = "rgba(0,0,0,.38)"; g.lineWidth = short * 0.026; g.beginPath(); g.moveTo(ix, y); g.bezierCurveTo(ix + iw * 0.3, y + r() * 4, ix + iw * 0.6, y - r() * 4, ix + iw, y); g.stroke(); g.strokeStyle = "rgba(142,100,64,.34)"; g.lineWidth = short * 0.014; g.stroke(); }
    g.restore(); return;
  }
  // Plants go in by halves when a bed holds more than one thing.
  const tall = h > w, part = (tall ? ih : iw) / crops.length;
  crops.forEach((c, k) => {
    const x0 = tall ? ix : ix + part * k, y0 = tall ? iy + part * k : iy, pw = tall ? iw : part, ph = tall ? part : ih;
    const gap = short * apart[c], nx = Math.max(1, Math.round(pw / gap)), ny = Math.max(1, Math.round(ph / gap));
    const at: [number, number][] = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) at.push([x0 + ((i + 0.5) / nx) * pw + (r() - 0.5) * gap * 0.16, y0 + ((j + 0.5) / ny) * ph + (r() - 0.5) * gap * 0.16]);
    const size = Math.min(pw / nx, ph / ny) * 0.6;
    at.forEach(([x, y]) => shade(g, x + size * 0.1, y + size * 0.16, size * 1.25));
    at.forEach(([x, y]) => draw[c](g, r, x, y, size * (0.88 + r() * 0.24)));
  });
}

/** Wood chips, tiling both ways. */
export function chips(g: G, size: number) {
  const r = random(7);
  g.fillStyle = "#4a3422"; g.fillRect(0, 0, size, size);
  for (let i = 0; i < size * 9; i++) {
    const x = r() * size, y = r() * size, a = r() * 3.2, l = 5 + r() * 15, w = 2 + r() * 4, k = i / (size * 9), c = hsl(24 + r() * 12, 22 + r() * 20, 17 + k * 22 + r() * 13);
    for (const dx of [0, size, -size]) for (const dy of [0, size, -size]) {
      if (x + dx < -20 || x + dx > size + 20 || y + dy < -20 || y + dy > size + 20) continue;
      g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.fillStyle = "rgba(14,8,3,.4)"; g.fillRect(-l / 2 + 1, -w / 2 + 1.6, l, w); g.fillStyle = c; g.beginPath(); g.moveTo(-l / 2, -w / 2); g.lineTo(l / 2 - w * 0.3, -w / 2); g.lineTo(l / 2, w * 0.3); g.lineTo(-l / 2 + w * 0.4, w / 2); g.fill(); g.restore();
    }
  }
}
