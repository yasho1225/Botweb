/**
 * The lake: one still scene in two lights, night and morning, painted on a canvas.
 * A website hangs over the water. When it touches down, the ring that leaves it carries the morning outward.
 * The land is two renders of the same place. The water, the reflections and the website are drawn live.
 */
const VERT = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime, uShore, uFocal, uLand, uRing, uWake, uGlow;
uniform sampler2D uNight, uDay, uSite;
uniform vec4 uSiteAt;            // x, height of its bottom edge, distance, width
uniform float uTurn, uShape;     // turn in radians, height divided by width
uniform vec3 uPoint;             // pointer x, y in pixels, strength
uniform vec4 uRipple[RIPPLES];   // x, distance, age in seconds, strength
out vec4 color;

const float EYE = 1.7, SHORE = 41.;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }

/** Slope of the water at a point, from every ripple still travelling. The third number is how much morning it carries. */
vec3 slope(vec2 at, float far) {
  vec3 s = vec3(0.);
  for (int i = 0; i < RIPPLES; i++) {
    vec4 r = uRipple[i];
    if (r.w <= 0.) continue;
    vec2 d = at - r.xy; float l = length(d) + .0001, front = l - r.z * 2.1;
    float body = exp(-front * front * 1.9) * r.w * exp(-r.z * .62) * smoothstep(0., .35, r.z) / (1. + l * .16);
    s.xy += d / l * sin(front * 8.5) * body;
    s.z += body;
  }
  float w = uWake / (1. + far * .1);
  s.x += (noise(at * vec2(1.5, 3.4) + vec2(uTime * .3, uTime * .5)) - .5) * .11 * w;
  s.y += (noise(at * vec2(1.1, 4.2) + vec2(7. - uTime * .24, uTime * .42)) - .5) * .17 * w;
  return s;
}

/** Where a ray meets the hanging website: its picture coordinates, or something outside 0 to 1. */
vec3 meet(vec3 from, vec3 dir) {
  float c = cos(uTurn), s = sin(uTurn);
  vec3 middle = vec3(uSiteAt.x, 0., uSiteAt.z), n = vec3(s, 0., -c);
  float t = dot(middle - from, n) / dot(dir, n);
  vec3 hit = from + dir * t - middle;
  return vec3(dot(hit, vec3(c, 0., s)) / uSiteAt.w + .5, 1. - (hit.y - uSiteAt.y) / (uSiteAt.w * uShape), t);
}
float inside(vec2 u, float soft) { vec2 a = smoothstep(-soft, soft, u) * smoothstep(-soft, soft, 1. - u); return a.x * a.y; }

