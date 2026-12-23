/**
 * Original sound sketches built from oscillators and noise. They are impressions of
 * each animal's rhythm and pitch contour, not recordings.
 */
export type CallName = "elephant" | "whale" | "bittern" | "owl" | "frog" | "elk";

/** Shared outline: [start, length, from Hz, to Hz, gain]. Drives both the audio and the drawings. */
export const contours: Record<CallName, [number, number, number, number, number][]> = {
  // Raised by about two octaves so small speakers and human ears can follow it.
  elephant: [[0, 1.5, 62, 74, 1], [1.3, 1.7, 74, 55, 0.9]],
  whale: [[0, 1.4, 190, 330, 0.8], [1.5, 0.8, 330, 240, 0.7], [2.5, 1.3, 150, 480, 0.75]],
  bittern: [[0, 0.12, 110, 90, 0.4], [0.3, 0.24, 210, 130, 1], [0.56, 0.3, 160, 105, 0.9], [1.5, 0.12, 110, 90, 0.4], [1.8, 0.24, 210, 130, 1], [2.06, 0.3, 160, 105, 0.9]],
  owl: [[0, 0.42, 205, 190, 0.9], [0.65, 0.4, 202, 186, 0.8], [1.28, 0.38, 198, 182, 0.7], [1.88, 0.36, 194, 178, 0.6], [2.46, 0.34, 190, 172, 0.5]],
  frog: [[0, 0.07, 1500, 1300, 1], [1.1, 0.07, 1520, 1300, 0.9], [1.24, 0.06, 1480, 1260, 0.8], [2.5, 0.07, 1500, 1300, 1]],
  elk: [[0, 0.7, 700, 1900, 0.5], [0.65, 1.5, 1900, 2300, 0.55], [2.1, 0.5, 2300, 900, 0.4]],
};

let ctx: AudioContext | null = null;
let stop: (() => void) | null = null;

export function playCall(name: CallName, onEnd: () => void) {
  stop?.();
  ctx ??= new AudioContext();
  void ctx.resume();
  const t0 = ctx.currentTime + 0.05;
  const out = ctx.createGain();
  out.gain.value = 0.42;
  const wet = ctx.createDelay(1);
  wet.delayTime.value = name === "whale" ? 0.42 : 0.23;
  const fb = ctx.createGain();
  fb.gain.value = name === "whale" ? 0.45 : 0.2;
  out.connect(ctx.destination);
  out.connect(wet); wet.connect(fb); fb.connect(wet); fb.connect(ctx.destination);

  const nodes: OscillatorNode[] = [];
  let end = 0;
  for (const [s, len, a, b, g] of contours[name]) {
    end = Math.max(end, s + len);
    const partials = name === "elephant" ? [1, 2, 3, 4] : name === "elk" ? [1, 0.11] : name === "bittern" ? [1, 2] : name === "frog" ? [1, 1.5] : [1, 2.01];
    partials.forEach((m, i) => {
      const o = ctx!.createOscillator();
      const e = ctx!.createGain();
      o.type = name === "elephant" || (name === "elk" && i) ? "sawtooth" : "sine";
      o.frequency.setValueAtTime(a * m, t0 + s);
      o.frequency.exponentialRampToValueAtTime(b * m, t0 + s + len);
      const peak = (g / (1 + i * 1.6)) * (name === "elk" && i ? 0.5 : 1) * 0.5;
      e.gain.setValueAtTime(0.0001, t0 + s);
      e.gain.exponentialRampToValueAtTime(peak, t0 + s + Math.min(0.12, len * 0.3));
      e.gain.exponentialRampToValueAtTime(0.0001, t0 + s + len);
      o.connect(e); e.connect(out);
      o.start(t0 + s); o.stop(t0 + s + len + 0.02);
      nodes.push(o);
    });
  }
  const timer = window.setTimeout(() => { stop = null; onEnd(); }, (end + 0.4) * 1000);
  stop = () => { window.clearTimeout(timer); nodes.forEach((n) => { try { n.stop(); } catch { /* already ended */ } }); out.disconnect(); fb.disconnect(); onEnd(); };
}
export const stopCall = () => { stop?.(); stop = null; };
