import { onNow, shows, type Show, type Voice } from "./shows";

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** The station. One of these for the whole site, so the music keeps going from page to page. */
class Radio {
  private ctx?: AudioContext;
  private out!: GainNode; private dry!: GainNode; private echo!: GainNode; private analyser!: AnalyserNode; private noise!: AudioBuffer;
  private bins = new Uint8Array(512); private timer = 0; private step = 0; private next = 0; private hits = new Float32Array(32);
  private heard = new Set<() => void>();
  playing = false;
  index = 4;
  /** A visitor's own show, when there is one. */
  own: Show | null = null;
  volume = 0.8;

  subscribe = (f: () => void) => { this.heard.add(f); return () => { this.heard.delete(f); }; };
  private tell() { this.snapshot = `${this.playing}|${this.index}|${this.own?.id ?? ""}|${this.volume}`; this.heard.forEach((f) => f()); }
  snapshot = "false|4||0.8";
  get show() { return this.own ?? shows[this.index]; }
  get beat() { return this.step; }

  private wake() {
    if (this.ctx) return this.ctx;
    const c = new AudioContext(), rate = c.sampleRate; this.ctx = c;
    this.noise = c.createBuffer(1, rate, rate); const n = this.noise.getChannelData(0); for (let i = 0; i < rate; i++) n[i] = Math.random() * 2 - 1;
    const hall = c.createBuffer(2, rate * 2.4, rate); for (let ch = 0; ch < 2; ch++) { const d = hall.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2.8; }
    this.out = c.createGain(); this.out.gain.value = this.volume; this.dry = c.createGain(); this.echo = c.createGain(); this.analyser = c.createAnalyser(); this.analyser.fftSize = 1024; this.analyser.smoothingTimeConstant = 0.72;
    const room = c.createConvolver(); room.buffer = hall; const delay = c.createDelay(1), back = c.createGain(), dark = c.createBiquadFilter(); delay.delayTime.value = 0.33; back.gain.value = 0.38; dark.type = "lowpass"; dark.frequency.value = 2200;
    const glue = c.createDynamicsCompressor(); glue.threshold.value = -16; glue.ratio.value = 4; glue.release.value = 0.16;
    this.echo.connect(room).connect(glue); this.echo.connect(delay).connect(dark).connect(back).connect(delay); dark.connect(glue); this.dry.connect(glue); glue.connect(this.analyser); glue.connect(this.out).connect(c.destination);
    return c;
  }

