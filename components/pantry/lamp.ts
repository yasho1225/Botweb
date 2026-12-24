/**
 * A paper bag, a plaster wall and one lamp. The pointer, a finger or the slider holds the lamp. The wall and floor are lit
 * live, and the bag is blended from Blender renders of the same bag under fifteen lamp positions. What stands in the light is a bag. What lands on the wall is a table full of people.
 *
 * Metres: the wall is z = 0, the floor is y = 0, and the camera looks straight on from (0, 1, 4.2). (u, v) is a point as seen on the wall.
 */
const VERT = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uShadow, uPlaster, uTiles, uBag, uPaint;
uniform vec2 uRes, uBagAt, uFold;       // uBagAt: the bag's foot line, in pixels from the top left. uFold: open, pose
uniform float uScale, uRatio, uPainted, uBias, uGrow, uOn, uTop;
uniform vec3 uLamp; uniform vec2 uCord;
out vec4 color;
const float D = 4.2, YC = 1., ZB = .62;
const vec3 WARM = vec3(1., .74, .40), SKY = vec3(.62, 1., .84);

float grit(vec2 q) { return texture(uPlaster, q).r; }
vec3 bump(vec2 q, float e, float k) { float h = grit(q); return vec3(h - grit(q + vec2(e, 0.)), h - grit(q + vec2(0., e)), 0.) * k + vec3(0., 0., 1.); }

