import { forms } from "./forms";

/**
 * A field of pins, seen from above at an angle. Buildings are heights in a grid: pins rise to make one and sink to unmake it.
 * Words press the pins down, so text always sits in a dark hollow. Pins are drawn flat, with one light and hard shadows.
 */
const N = 256, HALF = N / 2, TILT = 0.66, DEEP = -7;

const VERT = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 cell;
uniform sampler2D uHeight; uniform vec2 uScreen, uCenter, uTurn; uniform float uSize;
out vec3 vAt; flat out float vTop; flat out vec3 vFace; flat out vec2 vCell;
const float SINE = sin(${TILT}), COSE = cos(${TILT});
float tall(vec2 c) { return texelFetch(uHeight, ivec2(clamp(c, 0., ${N - 1}.)), 0).r; }
void main() {
  float h = tall(cell); int face = gl_VertexID / 6, k = gl_VertexID % 6;
  vec2 q = k == 0 ? vec2(0) : k == 1 || k == 3 ? vec2(1, 0) : k == 2 || k == 5 ? vec2(0, 1) : vec2(1);
  if (k == 5) q = vec2(0, 1);
  // Only two sides of a pin ever face the viewer. Which two depends on where the viewer stands.
  vec2 toward = vec2(uTurn.y >= 0. ? 1. : -1., uTurn.x >= 0. ? 1. : -1.);
  vec3 p; const float W = .465;
  if (face == 0) { p = vec3((q - .5) * 2. * W, h); vFace = vec3(0, 0, 1); }
  else {
    vec2 out2 = face == 1 ? vec2(toward.x, 0) : vec2(0, toward.y);
    float foot = min(tall(cell + out2), h) - 2.5;
    p = vec3(out2 * W + (face == 1 ? vec2(0, (q.x - .5) * 2. * W) : vec2((q.x - .5) * 2. * W, 0)), mix(h, foot, q.y));
    vFace = vec3(out2, 0);
  }
  vec3 at = vec3(cell + .5 - ${HALF}. + p.xy, p.z);
  vAt = at; vTop = h; vCell = cell;
  vec2 r = vec2(at.x * uTurn.x - at.y * uTurn.y, at.x * uTurn.y + at.y * uTurn.x);
  vec2 s = uCenter + vec2(r.x, r.y * SINE - at.z * COSE) * uSize;
  gl_Position = vec4(s.x / uScreen.x * 2. - 1., 1. - s.y / uScreen.y * 2., -(r.y * COSE + at.z * SINE) / 400., 1.);
}`;

const FRAG = `#version 300 es
precision highp float; precision highp sampler2D;
in vec3 vAt; flat in float vTop; flat in vec3 vFace; flat in vec2 vCell;
uniform sampler2D uHeight; uniform vec2 uLight;
out vec4 color;
const float RISE = .82;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
const vec3 INK = vec3(.095, .016, .010), HOLLOW = vec3(.205, .030, .016), RED = vec3(.845, .170, .075), PALE = vec3(1., .66, .52), SHADE = vec3(.40, .058, .026);
/** Walk from pin to pin toward the light. Anything taller on the way puts this point in the dark. */
float lit(vec3 p) {
  vec2 pos = p.xy + ${HALF}., c = floor(pos), way = sign(uLight), gap = 1. / max(abs(uLight), vec2(1e-4));
  vec2 next = ((c + step(0., way)) - pos) * way * gap;
  for (int i = 0; i < 40; i++) {
    float t; if (next.x < next.y) { t = next.x; next.x += gap.x; c.x += way.x; } else { t = next.y; next.y += gap.y; c.y += way.y; }
    float z = p.z + t * RISE;
    if (z > 27. || min(c.x, c.y) < 0. || max(c.x, c.y) > ${N - 1}.) return 1.;
    if (texelFetch(uHeight, ivec2(c), 0).r > z + .05) return 0.;
  }
  return 1.;
}
void main() {
  float grain = (hash(vCell) - .5) * .05, up = clamp(vTop / 23., 0., 1.), low = clamp(-vTop / 5., 0., 1.);
  vec3 top = mix(mix(RED, PALE, pow(up, 1.15) * .86), HOLLOW, smoothstep(.12, .9, low));
  vec3 c;
  if (vFace.z > .5) { c = top * (1. + grain); c = mix(mix(c * .36, SHADE * (1. - low * .72), .62), c, lit(vAt)); }
  else {
    float facing = dot(vFace.xy, uLight);
    float deep = clamp(-vAt.z / 6., 0., 1.);
    vec3 side = facing > 0. ? mix(vec3(.60, .092, .036), vec3(.80, .26, .15), up * .55) : vec3(.27, .036, .018);
    if (facing > 0. && lit(vAt + vec3(vFace.xy * .04, 0.)) < .5) side = vec3(.30, .042, .020);
    c = mix(side * (1. + grain), INK, deep);
  }
  color = vec4(c, 1.);
}`;

export type Field = {
  show(form: number): void;
  /** Turns the viewer around the building, in degrees from its own best side. */
  turn(degrees: number): void;
  /** Rectangles of text, in pixels, that the pins make room for. */
  press(boxes: DOMRect[]): void;
  touch(x: number, y: number, weight: number): void;
  pause(on: boolean): void;
  stop(): void;
};

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10));

/** The land around a building: a few low, flat terraces, so the field never looks like a floor. */
function land(x: number, z: number, reach: number) {
  const out = Math.hypot(x, z);
  const n = Math.sin(x * 0.071 + 1.7) * Math.cos(z * 0.083 - 0.6) + Math.sin((x + z) * 0.047) * 0.7 + Math.sin(x * 0.19 - z * 0.13) * 0.18;
  return Math.max(0, Math.floor((n * 1.6 + 0.3) * Math.min(1, Math.max(0, (out - reach * 1.25) / 22)) * 2) / 2);
}

export function field(canvas: HTMLCanvasElement, start: number, still: boolean, ready: () => void): Field | null {
  const gl = canvas.getContext("webgl2", { antialias: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn("field:", gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.095, 0.016, 0.01, 1);
  const at = (n: string) => gl.getUniformLocation(program, n);
  const u = { screen: at("uScreen"), center: at("uCenter"), turn: at("uTurn"), size: at("uSize"), light: at("uLight") };
  const cells = gl.createBuffer(), slot = gl.getAttribLocation(program, "cell");
  gl.bindBuffer(gl.ARRAY_BUFFER, cells);
  gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(slot, 1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32F, N, N);

  const all = () => new Float32Array(N * N);
  const old = all(), goal = all(), base = all(), hollow = all(), hollowGoal = all(), wave = all(), speed = all(), tall = all(), late = all(), roof = all().fill(40), roofGoal = all().fill(40);
  const visible = new Float32Array(N * N * 2), live = new Int32Array(N * N);
  let count = 0, w = 0, h = 0, ratio = 1, limit = 2, slow = 0, size = 10, cx = 0, cy = 0, sizeGoal = 10, cyGoal = 0;
  let form = start, morph = still ? 1 : 0, breeze = 0, clock = 0, angle = forms[start].from, angleGoal = angle, extra = 0;
  let fresh = true, boxes: DOMRect[] = [], frame = 0, last = 0, stopped = false, paused = false, restless = 0;
  let finger: { x: number; z: number; weight: number } | null = null;

  const now = (i: number) => old[i] + (goal[i] - old[i]) * smooth(morph * 1.55 - late[i]);
  const plan = () => {
    const f = forms[form];
    for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i++) {
      const x = k + 0.5 - HALF, z = j + 0.5 - HALF, own = f.height(x, z);
      goal[i] = own || land(x, z, f.reach);
      // The change spreads from the middle, a little ragged, so pins don't all move as one.
      late[i] = Math.min(0.55, Math.hypot(x, z) / 90 + ((k * 7 + j * 13) % 5) * 0.012);
    }
  };

  const spin = () => { const r = (angle * Math.PI) / 180; return [Math.cos(r), Math.sin(r)] as const; };
  /** Which pins are on screen, and which of them lie under words. */
  const survey = () => {
    if (!w) return;
    const [c, s] = spin(), sine = Math.sin(TILT), cosine = Math.cos(TILT), sink = -DEEP * cosine * size;
    count = 0;
    for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i++) {
      const x = k + 0.5 - HALF, z = j + 0.5 - HALF, px = cx + (x * c - z * s) * size, py = cy + (x * s + z * c) * sine * size;
      if (px > -size && px < w + size && py > -sink - size && py < h + 27 * cosine * size) { visible[count * 2] = k; visible[count * 2 + 1] = j; live[count++] = i; }
      let under = 0, over = 40;
      // The near wall of a hollow hides part of its floor, so a hollow reaches a little further toward the viewer.
      // Pins in front of it may still build, but only up to the last line, so nothing ever stands over the words.
      for (const b of boxes) if (px > b.left - size && px < b.right + size) {
        if (py + sink > b.top - size && py < b.bottom + size) { under = DEEP; break; }
        if (py >= b.bottom + size) over = Math.min(over, (py - b.bottom - size * 0.6) / (cosine * size));
      }
      hollowGoal[i] = under; roofGoal[i] = over;
    }
    gl.bufferData(gl.ARRAY_BUFFER, visible.subarray(0, count * 2), gl.DYNAMIC_DRAW);
  };

  const draw = () => {
    if (stopped || !w) return;
    const [c, s] = spin();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RED, gl.FLOAT, tall);
    gl.uniform2f(u.screen, w, h); gl.uniform2f(u.center, cx, cy); gl.uniform2f(u.turn, c, s); gl.uniform1f(u.size, size);
    // The light stays to the viewer's left, whichever way they have walked.
    const lx = -0.94, lz = -0.34;
    gl.uniform2f(u.light, lx * c + lz * s, -lx * s + lz * c);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, count);
  };

  const settle = (dt: number) => {
    const windy = forms[form].wind && breeze > 0.002, ease = still ? 1 : 1 - Math.exp(-dt * 7);
    let most = 0;
    if (finger) {
      const r = 6, fx = Math.round(finger.x), fz = Math.round(finger.z);
      for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) {
        const k = fx + x, j = fz + z, d = Math.hypot(x, z);
        if (d > r || k < 1 || j < 1 || k > N - 2 || j > N - 2) continue;
        speed[j * N + k] -= finger.weight * (1 - d / r) * dt * 60;
      }
      finger = null;
    }
    // A slow wave: each pin is pulled toward its neighbors and loses a little every time.
    const steps = still ? 0 : 2, loss = Math.exp(-dt * 1.15);
    for (let n = 0; n < steps; n++) {
      for (let c = 0; c < count; c++) { const i = live[c]; if (i > N && i < N * N - N - 1) speed[i] = (speed[i] + (wave[i - 1] + wave[i + 1] + wave[i - N] + wave[i + N] - wave[i] * 4) * 0.14 - wave[i] * 0.004) * loss; }
      for (let c = 0; c < count; c++) wave[live[c]] += speed[live[c]] * 0.5;
    }
    // Only the pins on screen are worked out, so a phone does far less than the whole grid.
    for (let c = 0; c < count; c++) {
      const i = live[c], k = i % N, j = (i - k) / N;
      base[i] = now(i);
      hollow[i] += (hollowGoal[i] - hollow[i]) * ease; roof[i] += (roofGoal[i] - roof[i]) * ease;
      const room = 1 - hollow[i] / DEEP, ripple = wave[i];
      let y = base[i];
      if (windy && y > 5) y += Math.sin(k * 0.21 - clock * 2.4 + Math.floor(j / 6) * 1.1) * breeze * 2.2 * Math.min(1, (y - 5) / 6);
      if (y > roof[i]) y = Math.max(0, roof[i]);
      tall[i] = y * room + hollow[i] + (ripple > 6 ? 6 : ripple < -6 ? -6 : ripple) * (0.25 + 0.75 * room);
      const v = Math.abs(speed[i]) + Math.abs(hollowGoal[i] - hollow[i]) * 0.1;
      if (v > most) most = v;
    }
    restless = most;
  };

  const moving = () => Math.abs(angleGoal - angle) > 0.02 || Math.abs(sizeGoal - size) > 0.004 || Math.abs(cyGoal - cy) > 0.2;
  const tick = (now: number) => {
    frame = 0;
    const took = (now - last) / 1000 || 0.016, dt = Math.min(0.09, Math.max(0.001, took)); last = now;
    slow = took > 0.028 && took < 0.5 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 20 && ratio > 0.75) { slow = 0; limit = Math.max(0.75, ratio * 0.75); fit(); }
    clock += dt; morph = Math.min(1, morph + dt / 1.7); breeze = Math.max(0, breeze - dt / 4.4);
    const to = angleGoal - angle;
    if (moving()) { const k = 1 - Math.exp(-dt * 4.2); angle += to * k; size += (sizeGoal - size) * k; cy += (cyGoal - cy) * k; survey(); }
    settle(dt); draw();
    if (morph < 1 || breeze > 0.002 && forms[form].wind || restless > 0.0016 || moving()) wake();
  };
  const wake = () => { if (!frame && !still && !stopped && !paused) frame = requestAnimationFrame(tick); };
  const stir = () => {
    if (!still) { if (!frame) last = performance.now(); wake(); return; }
    // With no motion, one picture covers everything that changed at once.
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; if (!stopped) { settle(1); draw(); } });
  };

  /** Wide screens keep the building beside the words. Tall ones put it in the biggest gap between them. */
  const aim = () => {
    if (h <= w) { sizeGoal = Math.max(7.5, Math.min(w / 104, h / 68)); cx = w * 0.665; cyGoal = h * 0.57; return; }
    let from = 0, best = boxes.length ? [0, 0] : [h * 0.08, h * 0.6];
    for (const b of [...boxes].sort((p, q) => p.top - q.top)) { if (b.top - from > best[1] - best[0]) best = [from, b.top]; from = Math.max(from, b.bottom); }
    const gap = best[1] - best[0], wide = forms[form].wide;
    sizeGoal = Math.min(w / wide, Math.max(w / wide / 1.25, gap / 56)); cx = w * 0.5; cyGoal = (best[0] + best[1]) / 2 + sizeGoal * 4;
  };

  const fit = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    w = box.width; h = box.height; ratio = Math.min(window.devicePixelRatio || 1, limit, Math.sqrt(3_200_000 / (w * h)));
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    aim(); size = sizeGoal; cy = cyGoal;
    survey(); if (still) stir(); else draw();
  };

  const watch = new ResizeObserver(fit);
  const lost = (e: Event) => { e.preventDefault(); stopped = true; canvas.dataset.lost = ""; };
  canvas.addEventListener("webglcontextlost", lost);
  plan();
  for (let i = 0; i < N * N; i++) old[i] = still ? goal[i] : 0;
  breeze = forms[form].wind && !still ? 1 : 0;
  watch.observe(canvas); fit(); if (!still) { settle(0.001); draw(); } ready(); stir();

  return {
    show(n) {
      if (n === form) return;
      for (let i = 0; i < N * N; i++) old[i] = now(i);
      form = n; aim(); plan(); morph = still ? 1 : 0; clock = 0; breeze = forms[n].wind && !still ? 1.35 : 0;
      extra = 0; angleGoal = forms[n].from + Math.round((angle - forms[n].from) / 360) * 360; if (still) { angle = angleGoal; survey(); }
      stir();
    },
    turn(d) { if (d === extra) return; extra = d; angleGoal = forms[form].from + d; if (still) { angle = angleGoal; survey(); } stir(); },
    press(b) { boxes = b; aim(); if (fresh || still) { size = sizeGoal; cy = cyGoal; } survey(); if (fresh) { fresh = false; hollow.set(hollowGoal); roof.set(roofGoal); if (!still) { settle(0.001); draw(); } } stir(); },
    touch(px, py, weight) {
      if (still || !w) return;
      const [c, s] = spin(), rx = (px - cx) / size, rz = (py - cy) / size / Math.sin(TILT);
      finger = { x: rx * c + rz * s + HALF, z: -rx * s + rz * c + HALF, weight };
      if (forms[form].wind) breeze = Math.min(1.35, breeze + 0.05);
      stir();
    },
    pause(on) { paused = on; if (still) return; if (!on) stir(); else { cancelAnimationFrame(frame); frame = 0; } },
    stop() { stopped = true; cancelAnimationFrame(frame); watch.disconnect(); canvas.removeEventListener("webglcontextlost", lost); },
  };
}