/** The land and sky. at.x is sideways and at.y is up, both measured from the shore under the middle of the picture. */
vec2 landAt(vec2 at) { return vec2(at.x / uLand + .5, clamp(1. - LIFT * 3. - at.y / uLand * 3., .002, .998)); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float bank = (noise(vec2(px.x / uFocal * 26., 3.)) - .5) * uFocal * .007 + (noise(vec2(px.x / uFocal * 190., 8.)) - .5) * uFocal * .0024;
  vec2 at = vec2(px.x - uRes.x * .5, uShore - px.y - bank);
  float horizon = uShore - EYE / SHORE * uFocal;
  vec3 dir = vec3(at.x / uFocal, (horizon - px.y) / uFocal, 1.);
  vec2 uv = landAt(at);
  bool water = at.y < 0.;
  vec3 night, day, ripple = vec3(0.), hit = vec3(0.); float reach, rim = 0.;
  float ragged = (noise(px / uRes.y * 9.) - .5) * 2.;

  if (water) {
    float z = min(EYE / max(-dir.y, .0001), SHORE);
    hit = vec3(dir.x * z, 0., z);
    ripple = slope(hit.xz, z);
    float tall = 1. + z * .02;
    vec2 off = ripple.xy * vec2(uFocal * .24, uFocal * .4) / tall;
    vec2 m = landAt(vec2(at.x + off.x, max(-at.y + off.y, 1.)));
    night = texture(uNight, m).rgb; day = texture(uDay, m).rgb;
    // Looking further down into the water, there is less sky and more lake.
    float deep = smoothstep(.02, .62, -dir.y);
    night = mix(night * .92, vec3(.012, .06, .2), .18 + deep * .5);
    day = mix(day * .97, vec3(.80, .47, .16), .06 + deep * .3);
    float facing = -ripple.y * 1.5 + ripple.x * .4;
    night += vec3(.35, .6, 1.) * max(facing, 0.) * .55 + min(facing, 0.) * .14;
    day += vec3(1., .82, .5) * max(facing, 0.) * .7 + min(facing, 0.) * vec3(.2, .3, .42);
    reach = length(hit.xz - uSiteAt.xz) + ragged * .12;
  } else {
    night = texture(uNight, uv).rgb; day = texture(uDay, uv).rgb;
    float x = dir.x * SHORE - uSiteAt.x, y = SHORE - uSiteAt.z;
    reach = sqrt(x * x + y * y) + at.y / uFocal * 62. + ragged * 1.6;
  }

  // Morning, wherever the ring has been, wherever a ripple is passing, and around the pointer.
  float soft = .05 + uRing * .032;
  float morning = 1. - smoothstep(uRing - soft, uRing + soft * .2, reach);
  float line = exp(-pow((reach - uRing) / (.1 + uRing * .022), 2.)) * smoothstep(.2, 1.5, uRing) * smoothstep(95., 60., uRing);
  morning = max(morning, clamp(ripple.z * 2.6, 0., .92));
  float lens = length(px - uPoint.xy) / (uRes.y * .15) + ragged * .1;
  morning = max(morning, uPoint.z * (1. - smoothstep(.55, 1., lens)));
  vec3 c = mix(night, day, morning);
  c += vec3(1., .78, .36) * line * (water ? .75 : .4);

  // The website, and its reflection.
  if (water && hit.z < uSiteAt.z + .02) {
    vec3 r = meet(hit, normalize(vec3(dir.x + ripple.x * .5, -dir.y + ripple.y * .55, 1.)));
    float on = inside(r.xy, .006 + (1. - r.y) * .012);
    vec3 page = texture(uSite, clamp(r.xy, 0., 1.), 1.2).rgb;
    c = mix(c, page * mix(vec3(.62, .74, .92), vec3(1.), morning), on * mix(.8, .62, smoothstep(.1, .5, -dir.y)) * uGlow);
  }
  vec3 s = meet(vec3(0., EYE, 0.), dir);
  vec2 out2 = max(abs(s.xy - .5) - .5, 0.) * vec2(1., uShape);
  float halo = exp(-length(out2) * 5.) * (1. - inside(s.xy, .001));
  if (!water || hit.z >= uSiteAt.z) c += mix(vec3(.10, .2, .34), vec3(.2, .13, .03), morning) * halo * uGlow;
  else c += mix(vec3(.08, .15, .24), vec3(.12, .08, .02), morning) * halo * uGlow * .7;
  if (!water || hit.z >= uSiteAt.z - .05 || s.y < 1.) {
    float on = inside(s.xy, fwidth(s.x) * .75);
    c = mix(c, texture(uSite, clamp(s.xy, 0., 1.)).rgb, on * uGlow);
  }
  color = vec4(c + (hash(px + .5) - .5) / 255., 1.);
}`;

/** The strip of bank under the horizon in the renders, as a share of their width. */
const LIFT = 0.0062;
const RIPPLES = 14, EYE = 1.7, SHORE = 41;

export type Lake = {
  /** 0 is a small circle of morning around the website, 1 is morning everywhere. */
  spread(p: number): void;
  /** 1 is hanging above the water, 0 is touching it. */
  hang(height: number): void;
  splash(x: number, y: number, strength?: number): void;
  touchDown(): void;
  point(x: number, y: number): void;
  leave(): void;
  stop(): void;
};

/** On tall screens the website hangs in the gap between the headline and the card, which `gap` measures. */
export function lake(canvas: HTMLCanvasElement, images: { night: string; day: string; site: string }, still: boolean, gap: () => [number, number], ready: () => void): Lake | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const fill = (s: string) => s.replaceAll("RIPPLES", String(RIPPLES)).replaceAll("LIFT", LIFT.toFixed(5));
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fill(FRAG)]] as const) {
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
  const u = { res: at("uRes"), time: at("uTime"), shore: at("uShore"), focal: at("uFocal"), land: at("uLand"), ring: at("uRing"), wake: at("uWake"), glow: at("uGlow"), site: at("uSiteAt"), turn: at("uTurn"), shape: at("uShape"), point: at("uPoint"), ripple: at("uRipple") };

  let stopped = false, loaded = false, seen = true, frame = 0, last = 0, clock = 0, awake = 0;
  let slow = 0, limit = 2, w = 0, h = 0, ratio = 1, shore = 0, focal = 1, land = 1;
  const site = { x: 0, z: 8, w: 3, shape: 1280 / 2048, hang: still ? 0 : 1 };
  let ring = still ? 40 : 0, first = still ? 40 : 0, spread = 0, turn = 0, turnTo = 0;
  const pointer = { x: 0, y: 0, on: 0, to: 0 };
  const ripples: { x: number; z: number; age: number; power: number }[] = [];
  const data = new Float32Array(RIPPLES * 4);

  const load = (unit: number, name: string, src: string) => new Promise<void>((done, fail) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (stopped) return;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const extra = gl.getExtension("EXT_texture_filter_anisotropic");
      if (extra) gl.texParameterf(gl.TEXTURE_2D, extra.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      gl.uniform1i(at(name), unit);
      done();
    };
    img.onerror = () => fail(new Error(src));
    img.src = src;
  });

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
    shore = tall ? Math.min(h * 0.5, above + Math.max(38, h * 0.055)) : h * 0.565;
    land = Math.max(w * 1.02, (shore * 3) / (1 - LIFT * 3) * 1.01);
    focal = land * 0.64;
    // Where the website stands on the screen decides how far out on the lake it is.
    const foot = tall ? below - h * 0.022 : h * (h < 480 ? 0.9 : 0.8);
    const wide = tall ? Math.min(w * 0.8, (foot - shore) / site.shape) : Math.min(w * 0.36, h * 0.62);
    const horizon = shore - (EYE / SHORE) * focal;
    site.z = (EYE * focal) / (foot - horizon);
    site.w = (wide / focal) * site.z;
    site.x = tall ? 0 : ((w * 0.7 - w / 2) / focal) * site.z;
    draw();
  };

  const draw = () => {
    if (!loaded || stopped) return;
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.time, clock); gl.uniform1f(u.shore, shore * ratio); gl.uniform1f(u.focal, focal * ratio); gl.uniform1f(u.land, land * ratio);
    gl.uniform1f(u.ring, ring); gl.uniform1f(u.wake, still ? 1 : 0.35 + 0.65 * awake); gl.uniform1f(u.glow, 1);
    gl.uniform4f(u.site, site.x, 0.03 + site.hang * 0.85, site.z, site.w);
    gl.uniform1f(u.turn, turn); gl.uniform1f(u.shape, site.shape);
    gl.uniform3f(u.point, pointer.x * ratio, pointer.y * ratio, pointer.on);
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
    const goal = first + (92 - first) * spread ** 1.35;
    ring += (goal - ring) * ease(spread > 0 ? 9 : 1.5);
    turn += (turnTo - turn) * ease(5);
    pointer.on += (pointer.to - pointer.on) * ease(5);
    draw();
    if (awake > 0 || ripples.length || Math.abs(goal - ring) > 0.01 || Math.abs(turnTo - turn) > 0.0005 || Math.abs(pointer.to - pointer.on) > 0.004) wake();
  };
  const wake = () => { if (!frame && !still && !stopped && seen && loaded) frame = requestAnimationFrame(tick); };
  const stir = () => { awake = 1; if (!frame) last = performance.now(); wake(); };
  const drop = (x: number, z: number, power: number) => { if (ripples.length >= RIPPLES) ripples.shift(); ripples.push({ x, z, age: 0, power }); stir(); };
  /** From a place on the screen to a place on the water. */
  const onWater = (x: number, y: number) => {
    const horizon = shore - (EYE / SHORE) * focal;
    if (y < shore + 6) return null;
    const z = (EYE * focal) / (y - horizon);
    return { x: ((x - w / 2) / focal) * z, z };
  };

  const watch = new ResizeObserver(size);
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = performance.now(); wake(); } });
  const lost = (e: Event) => { e.preventDefault(); stopped = true; canvas.style.visibility = "hidden"; };
  canvas.addEventListener("webglcontextlost", lost);
  Promise.all([load(0, "uNight", images.night), load(1, "uDay", images.day), load(2, "uSite", images.site)]).then(() => {
    if (stopped) return;
    loaded = true; size(); watch.observe(canvas); view.observe(canvas); ready(); stir();
  }, () => {});

  let trail = { x: -999, y: -999 };
  return {
    spread(p) { spread = p; stir(); },
    hang(height) { site.hang = height; stir(); },
    splash(x, y, strength = 1) { const p = onWater(x, y); if (p) drop(p.x, p.z, strength); },
    touchDown() { first = site.w * 1.2; drop(site.x, site.z, 1.6); },
    point(x, y) {
      if (!w) return;
      pointer.x = x; pointer.y = y; pointer.to = 1; turnTo = (x / w - 0.5) * 0.34; stir();
      if (Math.hypot(x - trail.x, (y - trail.y) * 2) > 90) { trail = { x, y }; const p = onWater(x, y); if (p) drop(p.x, p.z, 0.42); }
    },
    leave() { pointer.to = 0; turnTo = 0; stir(); },
    stop() {
      stopped = true; cancelAnimationFrame(frame); watch.disconnect(); view.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
    },
  };
}
