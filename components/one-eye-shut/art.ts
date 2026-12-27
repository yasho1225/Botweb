/** What gets painted. Drawn flat here, exactly as it looks from the spot; the yard bends it round the walls. */
export type Art = { kind: "sign" } | { kind: "sun" } | { kind: "word"; text: string; color: string };

export const PAINTS = [
  { name: "Red", hex: "#dc4226" },
  { name: "Blue", hex: "#2f3fc9" },
  { name: "Yellow", hex: "#f5b21d" },
  { name: "Black", hex: "#1b1a17" },
] as const;

const FACE = `"Gasoek One", "OES Display", Impact, sans-serif`;
export const displayFace = () => getComputedStyle(document.documentElement).getPropertyValue("--font-gasoek") || FACE;

type Line = { text: string; x: number; y: number; size: number };

/** Sets every line to the full width, then shrinks the block if it is too high. */
function fit(ctx: CanvasRenderingContext2D, lines: string[], w: number, h: number, justify: boolean): Line[] {
  const gap = h * 0.035, m = lines.map((t) => {
    ctx.font = `1000px ${displayFace()}`;
    const b = ctx.measureText(t);
    return { t, w: b.actualBoundingBoxLeft + b.actualBoundingBoxRight, l: b.actualBoundingBoxLeft, up: b.actualBoundingBoxAscent, down: b.actualBoundingBoxDescent };
  });
  const widest = Math.max(...m.map((b) => b.w), 1), size = m.map((b) => w / (justify ? Math.max(b.w, 1) : widest));
  const tall = m.reduce((s, b, i) => s + (b.up + b.down) * size[i], 0) + gap * (lines.length - 1), k = Math.min(1, h / tall);
  let y = (h - tall * k) / 2;
  return m.map((b, i) => {
    const s = size[i] * k, line = { text: b.t, x: (w - b.w * s) / 2 + b.l * s, y: y + b.up * s, size: 1000 * s };
    y += (b.up + b.down) * s + gap * k;
    return line;
  });
}

export function drawArt(art: Art, lens: { hu: number; hv: number }, tall: boolean) {
  const make = () => { const c = document.createElement("canvas"); c.width = 2048; c.height = Math.round((2048 * lens.hv) / lens.hu); return c; };
  const paint = make(), g = paint.getContext("2d")!, { width: w, height: h } = paint;
  if (art.kind === "sun") {
    const r = w / 2;
    g.translate(r, h / 2);
    // eighteen rays, a gap, and a disc
    g.fillStyle = "#ffe9b8";
    for (let i = 0; i < 18; i++) {
      g.rotate((Math.PI * 2) / 18);
      g.beginPath(); g.moveTo(-0.028 * r, -0.62 * r); g.lineTo(-0.085 * r, -0.985 * r); g.lineTo(0.085 * r, -0.985 * r); g.lineTo(0.028 * r, -0.62 * r); g.fill();
    }
    g.fillStyle = "#ffbf1f"; g.beginPath(); g.arc(0, 0, 0.53 * r, 0, Math.PI * 2); g.fill();
    return { paint, chalk: null };
  }
  const lines = art.kind === "sign" ? (tall ? ["ONE", "EYE", "SHUT"] : ["ONE EYE", "SHUT"]) : split(art.text, tall);
  const set = fit(g, lines, w * 0.99, h * 0.985, art.kind === "sign");
  g.fillStyle = art.kind === "sign" ? "#fff1d6" : art.color;
  for (const l of set) { g.font = `${l.size}px ${displayFace()}`; g.fillText(l.text, l.x + w * 0.005, l.y + h * 0.0075); }
  if (art.kind !== "sign") return { paint, chalk: null };
  // the chalk drawing that comes before the paint
  const chalk = make(), c = chalk.getContext("2d")!;
  c.strokeStyle = "#fff"; c.lineWidth = 7; c.lineJoin = "round";
  for (const l of set) {
    c.font = `${l.size}px ${displayFace()}`; c.strokeText(l.text, l.x + w * 0.005, l.y + h * 0.0075);
    c.globalAlpha = 0.45; c.beginPath(); c.moveTo(0, l.y + h * 0.0075); c.lineTo(w, l.y + h * 0.0075); c.stroke(); c.globalAlpha = 1;
  }
  return { paint, chalk };
}

function split(text: string, tall: boolean) {
  const t = text.trim().toUpperCase() || " ", words = t.split(/\s+/);
  if (words.length < 2 || (!tall && t.length < 9)) return [t];
  // two lines, as even as the words allow
  let best = [t], score = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" "), b = words.slice(i).join(" "), s = Math.max(a.length, b.length);
    if (s < score) { score = s; best = [a, b]; }
  }
  return best;
}
