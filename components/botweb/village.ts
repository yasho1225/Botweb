/**
 * One photograph of a village at night, twice: with its lights out and with its lights on.
 * The shader decides, house by house, which of the two you see.
 */
const vertex = `#version 300 es
in vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D dark, lit;
uniform vec4 view;      // window pixels to photograph: scale xy, offset zw
uniform vec2 crop;      // which part of the photograph's width the files hold: start, size
uniform vec2 hit;       // where the website lands
uniform vec3 pointer;   // where, and how strongly
uniform vec2 lamps[12]; // real street lamps that are on from the start
uniform float high, wave, lamp, wake, flash;
out vec4 color;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, high - gl_FragCoord.y);
  vec2 uv = px * view.xy + view.zw, shape = vec2(16. / 9., 1.);
  vec2 from = (uv - hit) * shape;
  float far = length(from), front = wave * 1.75 - far;
  // The landing sends a ring through the picture, and houses light up behind it, each in its own time.
  float ring = exp(-pow((front - .03) * 11., 2.)) * step(.0001, wave) * (1. - smoothstep(.55, 1., wave));
  uv -= normalize(from + 1e-5) / shape * ring * .009;
  float house = noise(uv * shape * 34.) * .68 + noise(uv * shape * 95.) * .32;
  float on = smoothstep(0., .2, front - house * .24) * step(.0001, wave);
  float near = pointer.z * exp(-dot((uv - pointer.xy) * shape, (uv - pointer.xy) * shape) * 34.);
  on = max(on, smoothstep(.0, .5, near - house * .35));
  float early = 0.;
  for (int i = 0; i < 12; i++) { vec2 d = (uv - lamps[i]) * shape; early += exp(-dot(d, d) * 1500.) * smoothstep(0., .3, wake * 1.3 - float(i) / 12.); }
  on = max(on, min(early, 1.) * .92);
  vec2 at = vec2((uv.x - crop.x) / crop.y, uv.y);
  vec3 off = texture(dark, at).rgb, gold = texture(lit, at).rgb, haze = textureLod(lit, at, 5.5).rgb;
  off *= 1. + lamp * 1.5 * exp(-far * far * 7.) * vec3(.95, 1.1, .8);
  vec3 c = mix(off, gold + haze * haze * .3, on);
  c += gold * ring * .8 + vec3(1., .8, .42) * (ring * .10 + flash * .8 * exp(-far * far * 75.));
  color = vec4(c, 1.);
}`;

/** Twelve lamps of the photograph, in the order they come on. */
const lamps = [0.473, 0.547, 0.694, 0.521, 0.841, 0.253, 0.323, 0.743, 0.575, 0.483, 0.236, 0.604, 0.92, 0.469, 0.557, 0.362, 0.39, 0.694, 0.794, 0.543, 0.697, 0.376, 0.357, 0.624];

/** The landing spot in the photograph: the little square by the harbor. */
export const square = [0.507, 0.62] as const;

export function village(canvas: HTMLCanvasElement, files: { dark: string; lit: string; crop: readonly [number, number]; aspect: number }, ready: () => void) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, "at");
  const place = gl.getAttribLocation(program, "at");
  gl.enableVertexAttribArray(place); gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(program, n);
  const at = { view: u("view"), pointer: u("pointer"), high: u("high"), wave: u("wave"), lamp: u("lamp"), wake: u("wake"), flash: u("flash") };
  gl.uniform2f(u("crop"), ...files.crop); gl.uniform2f(u("hit"), ...square); gl.uniform2fv(u("lamps"), lamps);

  /** Everything the scroll can change. */
  const scene = { zoom: 1, wave: 0, lamp: 0, wake: 0, flash: 0 };
  const hand = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, z: 0, tz: 0 };
  let w = 1, h = 1, scale = 1, raf = 0, loaded = 0, alive = true;
  /** Where the photograph sits in the window: like object-fit cover, leaning toward the square. */
  let base = { x: 0, y: 0, k: 1 };

  const lay = () => {
    const pw = files.crop[1] * (16 / 9); // the file's shape, one photograph high
    const k = Math.max(h, w / pw);
    const keep = (want: number, room: number) => Math.min(0, Math.max(room, want));
    base = { k, x: keep(w / 2 - (square[0] - files.crop[0]) * (16 / 9) * k, w - pw * k), y: keep(h * 0.6 - square[1] * k, h - k) };
  };
  /** A point of the photograph, in window pixels. */
  const spot = (px: number, py: number) => {
    const to = (a: number, b: number) => [base.x + (a - files.crop[0]) * (16 / 9) * base.k, base.y + b * base.k];
    const [x, y] = to(px, py), [cx, cy] = to(...square);
    return { x: cx + (x - cx) * scene.zoom, y: cy + (y - cy) * scene.zoom };
  };
  const view = () => {
    const a = spot(0, 0), b = spot(1, 1);
    return { sx: 1 / (b.x - a.x), sy: 1 / (b.y - a.y), ox: -a.x / (b.x - a.x), oy: -a.y / (b.y - a.y) };
  };

  const draw = () => {
    raf = 0;
    if (loaded < 2 || !alive) return;
    hand.x += (hand.tx - hand.x) * 0.2; hand.y += (hand.ty - hand.y) * 0.2; hand.z += (hand.tz - hand.z) * 0.12;
    const v = view();
    gl.uniform4f(at.view, v.sx / scale, v.sy / scale, v.ox, v.oy);
    gl.uniform3f(at.pointer, hand.x, hand.y, hand.z);
    gl.uniform1f(at.high, canvas.height); gl.uniform1f(at.wave, scene.wave); gl.uniform1f(at.lamp, scene.lamp); gl.uniform1f(at.wake, scene.wake); gl.uniform1f(at.flash, scene.flash);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (Math.abs(hand.tx - hand.x) + Math.abs(hand.ty - hand.y) > 0.0004 || Math.abs(hand.tz - hand.z) > 0.004) ask();
  };
  const ask = () => { raf ||= requestAnimationFrame(draw); };

  const pictures = [files.dark, files.lit].map((src, n) => {
    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      gl.activeTexture(gl.TEXTURE0 + n);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(u(n ? "lit" : "dark"), n);
      if (++loaded === 2) { draw(); ready(); }
    };
    img.src = src;
    return img;
  });

  const watch = new ResizeObserver(() => {
    w = canvas.clientWidth || 1; h = canvas.clientHeight || 1; scale = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    lay(); cancelAnimationFrame(raf); draw();
  });
  watch.observe(canvas);

  return {
    scene, ask, spot,
    /** The lights near the pointer come on. */
    point(x: number, y: number) { const v = view(); hand.tx = x * v.sx + v.ox; hand.ty = y * v.sy + v.oy; if (hand.z < 0.02) { hand.x = hand.tx; hand.y = hand.ty; } hand.tz = 1; ask(); },
    leave() { hand.tz = 0; ask(); },
    stop() { alive = false; cancelAnimationFrame(raf); watch.disconnect(); for (const p of pictures) p.onload = null; },
  };
}
