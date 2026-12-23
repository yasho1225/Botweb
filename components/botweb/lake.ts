/**
 * A real lake, photographed at sunrise, painted on a canvas as night. Scrolling flies over the water and into the screen.
 * Night is the same photograph graded down. A sheet hangs between two pines and shows websites, and their light falls on the
 * water, the mist and the people watching. The pointer and the ripples it makes let the photograph's own morning show through.
 * Every position in the scene is in "photo units": the photograph is 1500 wide and 1125 high.
 */
const VERT = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes, uFrom; uniform float uTime, uScale, uWake, uLight, uTurn, uDive;
uniform sampler2D uLake, uMask, uPeople, uSiteA, uSiteB;
uniform mat3 uCloth;             // from photo units to a place on the sheet
uniform vec4 uCrowd;             // where the people sit, in pixels: x, y, width, height
uniform vec3 uPoint;             // pointer x, y in pixels, strength
uniform vec4 uRipple[RIPPLES];   // x, distance, age in seconds, strength
out vec4 color;

const vec2 SIZE = vec2(1500., 1125.), MIDDLE = vec2(799., 512.);
const float WATER = 656., EYE = 612.;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }

/** The photograph, graded to night. It is weighted to blue, so the orange of the sun drops out of it. */
vec3 toNight(vec3 day) {
  float l = dot(day, vec3(.04, .30, .66)); l = l / (1. + l * 1.1);
  l = pow(l, 1.28);
  return l * vec3(.066, .165, .40) + vec3(.0006, .0016, .0042);
}

/** Slope of the water at a point, from every ripple still travelling. The third number is how much morning it carries. */
vec3 slope(vec2 at) {
  vec3 s = vec3(0.);
  for (int i = 0; i < RIPPLES; i++) {
    vec4 r = uRipple[i];
    if (r.w <= 0.) continue;
    vec2 d = at - r.xy; float l = length(d) + .0001, front = l - r.z * 2.3;
    float body = exp(-front * front * 1.5) * r.w * exp(-r.z * .55) * smoothstep(0., .4, r.z) / (1. + l * .14);
    s.xy += d / l * sin(front * 7.5) * body; s.z += body;
  }
  return s;
}

