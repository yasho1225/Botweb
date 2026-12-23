/** The audience: one small light per person, which can gather into a picture on the big screen. */
const LONG = 28, SHORT = 18, COUNT = LONG * SHORT;
const COLORS = [[116, 192, 255], [255, 198, 41], [70, 130, 255], [255, 255, 255], [255, 170, 30]] as const;
const PICK = [0, 0, 0, 1, 1, 1, 1, 2, 2, 3, 4, 4];

type Light = { x: number; y: number; r: number; a: number; color: number; seat: number; delay: number; near: number };
type Wave = { at: number; x: number; y: number };

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Small repeatable generator, so the room looks the same on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

export function crowdLights(canvas: HTMLCanvasElement, screen: HTMLElement, pictures: HTMLImageElement[], still: boolean) {
  const ctx = canvas.getContext("2d")!;
  const rnd = seeded(20261);
  const lights: Light[] = [];
  // Everyone stands in a loose row, and has a numbered place in the picture that has nothing to do with where they stand.
  const seats = Array.from({ length: COUNT }, (_, i) => i);
  for (let i = COUNT - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [seats[i], seats[k]] = [seats[k], seats[i]]; }
  for (let i = 0; i < COUNT; i++) {
    const back = ((i * 0.618034) % 1), front = Math.pow(back, 1.5);
    lights.push({ x: ((i + rnd()) / COUNT) * 1.08 - 0.04, y: 0.47 + front * 0.3 + (rnd() - 0.5) * 0.07 + (rnd() < 0.05 ? rnd() * 0.16 : 0), r: 0.45 + front * 0.5 + rnd() * 0.25, a: 0.16 + rnd() * 0.44, color: PICK[Math.floor(rnd() * PICK.length)], seat: seats[i], delay: rnd() * 0.45, near: 0 });
  }
  // Each color is drawn once as a soft disc with a slightly brighter rim, the way a lens blurs a light.
  const sprites = COLORS.map(([r, g, b]) => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!, grad = x.createRadialGradient(64, 64, 0, 64, 64, 62);
    grad.addColorStop(0, `rgb(${r} ${g} ${b} / 0.62)`); grad.addColorStop(0.8, `rgb(${r} ${g} ${b} / 0.72)`); grad.addColorStop(0.92, `rgb(${r} ${g} ${b} / 0.95)`); grad.addColorStop(1, `rgb(${r} ${g} ${b} / 0)`);
    x.fillStyle = grad; x.fillRect(0, 0, 128, 128);
    return c;
  });

  let cols = LONG, rows = SHORT, w = 0, h = 0, scale = 1, form = 0, raf = 0, on = true;
  let box = { x: 0, y: 0, w: 0, h: 0 };
  let pixels: Uint8ClampedArray | null = null;
  let pointer: { x: number; y: number } | null = null;
  let waves: Wave[] = [];
  const opened = performance.now();

  let picture: HTMLImageElement | null = null;
  const readPicture = () => {
    if (!picture) return;
    const c = document.createElement("canvas");
    c.width = cols; c.height = rows;
    const x = c.getContext("2d", { willReadFrequently: true })!;
    x.drawImage(picture, 0, 0, cols, rows);
    pixels = x.getImageData(0, 0, cols, rows).data;
    ask();
  };

  function draw(now: number) {
    raf = 0;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (form >= 1) return;
    let busy = false;
    const size = Math.min(30, 5 + Math.sqrt(w * h) * 0.019), reach = Math.max(150, w * 0.13);
    const cw = box.w / cols, ch = box.h / rows;
    waves = waves.filter((v) => now - v.at < 2200);
    if (waves.length) busy = true;
    for (const l of lights) {
      const col = l.seat % cols, row = (l.seat - col) / cols;
      const hx = l.x * w, hy = l.y * h;
      let lift = 0, lit = 1;
      if (!still) {
        // The room lights up once, outward from the microphone.
        lit = clamp((now - opened - 150 - Math.hypot(hx - w * 0.75, hy - h * 0.4) * 0.75) / 260);
        if (lit < 1) busy = true;
        for (const v of waves) {
          const age = now - v.at, d = Math.hypot(hx - v.x, hy - v.y) - age * 0.9;
          lift += Math.exp(-(d * d) / 9000) * (1 - age / 2200);
        }
        const want = pointer ? Math.pow(clamp(1 - Math.hypot(hx - pointer.x, hy - pointer.y) / reach), 1.4) : 0;
        l.near += (want - l.near) * 0.16;
        if (Math.abs(want - l.near) > 0.01) busy = true;
        lift = Math.min(1.2, lift + l.near);
      }
      const t = ease(clamp((form - l.delay) / 0.55));
      const tx = box.x + (col + 0.5) * cw, ty = box.y + (row + 0.5) * ch;
      const x = hx + (tx - hx) * t, y = hy - lift * 12 * (1 - t) + (ty - hy) * t - Math.sin(t * Math.PI) * h * 0.06;
      const r = size * l.r * (1 + lift * 0.55) * (1 - t) + (cw / 2) * t;
      if (t < 1) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.min(1, l.a + lift * 0.4) * lit * (1 - t);
        ctx.drawImage(sprites[l.color], x - r, y - r, r * 2, r * 2);
      }
      if (t > 0 && pixels) {
        const i = l.seat * 4, half = r + (ch / 2 - cw / 2) * t;
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = t;
        ctx.fillStyle = `rgb(${pixels[i]} ${pixels[i + 1]} ${pixels[i + 2]})`;
        ctx.beginPath();
        ctx.roundRect(x - r - 0.4, y - half - 0.4, r * 2 + 0.8, half * 2 + 0.8, r * (1 - t));
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (busy && on) ask();
  }
  function ask() { raf ||= requestAnimationFrame(draw); }

  const size = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * scale; canvas.height = h * scale;
    box = { x: screen.offsetLeft, y: screen.offsetTop, w: screen.offsetWidth, h: screen.offsetHeight };
    // A tall screen on phones, a wide one everywhere else.
    [cols, rows] = box.h > box.w ? [SHORT, LONG] : [LONG, SHORT];
    const showing = pictures.find((p) => p.offsetWidth > 0) ?? null;
    if (showing !== picture) {
      picture?.removeEventListener("load", readPicture);
      picture = showing; pixels = null;
      if (picture?.complete && picture.naturalWidth) readPicture(); else picture?.addEventListener("load", readPicture, { once: true });
    }
    ask();
  };
  const watch = new ResizeObserver(size);
  watch.observe(canvas);
  const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) ask(); });
  seen.observe(canvas);

  return {
    /** 0 is a room full of people, 1 is the finished picture. */
    gather(p: number) { form = p; ask(); },
    point(x: number, y: number) { pointer = { x, y }; ask(); },
    leave() { pointer = null; ask(); },
    /** Sends a ripple through the room from one spot. */
    ripple(x: number, y: number) { if (still) return; waves.push({ at: performance.now(), x, y }); ask(); },
    stop() { cancelAnimationFrame(raf); watch.disconnect(); seen.disconnect(); picture?.removeEventListener("load", readPicture); },
  };
}