  toggle() { if (this.playing) this.stop(); else this.play(); }
  play() { const c = this.wake(); void c.resume(); if (!this.playing) { this.step = 0; this.next = c.currentTime + 0.06; this.timer = window.setInterval(() => this.ahead(), 25); this.playing = true; this.out.gain.setTargetAtTime(this.volume, c.currentTime, 0.02); } this.tell(); }
  stop() { clearInterval(this.timer); this.playing = false; this.out?.gain.setTargetAtTime(0, this.ctx!.currentTime, 0.08); this.tell(); }
  tune(i: number, start = true) { this.own = null; this.index = i; this.step = 0; if (start) this.play(); else this.tell(); }
  tuneToNow() { if (!this.playing && !this.own) { this.index = onNow(); this.tell(); } }
  playOwn(show: Show) { this.own = show; this.play(); }
  updateOwn(show: Show) { this.own = show; this.tell(); }
  setVolume(v: number) { this.volume = v; if (this.ctx && this.playing) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03); this.tell(); }

  private ahead() {
    const c = this.ctx!; if (this.next < c.currentTime - 0.3) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.12) {
      const s = this.show, sixteenth = 15 / s.bpm; this.sound(s, this.step % 64, this.next + (this.step % 2 ? sixteenth * s.swing : 0)); this.step++; this.next += sixteenth;
    }
  }

  private sound(s: Show, step: number, t: number) {
    const i = step % 32, chord = s.chords[Math.floor(step / 16) % s.chords.length], at = (p: string) => p[i] ?? ".";
    this.echo.gain.setTargetAtTime(s.wet, t, 0.05);
    if (at(s.kick) !== ".") this.drum("kick", t, 1); if (at(s.snare) !== ".") this.drum("snare", t, at(s.snare) === "x" ? 0.8 : 0.32); if (at(s.hat) !== ".") this.drum("hat", t, at(s.hat) === "x" ? 0.5 : i % 4 ? 0.16 : 0.26);
    const b = at(s.bass); if (b !== ".") this.note(s.root + chord[0] - (chord[0] > 7 ? 12 : 0) + ({ 1: 0, 3: 3, 5: 7, 8: 12 }[b as "1"] ?? 0) - (s.root > 44 ? 12 : 0), t, (15 / s.bpm) * (s.tone === "pad" ? 6 : 2.4), "bass", 0.5);
    if (at(s.keys) !== ".") {
      const len = s.tone === "pad" ? (15 / s.bpm) * 15 : s.tone === "organ" ? 0.16 : 0.3;
      if (s.tone === "pluck") { const n = chord[(i * 5 + (step >> 4)) % chord.length]; this.note(s.root + 12 + n, t, 0.7, "pluck", 0.3); if (i % 8 === 0) chord.slice(0, 3).forEach((k, j) => this.note(s.root + 12 + k, t + j * 0.014, 0.6, "pluck", 0.16)); }
      else chord.forEach((n, j) => this.note(s.root + (s.tone === "stab" && s.root < 41 ? 12 : 0) + (s.tone === "pad" ? 12 : 0) + n, t + (s.tone === "pad" ? j * 0.05 : 0), len, s.tone, (s.tone === "pad" ? 0.12 : 0.16) * (s.keys[i] === "x" ? 1 : 0.6)));
    }
  }

  private drum(v: Voice, t: number, level: number) {
    const c = this.ctx!, g = c.createGain(); g.connect(this.dry);
    if (v === "kick") { const o = c.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11); g.gain.setValueAtTime(level * 0.95, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.36); o.connect(g); o.start(t); o.stop(t + 0.4); return; }
    const n = c.createBufferSource(), f = c.createBiquadFilter(); n.buffer = this.noise; f.type = v === "hat" ? "highpass" : "bandpass"; f.frequency.value = v === "hat" ? 7800 : 1900; f.Q.value = v === "hat" ? 0.5 : 0.6;
    const d = v === "hat" ? 0.05 : 0.17; g.gain.setValueAtTime(level * (v === "hat" ? 0.5 : 0.8), t); g.gain.exponentialRampToValueAtTime(0.001, t + d); n.connect(f).connect(g); if (v === "snare") g.connect(this.echo); n.start(t, Math.random() * 0.6, d + 0.02);
  }

  private note(midi: number, t: number, len: number, tone: "bass" | Show["tone"], level: number) {
    const c = this.ctx!, g = c.createGain(), f = c.createBiquadFilter(), fr = hz(midi); f.type = "lowpass"; f.connect(g); g.connect(this.dry); if (tone !== "bass") g.connect(this.echo);
    const osc = (type: OscillatorType, ratio = 1, cents = 0, gain = 1) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = fr * ratio; o.detune.value = cents; a.gain.value = gain; o.connect(a).connect(f); o.start(t); o.stop(t + len + (tone === "pad" ? 1.6 : 0.4)); };
    const a = tone === "pad" ? 0.5 : 0.006; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(level, t + a); g.gain.setTargetAtTime(0.0001, t + (tone === "pad" ? len * 0.8 : tone === "pluck" ? 0.02 : len * 0.6), tone === "pad" ? 0.35 : tone === "pluck" ? 0.16 : 0.05);
    if (tone === "bass") { osc("triangle"); osc("sawtooth", 1, 4, 0.32); f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(220, t + 0.25); f.Q.value = 3; }
    else if (tone === "pad") { osc("sawtooth", 1, -7, 0.5); osc("sawtooth", 1, 7, 0.5); osc("sine", 0.5, 0, 0.5); f.frequency.setValueAtTime(400, t); f.frequency.linearRampToValueAtTime(1300, t + len * 0.6); }
    else if (tone === "pluck") { osc("triangle", 1, 0, 1); osc("sine", 2, 3, 0.35); osc("square", 1, -4, 0.08); f.frequency.setValueAtTime(4200, t); f.frequency.exponentialRampToValueAtTime(700, t + 0.3); }
    else if (tone === "organ") { osc("square", 1, 0, 0.5); osc("sine", 2, 0, 0.5); f.frequency.value = 1700; }
    else { osc("sawtooth", 1, -9, 0.6); osc("sawtooth", 1, 9, 0.6); f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.22); f.Q.value = 4; }
  }

  /** One of the giant letters was pressed: a note from the show's own scale, so it always fits. */
  press(i: number) {
    const c = this.wake(); void c.resume(); const s = this.show; if (!this.playing) this.out.gain.setTargetAtTime(this.volume, c.currentTime, 0.01);
    this.echo.gain.setTargetAtTime(Math.max(0.2, s.wet), c.currentTime, 0.02);
    let t = c.currentTime + 0.01; if (this.playing) { const six = 15 / s.bpm, left = this.next - t; t += ((left % six) + six) % six; }
    this.note(s.root + 24 + s.scale[i % 5] + 12 * Math.floor(i / 5), t, 0.4, s.tone === "pad" ? "pluck" : s.tone, 0.3); this.hits[i] = 1;
  }

  /** How loud each of n slices of the sound is right now, from 0 to 1. */
  levels(n: number, into: Float32Array) {
    if (this.ctx && this.playing) this.analyser.getByteFrequencyData(this.bins);
    for (let i = 0; i < n; i++) {
      let v = 0; if (this.ctx && this.playing) { const a = Math.floor(1.4 * 1.62 ** i), b = Math.max(a + 1, Math.floor(1.4 * 1.62 ** (i + 1))); let m = 0; for (let k = a; k < b && k < 512; k++) m = Math.max(m, this.bins[k]); v = Math.max(0, m / 255 - 0.3 + i * 0.022) / 0.7; }
      this.hits[i] *= 0.9; into[i] = Math.min(1, v * v * 1.15 + this.hits[i]);
    }
    return into;
  }
}
export const radio = new Radio();
