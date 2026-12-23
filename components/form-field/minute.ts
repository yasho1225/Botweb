/**
 * One building, one field and one sun, relit live.
 * The field, the grass and the concrete were modeled and baked as plain light: what the open sky gives, and what a low sun gives from three
 * sides. The shader mixes those for wherever the sun is now, and works out every shadow and every beam in the haze itself.
 * Units are meters: the eye is 5 m up at the origin, the building stands 150 m away, and the words stand beside it on the same field.
 */
const EYE = 5, FAR = 150, DEEP = 24, OUTER = 40, INNER = 15, RISE = 30;

export type Scene = {
  /** Size of the baked pictures, focal length and horizon row, all in picture pixels. */
  wide: number; high: number; focal: number; horizon: number;
  /** Where the middle of the building and the person stand. */
  ring: number; person: [number, number];
  sun: string; sky: string; mask: string;
};

const VERT = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes, uOff, uSize; uniform float uScale, uFocal, uHorizon, uRing, uDone, uWords, uFoot, uTop;
uniform vec2 uSun; uniform vec3 uPerson;
uniform sampler2D uLit, uSky, uMask, uText;
out vec4 color;
const float EYE = ${EYE}., FAR = ${FAR}., BACK = ${FAR + DEEP}., RO = ${OUTER}., RI = ${INNER}., RISE = ${RISE}.;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
vec3 toward(vec2 at) { return vec3((at.x - uSize.x * .5) / uFocal, (uHorizon - at.y) / uFocal, 1.); }
/** From a place on the plane of the building back to the screen, 0 to 1. */
vec2 seen(vec2 q) { vec2 at = vec2(q.x, EYE - q.y) * uFocal / FAR + vec2(uSize.x * .5, uHorizon); return (at - uOff) * uScale / uRes; }
float ringAt(vec2 q, float soft) { float r = length(q - vec2(uRing, RISE)); return smoothstep(RI - soft, RI + soft, r) * (1. - smoothstep(RO - soft, RO + soft, r)); }