vec3 cloth(vec2 p) { vec3 q = uCloth * vec3(p, 1.); return vec3(q.xy / q.z, 1.); }
/** The next website pushes the last one up and off the sheet, the way a page scrolls. */
vec3 picture(vec2 at, float blur) {
  vec3 a = texture(uSiteA, vec2(at.x, at.y + uTurn), blur).rgb, b = texture(uSiteB, vec2(at.x, at.y + uTurn - 1.), blur).rgb;
  return lin(mix(a, b, step(1., at.y + uTurn)));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = px / uScale + uFrom;
  vec4 mask = texture(uMask, p / SIZE);
  float ragged = (noise(px / uRes.y * 6.) - .5) * 2. + (noise(px / uRes.y * 21.) - .5) * .5;

  // The colour of whatever is on the sheet is the colour of the light it throws.
  vec3 glow = mix(textureLod(uSiteA, vec2(.5), 9.).rgb, textureLod(uSiteB, vec2(.5), 9.).rgb, uTurn);
  glow = lin(glow); glow = mix(glow, vec3(dot(glow, vec3(.3, .5, .2))), .12) * uLight;

  // The water: how far out this pixel is, and how it is moving.
  float far = 1800. / max(p.y - EYE, 44.);
  vec2 on = vec2((p.x - MIDDLE.x) * far / 1350., far);
  vec3 wave = mask.r > .01 ? slope(on) : vec3(0.);
  vec2 drift = (vec2(noise(vec2(p.x * .02 + uTime * .5, p.y * .22 - uTime * .7)), noise(vec2(p.x * .016 - uTime * .4, p.y * .26 + uTime * .6))) - .5) * uWake * smoothstep(660., 900., p.y);
  vec2 push = (wave.xy * vec2(26., 34.) + drift * vec2(5., 4.)) * mask.r;
  vec3 day = lin(texture(uLake, clamp((p + push) / SIZE, .001, .999)).rgb), night = toNight(day);
  float shine = -wave.y * .9 + wave.x * .35;
  night += vec3(.10, .17, .32) * max(shine, 0.) * mask.r + glow * max(shine, 0.) * .5 * mask.r;
  night *= 1. + min(shine, 0.) * .7 * mask.r; day *= 1. + shine * .42 * mask.r;

  // The sheet, and the light around it.
  vec2 c = cloth(p).xy;
  vec2 outside = max(abs(c - .5) - .5, 0.) * vec2(1., .62);
  float away = length(outside);
  float air = exp(-away * 11.) * .24 + exp(-away * 3.) * .12;
  float lit = exp(-away * 3.);
  night += glow * (air * (.55 + ragged * .12) + min(day, vec3(.3)) * lit * 1.5) * (1. - mask.r * .7);

  // Its reflection breaks up more the closer it gets.
  if (mask.r > .01) {
    float down = p.y - WATER;
    float broken = 1.5 + down * .07;
    vec2 jitter = vec2(noise(vec2(p.x * .03, p.y * .55 + uTime * .8)) - .5 + (noise(vec2(p.x * .11 + 4., p.y * 1.3)) - .5) * .5, noise(vec2(p.x * .05 + 9., p.y * .4)) - .5) * broken * vec2(2.6, 2.2);
    vec2 m = vec2(p.x, 2. * WATER - p.y - 3.) + jitter + push * vec2(1., 1.6);
    vec2 r = cloth(m).xy;
    float soft = .012 + down * .00045;
    vec2 e = smoothstep(-soft, soft, r) * smoothstep(-soft, soft, 1. - r);
    float grain = clamp(dot(day, vec3(.33)) * 2.2, .35, 1.25);
    vec3 back = picture(clamp(r, 0., 1.), 1.6 + down * .016) * uLight;
    night = mix(night, back * grain * .8 + night * .35, e.x * e.y * mask.r * exp(-down * .0035) * uLight);
    vec2 wide = max(abs(r - .5) - .5, 0.);
    night += glow * mask.r * exp(-length(wide) * 5.) * .10 * grain;
  }

  float edge = min(min(c.x, 1. - c.x), min(c.y, 1. - c.y));
  float sheet = smoothstep(0., .006, edge + (noise(p * .09) - .5) * .004);
  // Branches of the two pines that hold it stay in front.
  sheet *= 1. - mask.g * smoothstep(.10, .0, min(c.x, 1. - c.x) + (noise(p * .3) - .5) * .05);
  float fold = 1. + .045 * sin(c.x * 11. + c.y * 1.6 + sin(c.y * 3.)) + .03 * sin(c.x * 27. - c.y * 2.4) + .03 * sin(c.y * 8. + c.x * 3.) + (noise(p * 1.7) - .5) * .05;
  vec2 mid = c - .5;
  // Up close the cloth turns into a plain, sharp page.
  float page = smoothstep(.55, 1., uDive);
  fold = mix(fold * (1.12 - dot(mid, mid) * .95), 1., page);
  vec3 shown = picture(clamp(c + vec2(sin(c.y * 7.) * .0016, sin(c.x * 9.) * .0026), 0., 1.), .35 * (1. - page)) * fold;
  vec3 bare = night * .75 + vec3(.006, .011, .022);

  // Morning, wherever a ripple is passing and around the pointer.
  float morning = clamp(wave.z * 1.5, 0., .55) * mask.r;
  float lens = length(px - uPoint.xy) / (uRes.y * .17) + ragged * .07;
  float spot = uPoint.z * (1. - smoothstep(.35, 1., lens));
  morning = max(morning, spot);
  morning = morning * morning * (3. - 2. * morning);

  vec3 scene = mix(night, day, morning);
  vec3 hung = mix(bare, shown * mix(1.55, 1.12, page) + .014 * (1. - page), uLight);
  hung = mix(hung, shown * .8 + day * .12, morning);
  scene = mix(scene, hung, sheet);

  // The people, a little out of focus because they are close.
  vec2 q = (px - uCrowd.xy) / uCrowd.zw;
  if (q.y > -.02 && q.x > 0. && q.x < 1.) {
    vec2 k = clamp(q, .001, .999);
    vec4 who = texture(uPeople, k, .4);
    vec2 toward = normalize(uScale * (MIDDLE - uFrom) - px + vec2(0., -uRes.y * .12));
    vec2 step1 = toward * 5. * uRes.y / 900. / uCrowd.zw;
    float rim = clamp(who.a - texture(uPeople, clamp(k + step1, .001, .999), 1.2).a, 0., 1.) * who.a;
    vec3 coat = lin(who.rgb / max(who.a, .05) * who.a);
    vec3 dark = dot(coat, vec3(.4)) * vec3(.10, .19, .42) + coat * glow * .5 + vec3(.0005, .001, .0024);
    dark += (glow * 1.5 + vec3(.012, .026, .06)) * rim * smoothstep(.95, .2, q.y);
    scene = mix(scene, mix(dark, coat * 1.08, spot), smoothstep(.04, .9, who.a));
  }

  // A lens, not a computer: darker corners, highlights that roll off, and grain.
  vec2 v = px / uRes - .5; scene *= 1. - dot(v, v) * mix(.75, .25, morning) * (1. - page);
  scene = scene / (1. + scene * .10);
  vec3 o = pow(max(scene, 0.), vec3(1. / 2.2));
  float dust = hash(floor(px * .8) + 3.) + hash(floor(px * .8) + 71.) - 1.;
  o += dust * mix(.020, .010, morning) * (1. - page);
  color = vec4(o, 1.);
}`;

const RIPPLES = 12, WIDE = 1500, HIGH = 1125, WATER = 656, EYE = 612, MIDDLE = 799;
/** The four corners of the sheet, clockwise from the top left. */
const CORNERS = [[606, 417], [992, 421], [986, 641], [611, 637]] as const, SHEET = [799, 529] as const;

export type Lake = {
  /** 0 is on the shore, 1 is right up against the screen, so the website fills the window. */
  dive(p: number): void;
  /** Which website is on the sheet. 0.5 is halfway through the change from the first to the second. */
  show(site: number): void;
  /** How bright the screen is, from 0 to 1. */
  light(level: number): void;
  splash(x: number, y: number, strength?: number): void;
  point(x: number, y: number): void;
  leave(): void;
  stop(): void;
};

/** The mapping that lays a flat picture onto four corners, turned around so the shader can ask "which part of the picture is here?" */
function clothFrom(corners: readonly (readonly [number, number])[]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners;
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  // Inverse, written by column for WebGL.
  return new Float32Array([e - f * h, f * g - d, d * h - e * g, c * h - b, a - c * g, b * g - a * h, b * f - c * e, c * d - a * f, a * e - b * d]);
}

export function lake(canvas: HTMLCanvasElement, images: { lake: string; mask: string; people: string; sites: string[] }, still: boolean, gap: () => [number, number], ready: () => void): Lake | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG.replaceAll("RIPPLES", String(RIPPLES))]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn("lake:", gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const slot = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0);
  const at = (n: string) => gl.getUniformLocation(program, n);
  const u = { res: at("uRes"), from: at("uFrom"), time: at("uTime"), scale: at("uScale"), wake: at("uWake"), light: at("uLight"), turn: at("uTurn"), dive: at("uDive"), crowd: at("uCrowd"), point: at("uPoint"), ripple: at("uRipple"), a: at("uSiteA"), b: at("uSiteB") };
  gl.uniformMatrix3fv(at("uCloth"), false, clothFrom(CORNERS));

  let stopped = false, loaded = false, seen = true, frame = 0, last = 0, clock = 0, awake = 0;
  let slow = 0, limit = 2, w = 0, h = 0, ratio = 1, scale = 1, fromX = 0, fromY = 0, crowd = [0, 0, 1, 1];
  let dive = 0, site = 0, level = still ? 1 : 0;
  /** Where the camera is now: pixels per photo unit, and the photo unit at the top left corner. */
  const view = { scale: 1, x: 0, y: 0 };
  const pointer = { x: 0, y: 0, on: 0, to: 0 }, sway = { x: 0, y: 0, tx: 0, ty: 0 };
  const ripples: { x: number; z: number; age: number; power: number }[] = [];
  const data = new Float32Array(RIPPLES * 4);

  const load = (unit: number, src: string, seeThrough = false) => new Promise<void>((done, fail) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (stopped) return;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      const kind = seeThrough ? gl.RGBA : gl.RGB;
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, seeThrough);
      gl.texImage2D(gl.TEXTURE_2D, 0, kind, kind, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      done();
    };
    img.onerror = () => fail(new Error(src));
    img.src = src;
  });
  gl.uniform1i(at("uLake"), 0); gl.uniform1i(at("uMask"), 1); gl.uniform1i(at("uPeople"), 2);

  const size = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    w = box.width; h = box.height;
    // Sharp enough for the picture, light enough for a phone.
    ratio = Math.min(window.devicePixelRatio || 1, limit, Math.sqrt(3_400_000 / (w * h)));
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const tall = h > w;
    const [above, below] = gap();
    // The scene is a little larger than the frame, so it can sway without showing an edge.
    if (tall) {
      scale = Math.max((w * 0.9) / 386, (h * 1.03) / HIGH);
      const shore = Math.min(WATER * scale - 8, above + (WATER - 405) * scale);
      fromX = MIDDLE - w / 2 / scale; fromY = WATER - shore / scale;
      const wide = Math.min(w * 1.6, h * 0.85);
      crowd = [w / 2 - wide * 0.5, below - wide * 0.135, wide, wide / 4];
    } else {
      scale = Math.max(w / 1190, h / 800);
      // The tall trees at the left edge stay out of frame, because the headline turns black in the morning.
      fromX = Math.min(WIDE - w / scale - 12, Math.max(186, MIDDLE - (w * 0.6) / scale)); fromY = WATER - Math.min(h * (h < 480 ? 0.84 : 0.75), Math.max(h * 0.665, above + (WATER - 380) * scale)) / scale;
      const wide = Math.min(w * 0.72, h * 1.2);
      crowd = [w - wide * 0.985, h - wide / 4 + h * 0.03, wide, wide / 4];
    }
    draw();
  };

  const draw = () => {
    if (!loaded || stopped) return;
    const now = Math.min(images.sites.length - 1, Math.max(0, site)), a = Math.min(images.sites.length - 1, Math.floor(now)), part = now - a;
    // A straight flight at the middle of the sheet. Equal steps of scroll bring it closer by equal factors, which is what flying forward looks like.
    const full = Math.max(w / 372, h / 206), near = Math.pow(full / scale, dive), s = scale * near, along = full > scale ? (s - scale) / (full - scale) : 0;
    const startX = (SHEET[0] - fromX) * scale, startY = (SHEET[1] - fromY) * scale;
    const eyeX = startX + (w / 2 - startX) * along, eyeY = startY + (h / 2 - startY) * along, still0 = 1 - dive;
    view.scale = s; view.x = SHEET[0] - eyeX / s; view.y = SHEET[1] - eyeY / s;
    // The people are close, so they pass by much sooner than the trees do.
    const pass = Math.pow(near, 1.9);
    gl.uniform1i(u.a, 3 + a); gl.uniform1i(u.b, 3 + Math.min(images.sites.length - 1, a + 1));
    gl.uniform1f(u.turn, part * part * (3 - 2 * part));
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform2f(u.from, view.x + sway.x * 5 * still0, view.y + sway.y * 3 * still0);
    gl.uniform1f(u.time, clock); gl.uniform1f(u.scale, s * ratio);
    gl.uniform1f(u.dive, dive); gl.uniform1f(u.wake, still ? 1 : 0.4 + 0.6 * awake);
    gl.uniform1f(u.light, level);
    gl.uniform4f(u.crowd, (eyeX + (crowd[0] - startX) * pass - sway.x * 16) * ratio, (eyeY + (crowd[1] - startY) * pass - sway.y * 7) * ratio, crowd[2] * pass * ratio, crowd[3] * pass * ratio);
    gl.uniform3f(u.point, pointer.x * ratio, pointer.y * ratio, pointer.on * Math.max(0, 1 - dive * 2.5));
    data.fill(0);
    ripples.forEach((r, i) => data.set([r.x, r.z, r.age, r.power], i * 4));
    gl.uniform4fv(u.ripple, data);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // The lake only moves while something is moving it, then it settles and the drawing stops.
  const tick = (now: number) => {
    frame = 0;
    const took = (now - last) / 1000 || 0.016, dt = Math.min(0.05, Math.max(0, took)); last = now;
    // A device that can't keep up gets a softer picture instead of a slow one.
    slow = took > 0.028 && took < 0.5 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24 && ratio > 0.8) { slow = 0; limit = Math.max(0.8, ratio * 0.75); size(); }
    const ease = (speed: number) => 1 - Math.exp(-dt * speed);
    awake = Math.max(0, awake - dt / 3.5);
    clock += dt * Math.min(1, awake * 2);
    for (const r of ripples) r.age += dt;
    while (ripples.length && ripples[0].age > 7) ripples.shift();
    sway.x += (sway.tx - sway.x) * ease(3.5); sway.y += (sway.ty - sway.y) * ease(3.5);
    pointer.on += (pointer.to - pointer.on) * ease(5);
    draw();
    if (awake > 0 || ripples.length || Math.abs(sway.tx - sway.x) + Math.abs(sway.ty - sway.y) > 0.004 || Math.abs(pointer.to - pointer.on) > 0.004) wake();
  };
  const wake = () => { if (!frame && !still && !stopped && seen && loaded) frame = requestAnimationFrame(tick); };
  const stir = () => { awake = 1; if (!frame) last = performance.now(); wake(); };
  const splash = (x: number, y: number, power: number) => {
    const py = y / view.scale + view.y, px = x / view.scale + view.x;
    if (py < WATER + 5) return;
    const z = 1800 / (py - EYE);
    if (ripples.length >= RIPPLES) ripples.shift();
    ripples.push({ x: ((px - MIDDLE) * z) / 1350, z, age: 0, power }); stir();
  };

  const watch = new ResizeObserver(size);
  const inView = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = performance.now(); wake(); } });
  const lost = (e: Event) => { e.preventDefault(); stopped = true; canvas.style.visibility = "hidden"; };
  canvas.addEventListener("webglcontextlost", lost);
  Promise.all([load(0, images.lake), load(1, images.mask), load(2, images.people, true), ...images.sites.map((s, i) => load(3 + i, s))]).then(() => {
    if (stopped) return;
    loaded = true; size(); watch.observe(canvas); inView.observe(canvas); ready(); stir();
  }, () => {});

  let trail = { x: -999, y: -999 };
  return {
    dive(p) { dive = p; stir(); },
    show(n) { site = n; stir(); },
    light(n) { level = n; stir(); },
    splash(x, y, strength = 1) { splash(x, y, strength); },
    point(x, y) {
      if (!w) return;
      pointer.x = x; pointer.y = y; pointer.to = 1; sway.tx = x / w - 0.5; sway.ty = y / h - 0.5; stir();
      if (Math.hypot(x - trail.x, (y - trail.y) * 2) > 90) { trail = { x, y }; splash(x, y, 0.4); }
    },
    leave() { pointer.to = 0; sway.tx = 0; sway.ty = 0; stir(); },
    stop() {
      stopped = true; cancelAnimationFrame(frame); watch.disconnect(); inView.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
    },
  };
}