/** How deep inside a shape a point is, in table metres. Three shapes share one picture: two moments at the table, and the bag. */
float shape(vec2 q, float which) {
  vec2 t = vec2((q.x + 2.7) / 6., clamp((2.2 - q.y) / 2.3, .004, .996));
  if (t.x < 0. || t.x > 1.) return -.16;
  return (texture(uShadow, vec2(t.x, (t.y + which) / 3.)).r - .5) * .32;
}
/** 1 where the lamp reaches, 0 in full shadow. */
float reach(vec3 at, float blur) {
  if (at.z > ZB) return 1.;
  vec3 from = vec3(uLamp.x * .5, .14 + uLamp.y * .16, uLamp.z);
  float t = (from.z - ZB) / (from.z - at.z), back = 1. - at.z / ZB;
  vec2 c = from.xy + (at.xy - from.xy) * t;
  float open = uFold.x, wide = mix(.30, 1., smoothstep(0., .86, back)), tall = uGrow * mix(1.12, .86, smoothstep(.1, 1., uLamp.y));
  wide = mix(.42, wide * uGrow, open);
  vec2 q = vec2((c.x - uBias * open * smoothstep(0., .9, back)) / (.2118 * wide) + .3, c.y / (.2118 * mix(1.1, tall, open)));
  // Thin legs lose themselves in the light on their way across the floor, so what joins the bag to the table is soft.
  float people = mix(shape(q, 0.), shape(q, 1.), uFold.y) - .10 * (1. - smoothstep(.25, .92, back));
  float bag = shape(vec2(c.x / .30 + .3, c.y / .30), 2.);
  float d = mix(bag, people, open);
  d = max(d, bag - smoothstep(.25, .75, back) * .5 * open);
  float far = length(from.xy - vec2(.2, .3)), pen = (.012 + .008 * back + .035 * max(0., far - .1) * back + .09 * back * (1. - back)) * blur;
  return 1. - .90 * smoothstep(-pen, pen, d) - .10 * smoothstep(-.15, .06, d);
}
vec4 tile(vec2 t, float n) {
  vec2 cell = vec2(mod(n, 4.), floor(n / 4.));
  return texture(uTiles, (cell + clamp(t, vec2(.004), vec2(.996))) / 4.);
}
float lit(vec2 t) {
  float x = clamp(uLamp.x, -1.14, 1.14), y = clamp(uLamp.y, .22, 1.);
  float gx = x < -.55 ? (x + 1.15) / .6 : x < 0. ? 1. + (x + .55) / .55 : x < .55 ? 2. + x / .55 : 3. + (x - .55) / .6;
  float gy = y < .55 ? (y - .22) / .33 : 1. + (y - .55) / .45;
  float i = min(floor(gx), 3.), j = min(floor(gy), 1.), a = gx - i, b = gy - j, n = j * 5. + i;
  vec4 s = vec4(tile(t, n).r, tile(t, n + 1.).r, tile(t, n + 5.).r, tile(t, n + 6.).r); s *= s;
  return mix(mix(s.x, s.y, a), mix(s.z, s.w, a), b) * 1.237;
}
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRatio;
  vec2 uv = vec2(px.x - uBagAt.x, uBagAt.y - px.y) / uScale;
  float power = uOn * 1.9;
  vec3 c;
  if (uv.y > 0.) {
    vec3 at = vec3(uv, 0.); vec2 q = uv / 1.25;
    vec3 n = normalize(bump(q, .0016, 2.6)); float h = grit(q), slow = grit(uv / 4.3 + .31);
    vec3 to = uLamp - at; float d2 = dot(to, to); to /= sqrt(d2);
    float e = power * max(dot(n, to), 0.) / d2 * pow(1.9 / d2, .2) * reach(at, 1.);
    // Bottle green in the dark, and yellow comes up in it where the lamp is strong.
    vec3 wall = mix(vec3(.032, .118, .062), vec3(.085, .215, .036), smoothstep(.05, 1.15, e)) * (.72 + .56 * slow) * (.80 + .40 * h);
    float sheen = pow(max(dot(n, normalize(to + normalize(vec3(-uv.x, YC - uv.y, D)))), 0.), 26.) * e * .05;
    vec2 sign = uPainted > 0. ? texture(uPaint, px * uRatio / uRes).rg * uPainted : vec2(0.);
    float paint = sign.r;
    // The wall is stained darker around the letters, so they stand out even next to the lamp.
    wall *= 1. - .62 * smoothstep(0., .5, sign.g);
    // The letters are old sign paint: thin on the high spots, a little brighter than the dark allows so they can always be read.
    float worn = paint * (1. - .30 * smoothstep(.50, .78, h * .55 + grit(uv / .23) * .55) - .5 * smoothstep(.668, .695, h * .62 + grit(uv / .53 + .4) * .38));
    vec3 albedo = mix(wall, vec3(.93, .83, .60) * (.88 + .2 * h), worn);
    c = albedo * (e * WARM + SKY * mix(.034, .12, worn) + worn * WARM * .20) + sheen * WARM;
    c *= mix(1., .55 + .45 * smoothstep(0., .09, uv.y), .8);   // the corner where wall meets floor
  } else {
    float z = D - YC * D / (YC - uv.y); vec3 at = vec3(uv.x * (D - z) / D, 0., z);
    vec2 q = at.xz / .95 + .17; vec3 b = bump(q, .002, 1.1); vec3 n = normalize(vec3(b.x, 1., b.y));
    float h = grit(q), slow = grit(at.xz / 3.7 + .6);
    vec3 to = uLamp - at; float d2 = dot(to, to); to /= sqrt(d2);
    float r = reach(at, 1.), e = power * max(dot(n, to), 0.) / (d2 + .02) * r;
    vec3 view = normalize(vec3(-at.x, YC, D - at.z));
    float shine = pow(max(dot(n, normalize(to + view)), 0.), 90.) * .55 * power / d2 * r;
    vec3 up = vec3(uv.x, -uv.y * 1.25, 0.), tw = uLamp - up; float w2 = dot(tw, tw);
    float mirror = power * uLamp.z / sqrt(w2) / w2 * reach(up, 6.) * exp(uv.y * 3.4);
    float foot = length(max(abs(mat2(.934, .358, -.358, .934) * (at.xz - vec2(0., ZB))) - vec2(.125, .062), 0.));
    c = vec3(.040, .062, .040) * (.6 + .8 * slow) * (.55 + .9 * h) * (min(e, 1.6) * WARM + SKY * .05) + shine * WARM * (.5 + h) * .5 + mirror * vec3(.018, .030, .008) * (.6 + .8 * h);
    c *= 1. - .82 * exp(-foot * 22.);
    c *= (.55 + .45 * smoothstep(0., .05, -uv.y)) * mix(1., .42, smoothstep(.20, .42, -uv.y));   // darker where the words stand
  }
  vec2 t = vec2((uv.x + .33) / .66, (.625 - uv.y) / .86);
  if (t.x > 0. && t.x < 1. && t.y > 0. && t.y < 1.) {
    vec4 bag = texture(uBag, t);
    if (bag.a > .003) {
      vec3 to = uLamp - vec3(0., .25, ZB); float sky = tile(t, 15.).r;
      vec3 b = pow(bag.rgb, vec3(2.2)) * (.86 + .28 * grit(vec2(uv.x * 3.1, uv.y * 1.1))) * (min(power * .98 / dot(to, to), 4.4) * lit(t) * WARM * 1.12 + SKY * .10 * sky * sky);
      c = mix(c, b, bag.a);
    }
  }
  // The lamp itself: a bare bulb on a cord, with the bloom a lens gives it.
  float k = D / (D - uLamp.z); vec2 l = vec2(uLamp.x * k, YC + (uLamp.y - YC) * k), o = uv - l;
  vec2 dir = normalize(vec2(uCord.x, 1.)); float along = dot(o, dir), side = dot(o, vec2(dir.y, -dir.x)), px1 = 1. / (uScale * uRatio);
  float cord = smoothstep(.0042 + px1, .0042 - px1, abs(side - uCord.y * along * along)) * step(.09, along) * smoothstep(uTop * 1.2, uTop * 2.4, px.y);
  c = mix(c, vec3(.004, .006, .004) + WARM * .05 * exp(-along * 3.) * smoothstep(-.005, .004, side), cord);
  float cap = smoothstep(px1, -px1, max(abs(side) - .0175 + .004 * smoothstep(.085, .10, along), abs(along - .072) - .030));
  c = mix(c, vec3(.010, .011, .009) + WARM * (.10 + .16 * smoothstep(.5, 1., sin(along * 900.))) * smoothstep(.10, .04, along), cap);
  float neck = mix(.036, .016, smoothstep(.008, .050, along)), glass = length(vec2(side, min(along, 0.))) - neck;
  glass = along > .046 ? 1. : glass;
  float r = length(o), in_ = smoothstep(px1 * 1.5, -px1 * 1.5, glass);
  vec2 wire = vec2(side, along - .004); float thread = exp(-pow(abs(length(wire * vec2(1., 1.5)) - .012) * 900., 2.) * .12) * step(wire.y, .006);
  c = mix(c, (vec3(1.25, .74, .30) * (.55 + .75 * smoothstep(.036, .0, r)) + vec3(3., 2.3, 1.3) * thread + vec3(1.6, 1.25, .75) * exp(-r * r * 3200.)) * uOn, in_);
  c += uOn * WARM * (.50 * exp(-r * 26.) + .085 * exp(-r * 6.5) + .016 * exp(-r * 1.9));
  // Under the words at the top and into the page below, the set falls away into the dark.
  float end = uRes.y / uRatio;
  c *= mix(.27, 1., smoothstep(uTop * .5, uTop * 2.2, px.y));
  vec2 off = (px - vec2(uBagAt.x + l.x * uScale * .4, uBagAt.y - .45 * uScale)) / vec2(2.5, 1.3) / uScale;
  c *= mix(.30, 1., exp(-dot(off, off) * 1.15));
  c = 1. - exp(-c * 1.95);
  c = pow(c, vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .55);
  c += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.yx + 71.) - 1.) * .022;
  c = mix(c, vec3(8., 37., 23.) / 255., smoothstep(end - min(150., end * .16), end - 2., px.y));
  color = vec4(c, 1.);
}`;

export type Lamp = { hold(x: number): void; paint(): void; stop(): void };
export const pictures = ["shadow", "plaster", "tiles", "bag"].map((n) => `/pantry/${n}.webp`);

/** Lights the set in `canvas`, which fills `stage`. `ready` runs once the first full picture is up. */
export function lamp(canvas: HTMLCanvasElement, stage: HTMLElement, still: boolean, ready: () => void, moved: (x: number) => void): Lamp | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("lamp:", gl.getShaderInfoLog(s)); gl.attachShader(program, s); }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const at = Object.fromEntries(["uShadow", "uPlaster", "uTiles", "uBag", "uPaint", "uRes", "uBagAt", "uFold", "uScale", "uRatio", "uPainted", "uBias", "uGrow", "uOn", "uTop", "uLamp", "uCord"].map((n) => [n, gl.getUniformLocation(program, n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const texture = (slot: number, source: TexImageSource, kind: "gray" | "color", tiled = false) => {
    gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    if (kind === "gray") gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, source); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    const wrap = tiled ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, tiled || kind === "color" ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (tiled || kind === "color") gl.generateMipmap(gl.TEXTURE_2D);
    if (tiled) { const more = gl.getExtension("EXT_texture_filter_anisotropic"); if (more) gl.texParameterf(gl.TEXTURE_2D, more.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
  };

  let w = 0, h = 0, ratio = 1, limit = 2, scale = 500, bagX = 0, foot = 0, frame = 0, last = 0, slow = 0, begun = 0, up = false, stopped = false, seen = true;
  /** Where the lamp rests, and how far it can go, for this window. */
  let rest = { x: 0.42, y: 0.5 };
  const now = { x: 0.42, y: 0.5, vx: 0, vy: 0 }, want = { x: 0.42, y: 0.5 };
  let open = 1, fold = -1, walked = 0, held = false;
  const depth = 1.32, k = 4.2 / (4.2 - depth);
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

  const draw = () => {
    if (!up || !w) return;
    const tall = w / h < 0.8;
    gl.uniform2f(at.uRes, canvas.width, canvas.height); gl.uniform1f(at.uRatio, canvas.height / h); gl.uniform2f(at.uBagAt, bagX, foot); gl.uniform1f(at.uScale, scale);
    gl.uniform2f(at.uFold, open, 0.5 - 0.5 * Math.cos(walked * 2.6)); gl.uniform1f(at.uBias, tall ? -0.27 : -0.38); gl.uniform1f(at.uGrow, tall ? 1.12 : 1.08);
    gl.uniform1f(at.uOn, 1); gl.uniform1f(at.uTop, 46);
    gl.uniform3f(at.uLamp, now.x, now.y, depth); gl.uniform2f(at.uCord, clamp(now.vx * 0.10, -0.35, 0.35), clamp(-now.vx * 0.05, -0.2, 0.2));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const ease = (t: number) => { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
  const tick = (time: number) => {
    frame = 0;
    const took = (time - last) / 1000 || 0.016, dt = clamp(took, 0.001, 0.034); last = time;
    slow = took > 0.028 && took < 0.5 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 14 && limit > 0.7) { slow = 0; limit *= 0.75; fit(); paint(); }
    let busy = false;
    if (begun) {
      // On arrival the lamp swings in on its cord and comes to rest, all in under five seconds.
      const t = (time - begun) / 1000;
      if (held || t > 4.4) begun = 0; else { const a = Math.exp(-0.95 * t) * ease(t / 0.7); want.x = rest.x - 0.95 * a * Math.sin(2.5 * t); want.y = rest.y + 0.10 * a * Math.sin(5 * t); }
      busy = true;
    }
    if (fold >= 0) { fold += dt; open = fold < 0.75 ? 1 - ease(fold / 0.75) : ease((fold - 0.95) / 1.9); busy = true; if (fold > 2.9) { fold = -1; open = 1; } }
    // A heavy lamp on a soft cord: it follows the hand, a little late.
    for (let i = 0; i < 2; i++) for (const [a, v] of [["x", "vx"], ["y", "vy"]] as const) { now[v] += ((want[a] - now[a]) * 74 - now[v] * 14) * dt * 0.5; now[a] += now[v] * dt * 0.5; }
    // People move while the lamp does, and finish what they were doing when it stops.
    const pace = Math.hypot(now.vx, now.vy), half = Math.PI / 2.6, home = Math.round(walked / half) * half;
    walked += Math.min(2.2, pace) * dt; if (pace < 0.25) walked += (home - walked) * (1 - Math.exp(-dt * 3.2));
    if (Math.abs(home - walked) > 0.02) busy = true;
    if (Math.abs(want.x - now.x) + Math.abs(want.y - now.y) > 0.0006 || Math.abs(now.vx) + Math.abs(now.vy) > 0.004) busy = true; else { now.vx = now.vy = 0; }
    draw();
    if (busy) wake();
  };
  const wake = () => { if (!frame && up && seen && !stopped && !document.hidden) { if (performance.now() - last > 100) last = performance.now() - 16; frame = requestAnimationFrame(tick); } };
  /** Moves the lamp. Without motion it is simply somewhere else. */
  const go = (x: number, y: number) => { want.x = x; want.y = y; if (still) { now.x = x; now.y = y; draw(); } else wake(); };

  const fit = () => {
    w = stage.clientWidth; h = stage.clientHeight;
    ratio = Math.min(devicePixelRatio || 1, limit, Math.sqrt(3_400_000 / (w * h)));
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); gl.viewport(0, 0, canvas.width, canvas.height);
    const mark = stage.querySelector<HTMLElement>("[data-bag]")!, a = stage.getBoundingClientRect(), b = mark.getBoundingClientRect();
    // The stylesheet decides where the bag stands: the marker's box is the bag, from its foot to the top of the leaves.
    scale = b.height / 0.86; bagX = b.left - a.left + b.width / 2; foot = b.bottom - a.top - 0.235 * scale;
    const edge = (w - bagX) / scale / k;
    rest = { x: clamp(edge - 0.10, 0.16, 0.335), y: w / h < 0.8 ? 0.66 : 0.52 };
  };
  /** Paints the headline on the wall, from the same words that are in the page. */
  let sign: WebGLTexture | null = null;
  const paint = () => {
    const lines = [...stage.querySelectorAll<HTMLElement>("[data-line]")]; if (!lines.length || !w) return;
    const c = document.createElement("canvas"); c.width = canvas.width; c.height = canvas.height;
    const x = c.getContext("2d")!, box = stage.getBoundingClientRect(), q = canvas.height / h; x.fillRect(0, 0, c.width, c.height); x.scale(q, q); x.fillStyle = "#f00"; x.globalCompositeOperation = "lighter";
    for (const l of lines) {
      const range = document.createRange(); range.selectNodeContents(l);
      const b = range.getBoundingClientRect(), s = getComputedStyle(l); x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; if ("letterSpacing" in x) x.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
      const m = x.measureText(l.textContent!), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
      const left = b.left - box.left, base = b.top - box.top + (b.height * a) / (a + d);
      x.fillText(l.textContent!, left, base);
      // Green holds a wide blur of the same word, thrown in from far outside the canvas.
      x.shadowColor = "#0f0"; x.shadowBlur = b.height * q * 0.42; x.shadowOffsetX = 9999 * q;
      for (let k = 0; k < 2; k++) x.fillText(l.textContent!, left - 9999, base);
      x.shadowColor = "transparent";
    }
    if (sign) gl.deleteTexture(sign);
    texture(4, c, "color"); sign = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.uniform1f(at.uPainted, 1);
  };
  const resize = () => { if (!up) return; const was = { ...rest }; fit(); paint(); if (!held) { want.x += rest.x - was.x; want.y += rest.y - was.y; now.x = want.x; now.y = want.y; } draw(); };

  const spot = (e: PointerEvent) => { const b = stage.getBoundingClientRect(); return [clamp((e.clientX - b.left - bagX) / scale / k, -1.15, 1.15), clamp(1 + ((foot - (e.clientY - b.top)) / scale - 1) / k, 0.12, Math.min(1.1, 1 + ((foot - 96) / scale - 1) / k))] as const; };
  const tell = (x: number) => { const [a, b] = span(); moved(clamp((x - a) / (b - a), 0, 1)); };
  /** The part of the wall the slider covers, left to right. */
  const span = () => [Math.max(-1.1, -bagX / scale / k + 0.08), Math.min(1.1, (w - bagX) / scale / k - 0.08)];
  const onMove = (e: PointerEvent) => { if (!seen || (e.pointerType === "touch" && (!e.isPrimary || !stage.contains(e.target as Node))) || (e.target as Element).closest?.("[data-lamp]")) return; held = true; const [x, y] = spot(e); go(x, y); tell(x); };
  const onDown = (e: PointerEvent) => { if ((e.target as Element).closest("a, button, input, label")) return; if (e.pointerType === "touch") onMove(e); if (!still && fold < 0) { fold = 0; wake(); } };
  const lost = (e: Event) => { e.preventDefault(); stopped = true; delete stage.dataset.lit; };
  const watch = new ResizeObserver(resize), sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { draw(); wake(); } });
  if (!still) window.addEventListener("pointermove", onMove, { passive: true }); stage.addEventListener("pointerdown", onDown);
  document.addEventListener("visibilitychange", wake); canvas.addEventListener("webglcontextlost", lost);

  const load = (src: string) => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
  Promise.all([...pictures.map(load), document.fonts.ready] as const).then(([shadow, plaster, tiles, bag]) => {
    if (stopped) return;
    texture(0, shadow as HTMLImageElement, "gray"); texture(1, plaster as HTMLImageElement, "gray", true); texture(2, tiles as HTMLImageElement, "gray"); texture(3, bag as HTMLImageElement, "color");
    ["uShadow", "uPlaster", "uTiles", "uBag", "uPaint"].forEach((n, i) => gl.uniform1i(at[n], i));
    up = true; fit(); now.x = want.x = rest.x; now.y = want.y = rest.y; paint(); draw(); watch.observe(stage); sight.observe(stage); tell(rest.x); ready();
    if (!still && scrollY < h * 0.4) { begun = performance.now() + 500; fold = -1; setTimeout(() => { if (!held && !stopped) { fold = 0; wake(); } }, 500); wake(); }
  }).catch(() => {});

  return {
    hold(x) { held = true; const [a, b] = span(); go(a + (b - a) * x, rest.y); },
    paint() { if (up) { paint(); draw(); } },
    stop() { stopped = true; cancelAnimationFrame(frame); watch.disconnect(); sight.disconnect(); delete stage.dataset.lit; window.removeEventListener("pointermove", onMove); stage.removeEventListener("pointerdown", onDown); document.removeEventListener("visibilitychange", wake); canvas.removeEventListener("webglcontextlost", lost); },
  };
}