/** How much of the sun something stands in front of, for a point anywhere in the air or on the ground. */
float hidden(vec3 at, vec3 sun) {
  float a = (FAR - at.z) / sun.z, b = (BACK - at.z) / sun.z;
  vec3 q = at + sun * a, k = at + sun * b;
  float soft = .25 + a * .012;
  float ring = max(ringAt(q.xy, soft), ringAt(k.xy, soft));
  vec2 uv = seen(q.xy); float lod = log2(max(1., soft * uFocal / FAR * uScale * uWords * 1.1));
  float word = q.y < 5.5 || uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1. ? 0. : textureLod(uText, uv, lod).r * smoothstep(5.5, 9., q.y) * smoothstep(8., 60., a);
  return max(ring, word);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), at = px / uScale + uOff, uv = at / uSize;
  vec3 view = toward(at), sun = toward(uSun);
  vec2 here = px / uRes;
  vec3 mask = texture(uMask, uv).rgb;
  float dith = hash(floor(px) + 11.);
  float away = length(at - uSun) / uFocal;
  float seenSun = 1. - hidden(vec3(0., EYE, 0.), sun);
  float low = 1. - smoothstep(.02, .42, sun.y);
  vec3 beam = mix(vec3(1., .50, .30), vec3(1., .30, .15), low) * 3.;

  // The sky: one color of dusk, hottest at the horizon and around the sun.
  float up = clamp(view.y * (uRing > 1. ? 1.25 : .5), 0., 1.);
  vec3 air = mix(vec3(.84, .105, .068), vec3(.155, .007, .011), pow(up, .62));
  float veil = fbm(vec2(view.x * 2.2 + 3., view.y * 11.)) ; float thin = fbm(vec2(view.x * 5. - 2., view.y * 34. + veil * 2.));
  float halo = exp(-away * 5.) * .55 + exp(-away * 16.) * .75;
  air *= .84 + veil * .34; air += beam * (smoothstep(.45, .8, thin) * exp(-away * 3.2) * .16);
  vec3 sky = air + beam * halo * .24;
  float disc = 1. - smoothstep(.0405, .0425, away);
  sky = mix(sky, vec3(3.4, 2.3, 1.5), disc);
  float ridge = .008 + .017 * fbm(vec2(view.x * 3.1 + 40., 1.)) + .004 * noise(vec2(view.x * 60., 3.));
  float hills = 1. - smoothstep(ridge - .0012, ridge + .0012, view.y);
  sky = mix(sky, mix(vec3(.52, .085, .045), sky, .42), hills);

  vec3 lit = texture(uLit, uv).rgb; lit *= lit; float open = texture(uSky, uv).r; open *= open;
  float side = clamp(atan(sun.x - uRing / FAR) / .593, -1., 1.);
  float day = side < 0. ? mix(lit.g, lit.r, -side) : mix(lit.g, lit.b, side);
  vec3 scene = sky; float reach = 400.;

  if (view.y < 0. && mask.r < .99) {
    // What we see is the tips of the grass, a little above the ground.
    float d = (EYE - .35) / -view.y; vec3 p = view * d + vec3(0., EYE, 0.); reach = d;
    float dark = d < FAR + 30. ? hidden(view * min(d, FAR - .5) + vec3(0., EYE, 0.), sun) : 0.;
    // The person's shadow.
    if (p.z < uPerson.y + 1.4) {
      float run = max(0., uPerson.y - p.z); vec3 q = p + sun * run / sun.z; vec2 k = vec2(q.x - uPerson.x, q.y); float blur = .03 + run * .012;
      float body = 1. - smoothstep(-blur, blur, abs(k.x) - mix(p.z > uPerson.y ? .2 : .34, .2, smoothstep(0., 1.5, k.y))); body *= 1. - smoothstep(1.62 - blur, 1.62 + blur, k.y);
      body = max(body, 1. - smoothstep(.14 - blur, .14 + blur, length((k - vec2(0., 1.84)) * vec2(1., .8))));
      dark = max(dark, body);
    }
    float graze = .55 + 1.1 * smoothstep(0., .3, sun.y);
    vec3 straw = mix(vec3(1., .29, .27), vec3(1., .47, .42), day);
    scene = open * vec3(.17, .011, .008) + straw * day * beam * 1.35 * graze * (1. - dark) * (1. + uDone * .55);
    float glint = exp(-abs(view.x - sun.x) * 3.) ; scene += straw * day * beam * glint * .8 * (1. - dark);
    if (mask.g > .01) {
      float shade = hidden(vec3(uPerson.x, 1.2, uPerson.y), sun);
      scene = mix(scene, open * vec3(.055, .006, .005) + beam * day * (.25 + 1.1 * (1. - shade)), mask.g);
    }
  }

  if (mask.r > .004) {
    vec2 q = view.xy * FAR + vec2(0., EYE), c = vec2(uRing, RISE); float r = length(q - c);
    vec3 wall = vec3(.30, .022, .014) * pow(open, 1.35);
    // Light off the field, and off the haze.
    vec3 stone = wall * (.62 + .5 * smoothstep(60., 0., q.y)) + wall * beam * uDone * .18 * smoothstep(34., 0., q.y);
    if (r > RI) stone += beam * halo * (exp(min(0., r - RO) * 1.1) + exp((RI - r) * 1.2)) * .3 * seenSun;
    else {
      vec2 o = vec2(0., EYE) - c; float A = dot(view.xy, view.xy), B = dot(o, view.xy), C = dot(o, o) - RI * RI;
      float z = (-B + sqrt(max(0., B * B - A * C))) / A; vec2 e = o + view.xy * z, n = -e / RI;
      vec2 k = e + sun.xy / sun.z * (BACK - z);
      float shine = max(0., dot(n, normalize(sun).xy)) * (1. - smoothstep(RI - 1.4, RI + .3, length(k)));
      float turn = atan(e.y, e.x) * 24. / 3.14159, cut = abs(fract(turn) - .5), seam = abs(fract((z - FAR) / 6.) - .5);
      float rough = (.62 + .5 * noise(vec2(turn * 9., z * .8)) + .3 * hash(floor(vec2(turn, (z - FAR) / 6.)))) * (1. - .5 * smoothstep(.46, .49, cut)) * (1. - .5 * smoothstep(.47, .49, seam));
      stone = wall * 1.25 + (vec3(.9, .20, .17) * shine * 4.2 + vec3(.62, .09, .07) * uDone * (.35 + .65 * smoothstep(FAR, BACK, z))) * beam * rough * .5;
    }
    float edge = mask.r; scene = mix(scene, stone, edge); reach = mix(reach, FAR, step(.5, edge));
  }

  // The words are as solid as the building: a face toward us, and sides that run back to the vanishing point.
  vec2 vanish = (vec2(uSize.x * .5, uHorizon) - uOff) * uScale;
  float face = textureLod(uText, here, 0.).r, body = 0., depth = 1.;
  if (face < .99) for (int i = 1; i <= 9; i++) {
    float s = float(i) / 9.; vec2 k = vanish + (px - vanish) * (1. + s * .012); float t = textureLod(uText, k / uRes, .5).r;
    if (t > body) { body = t; depth = s; }
  }
  if (max(face, body) > .004) {
    float grit = .82 + .36 * fbm(vec2(at.x * .045, at.y * .008)) + .10 * (noise(at * .35) - .5);
    vec3 front = vec3(.016, .002, .0015) * grit + beam * halo * .005;
    vec3 flank = vec3(.25, .020, .010) * (1.15 - depth * .35) + beam * halo * .22 * depth;
    scene = mix(scene, flank, body * (1. - face) * (1. - depth * .7)); scene = mix(scene, front, face); if (max(face, body) > .5) reach = FAR;
  }

  // Haze. Every step along the view asks whether the sun gets there, which is what makes the beams.
  float far = min(reach, FAR), ahead = pow(max(0., dot(normalize(view), normalize(sun))), 48.), wide = pow(max(0., dot(normalize(view), normalize(sun))), 3.);
  float glow = 0., thick = 0.;
  const int STEPS = 14;
  for (int i = 0; i < STEPS; i++) {
    float z = far * (float(i) + dith) / float(STEPS); vec3 p = view * z + vec3(0., EYE, 0.);
    if (p.y < 0.) break;
    float den = exp(-p.y / 26.) * .0042 * far / float(STEPS);
    glow += den * (1. - hidden(p, sun)) * exp(-thick * .6); thick += den;
  }
  vec3 mist = vec3(.50, .050, .036);
  float veiled = 1. - exp(-thick * (1. + .5 * low));
  float clear = 1. - .97 * face;
  scene = mix(scene, mist * (.55 + .5 * wide), veiled * .20 * clear);
  scene += beam * vec3(1., .54, .50) * glow * clear * (.02 + .09 * wide + .42 * ahead) * (1. + uDone * .5);
  if (view.y < 0. && mask.r < .5) { float d = smoothstep(90., 520., EYE / -view.y) * (1. - max(face, body)); vec3 p = view * EYE / -view.y; float rows = fbm(vec2(p.x * .012, p.z * .035)) * .7 + fbm(vec2(p.x * .09, p.z * .02)) * .3;
    vec3 far = vec3(.34, .020, .018) * (.35 + 1.3 * rows) + beam * vec3(1., .42, .42) * (.05 + .5 * exp(-abs(view.x - sun.x) * 4.)) * rows * .8; scene = mix(scene, far, d * .92); }

  // Glare, from however much of the sun the lens can see.
  scene += beam * seenSun * (exp(-away * 26.) * .42 + exp(-away * 9.) * .06) * (1. - .85 * face) * (1. + uDone * .5);
  scene += vec3(.9, .32, .2) * uDone * exp(-abs(at.y - uSun.y) / uFocal * 34.) * exp(-abs(at.x - uSun.x) / uFocal * 1.7) * .13 * (1. - face);

  // The near grass and the top of the sky fall into the dark, where the small words are.
  scene *= mix(1., .2, smoothstep(uFoot - .17, uFoot + .01, here.y)) * mix(1., .45, smoothstep(uFoot, .96, here.y)) * mix(.5, 1., smoothstep(.0, uRing > 1. ? .2 : .1, here.y));
  vec2 v = here - .5; scene *= 1. - dot(v, v) * .55;
  scene = max(vec3(0.), mix(vec3(dot(scene, vec3(.3, .55, .15))), scene, 1.08)) * 1.25; scene = scene * (.8 + scene * .35) / (1. + scene * .42);
  // However bright the sun gets, the light behind small words stops where they can still be read.
  float quiet = max(smoothstep(uFoot - .03, uFoot, here.y), 1. - smoothstep(uTop * (uRing > 1. ? .8 : .6), uTop * (uRing > 1. ? 3.2 : 1.6), here.y));
  float bright = dot(scene, vec3(.2126, .7152, .0722)); float held = min(1., .155 / (bright + .09)); scene = mix(scene, mix(scene, bright * vec3(3.2, .36, .30), .7 * (1. - held)) * held, quiet);
  vec3 o = pow(max(scene, 0.), vec3(1. / 2.2));
  float dust = hash(floor(px * .8) + 3.) + hash(floor(px * .8) + 71.) - 1.;
  color = vec4(o + dust * .022, 1.);
}`;

export type Minute = {
  /** Puts the sun somewhere on the screen, in pixels. It drifts there unless told to jump. */
  aim(x: number, y: number, jump?: boolean): void;
  /** Where the sun has to be, and the row of the horizon, in pixels. */
  goal(): { x: number; y: number; horizon: number };
  /** Draws the words again after they move. */
  words(): void;
  pause(on: boolean): void;
  stop(): void;
};

export function minute(canvas: HTMLCanvasElement, scene: Scene, title: HTMLElement, still: boolean, begin: () => [number, number], ready: () => void, moved: (done: number) => void): Minute | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn("minute:", gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const slot = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0);
  const at = (n: string) => gl.getUniformLocation(program, n);
  const u = { res: at("uRes"), off: at("uOff"), scale: at("uScale"), done: at("uDone"), sun: at("uSun"), words: at("uWords"), foot: at("uFoot"), top: at("uTop") };
  gl.uniform2f(at("uSize"), scene.wide, scene.high); gl.uniform1f(at("uFocal"), scene.focal); gl.uniform1f(at("uHorizon"), scene.horizon);
  gl.uniform1f(at("uRing"), scene.ring); gl.uniform3f(at("uPerson"), scene.person[0], scene.person[1], 0);
  ["uLit", "uSky", "uMask", "uText"].forEach((n, i) => gl.uniform1i(at(n), i));

  let stopped = false, paused = false, loaded = false, frame = 0, last = 0, slow = 0, limit = 1.75;
  let w = 0, h = 0, ratio = 1, scale = 1, offX = 0, offY = 0, foot = 0.8, done = 0, told = -1;
  // The sun lives in picture pixels, so it stays put in the scene when the window changes.
  let sun = [0, 0], want = [0, 0], placed = false;
  const hole = () => { const k = (scene.focal / FAR + scene.focal / (FAR + DEEP)) / 2; return [scene.wide / 2 + scene.ring * k, scene.horizon - (RISE + 1.6 - EYE) * k]; };

  const kind = (unit: number) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); };
  const soft = () => {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  const load = (unit: number, src: string) => new Promise<void>((good, bad) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => { if (stopped) return; kind(unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); soft(); good(); };
    img.onerror = () => bad(new Error(src));
    img.src = src;
  });

  const sheet = document.createElement("canvas"), ink = sheet.getContext("2d")!;
  kind(3);
  const page = gl.getParameter(gl.TEXTURE_BINDING_2D) as WebGLTexture;
  /** Paints the headline, exactly where the page has it, as the shape that stands in the field. */
  const words = () => {
    if (!w || stopped) return;
    const k = Math.min(ratio, 2048 / Math.max(w, h)), box = canvas.getBoundingClientRect(), style = getComputedStyle(title);
    sheet.width = Math.round(w * k); sheet.height = Math.round(h * k);
    ink.fillStyle = "#000"; ink.fillRect(0, 0, sheet.width, sheet.height);
    ink.fillStyle = "#fff"; ink.font = `${style.fontWeight} ${parseFloat(style.fontSize) * k}px ${style.fontFamily}`; ink.letterSpacing = `${(parseFloat(style.letterSpacing) || 0) * k}px`; ink.textBaseline = "alphabetic";
    for (const line of title.children) {
      const r = line.getBoundingClientRect(), m = ink.measureText(line.textContent!), tall = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
      ink.fillText(line.textContent!, (r.left - box.left) * k, (r.top - box.top + r.height / 2) * k - tall / 2 + m.fontBoundingBoxAscent);
    }
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, page);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, sheet); soft();
    gl.uniform1f(u.words, k / ratio);
  };

  const size = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    w = box.width; h = box.height;
    ratio = Math.min(window.devicePixelRatio || 1, limit, Math.sqrt(2_600_000 / (w * h)));
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    scale = Math.max(w / scene.wide, h / scene.high);
    // Wide windows keep the building on the right; short ones keep its top.
    const spareX = scene.wide - w / scale, spareY = scene.high - h / scale;
    offX = scene.ring ? spareX * 0.86 : spareX / 2; offY = spareY * (scene.ring ? 0.42 : 0.5);
    foot = (title.nextElementSibling!.getBoundingClientRect().top - box.top) / h;
    if (!placed) { const [x, y] = begin(); sun = want = [x / scale + offX, y / scale + offY]; placed = true; }
    words(); draw();
  };

  const draw = () => {
    if (!loaded || stopped || !w) return;
    const [hx, hy] = hole(), off = Math.hypot(sun[0] - hx, sun[1] - hy) / scene.focal, t = Math.min(1, Math.max(0, (0.062 - off) / 0.045));
    done = t * t * (3 - 2 * t);
    gl.uniform2f(u.res, canvas.width, canvas.height); gl.uniform2f(u.off, offX, offY); gl.uniform1f(u.scale, scale * ratio);
    gl.uniform1f(u.done, done); gl.uniform1f(u.foot, foot); gl.uniform1f(u.top, 64 / h); gl.uniform2f(u.sun, sun[0], sun[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (Math.abs(done - told) > 0.02 || (done !== told && (done === 0 || done === 1))) { told = done; moved(done); }
  };

  const tick = (now: number) => {
    frame = 0;
    const took = (now - last) / 1000 || 0.016, dt = Math.min(0.06, Math.max(0.001, took)); last = now;
    // A device that can't keep up gets a softer picture instead of a slow one.
    slow = took > 0.028 && took < 0.5 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 16 && ratio > 0.6) { slow = 0; limit = Math.max(0.6, ratio * 0.72); size(); }
    const k = 1 - Math.exp(-dt * 5);
    sun = [sun[0] + (want[0] - sun[0]) * k, sun[1] + (want[1] - sun[1]) * k];
    draw();
    if (Math.hypot(want[0] - sun[0], want[1] - sun[1]) > 0.4) wake();
  };
  const wake = () => { if (!frame && !stopped && !paused && loaded) frame = requestAnimationFrame(tick); };

  const watch = new ResizeObserver(size);
  const lost = (e: Event) => { e.preventDefault(); stopped = true; canvas.style.visibility = "hidden"; delete canvas.dataset.on; };
  canvas.addEventListener("webglcontextlost", lost);
  Promise.all([load(0, scene.sun), load(1, scene.sky), load(2, scene.mask), document.fonts.ready]).then(() => {
    if (stopped) return;
    loaded = true; size(); watch.observe(canvas); ready();
  }, () => {});

  return {
    aim(x, y, jump) {
      if (!w) return;
      const top = 0.15 * h, base = (scene.horizon - offY) * scale;
      let to = [x / scale + offX, Math.min(base - 0.035 * h, Math.max(top, y)) / scale + offY];
      // Close to the middle of the building, the sun finds its own way in.
      const [hx, hy] = hole(), near = Math.hypot(to[0] - hx, to[1] - hy) / scene.focal;
      if (near < 0.045) { const pull = 1 - near / 0.045; to = [to[0] + (hx - to[0]) * pull, to[1] + (hy - to[1]) * pull]; }
      want = to; placed = true;
      if (jump || still) { sun = to; draw(); } else { if (!frame) last = performance.now(); wake(); }
    },
    goal() { const [x, y] = hole(); return { x: (x - offX) * scale, y: (y - offY) * scale, horizon: (scene.horizon - offY) * scale }; },
    words() { words(); draw(); },
    pause(on) { paused = on; if (on) { cancelAnimationFrame(frame); frame = 0; } else { last = performance.now(); wake(); } },
    stop() { stopped = true; cancelAnimationFrame(frame); watch.disconnect(); canvas.removeEventListener("webglcontextlost", lost); },
  };
}
