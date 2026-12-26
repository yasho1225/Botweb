import * as THREE from "three";
import town from "@/lib/town.json";

/**
 * The town: one mesh, lit once in Blender for day, for night and for lamplight, and coloured here.
 * Every building carries a number. A small table says, for each number, whether that group can be found (red),
 * whether it is standing yet, how far it is lifted and whether its lights are on.
 */

/** Where the camera stands. `shift` slides the picture across the window so words have room beside it. */
export type View = { at: [number, number, number]; to: [number, number, number]; fov: number; shift: [number, number]; night: number; blur?: number };

type Sign = { ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; mesh: THREE.Mesh; text: string; id: number; y: number };
const IDS = 128;
export const byName = (n: string) => town.buildings.find((b) => b[1] === n)![0] as number;
const boxes = town.buildings.filter((b) => !["stake", "string", "frame", "walls", "lid", "fit"].includes(b[1] as string) && !(b[1] as string).startsWith("screen")).map(([id, , c, s, r]) => {
  const [x, y, z] = c as number[], [w, d, h] = s as number[];
  return { id: id as number, box: new THREE.Box3(new THREE.Vector3(-w / 2, 0, -d / 2), new THREE.Vector3(w / 2, h, d / 2)), inv: new THREE.Matrix4().makeRotationY(((r as number) * Math.PI) / 180).setPosition(x, z, -y).invert() };
});

/**
 * Colours of the model, by material: wall, glass, roof, trim, road, water, leaf, screen, land, letters, then the people:
 * volunteers' jackets, everybody else's clothes, and the pale wood of their faces. Then the found building.
 */
export type Palette = { mat: string[]; found: [string, string, string]; walls: string[]; roofs: string[]; sun: string; sky: string; day: [string, string]; dusk: [string, string, string]; night: [string, string]; shade: string; lamp: string; after: string };
export const PALETTE: Palette = {
  mat: ["#e9e2d3", "#24363a", "#5b6f76", "#faf5e9", "#cfc6b4", "#4d7f8c", "#4a6f4a", "#1c2526", "#8b9b70", "#fff8e8", "#c98a35", "#3a5058", "#d9b48c"],
  found: ["#cb8a35", "#5d4234", "#fff4dc"],
  walls: ["#efe8d9", "#dfd5c1", "#c6cdbd", "#b9c4c6", "#cdb39d", "#e6e2d6"], roofs: ["#566a72", "#47575c", "#6d6259", "#5a6970"],
  sun: "#ffd6a2", sky: "#93bfe2",
  day: ["#fcebd0", "#5f9ab0"], dusk: ["#ffc58c", "#0b4a5e", "#5f9cae"], night: ["#1f4650", "#07151d"], shade: "#6aa6c4", lamp: "#ffa845", after: "#ff9d55",
};

const lin = (h: string, k = 1) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r * k, c.g * k, c.b * k); };

/** Everything rough or irregular in town comes out of one small tile of noise. Reading it is cheaper than working it out. */
const noise = /* glsl */ `
uniform sampler2D grit;
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`;

/** The air: one gradient for the sky, and the same gradient swallows whatever is far away. */
const air = /* glsl */ `
uniform vec3 horizon; uniform vec3 middle; uniform vec3 zenith; uniform vec3 sunCol; uniform float sunK; uniform vec3 after; uniform float steep;
const vec3 SUN = vec3(-0.7826, 0.4524, 0.4280);
vec3 airAt(vec3 d) { float h = clamp(d.y, 0.0, 1.0), t = 1.0 - pow(1.0 - h, steep); vec3 c = t < 0.5 ? mix(horizon, middle, t * 2.0) : mix(middle, zenith, t * 2.0 - 1.0); float g = max(0.0, dot(normalize(vec3(d.x, d.y * 1.6, d.z)), normalize(vec3(-0.86, 0.12, 0.47)))); float e = max(0.0, dot(normalize(vec3(d.x, d.y * 1.9, d.z)), normalize(vec3(0.34, 0.02, -0.94)))); return c + sunCol * sunK * 0.2 * pow(g, 4.0) + after * pow(e, 16.0); }
vec3 finish(vec3 c) { c *= 1.1; c = c * (1.0 + c / 9.0) / (1.0 + c * 0.5); c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.4); float l = dot(c, vec3(0.3, 0.59, 0.11)); return clamp(mix(vec3(l), c, 1.02), 0.0, 1.0); }
vec3 veil(vec3 col, vec3 pos, vec3 V, float far) { float mist = 1.0 - exp(-pow(max(0.0, far - 52.0) / 125.0, 1.25)); mist = max(mist, smoothstep(130.0, 235.0, length(pos.xz))); return mix(col, airAt(vec3(V.x, max(V.y, 0.0), V.z)), mist); }`;

const vertex = /* glsl */ `
attribute vec2 luv; attribute float bid; attribute float kind;
uniform sampler2D state; uniform sampler2D home;
varying vec2 vUv; varying float vOn; varying float vLamp; flat varying float vId; varying vec3 vPos; flat varying int vKind; flat varying vec3 vHome; varying float vOver;
void main() {
  float u = (bid + 0.5) / ${IDS}.0;
  vec4 s = texture2D(state, vec2(u, 0.5)); vec4 h = texture2D(home, vec2(u, 0.5));
  vec3 p = position; vOver = -1.0;
  if (bid > 0.5) { vOver = s.g > 0.995 ? -1.0 : position.y - s.g * 5.4; /* a part is built from the ground up: nothing is drawn above this line */ p.y += s.b; if (s.g < 0.004) p = vec3(0.0, -50.0, 0.0); }
  vUv = luv; vOn = s.r; vLamp = s.a; vId = bid; vPos = p; vKind = int(kind + 0.5); vHome = h.xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

const fragment = /* glsl */ `
varying float vOver;
precision highp float; precision highp int;
uniform sampler2D sunMap; uniform sampler2D skyMap; uniform sampler2D lampMap;
uniform vec3 mat[13]; uniform vec3 found[3]; uniform vec3 walls[6]; uniform vec3 roofs[4]; uniform vec3 skyCol; uniform vec3 lampCol; uniform float night; uniform float alpha; uniform vec4 lit[8]; uniform vec2 bare;
varying vec2 vUv; varying float vOn; varying float vLamp; flat varying float vId; varying vec3 vPos; flat varying int vKind; flat varying vec3 vHome;
${noise}${air}
// A room behind the glass: four walls, a floor, something on the shelves. Cheap, and it moves the way a real room would.
vec3 room(vec3 V, vec3 N, float w, float rise) {
  vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N)); vec3 q = vPos - vHome;
  vec2 size = vec2(w, rise), at = vec2(dot(q, T) + w * 0.5, q.y), cell = floor(at / size), p = at - cell * size;
  vec3 d = vec3(dot(V, T), V.y, max(0.05, -dot(V, N))); float deep = 1.7;
  vec3 far = vec3((step(0.0, d.xy) * size - p) / (d.xy + sign(d.xy) * 1e-4), deep / d.z);
  float t = min(min(far.x, far.y), far.z); vec3 hit = vec3(p, 0.0) + d * t;
  vec3 c = vec3(0.86, 0.72, 0.52);
  if (t == far.y) c = d.y < 0.0 ? vec3(0.34, 0.22, 0.13) : vec3(0.95, 0.86, 0.7);
  else if (t == far.z) {
    vec2 k = vec2(floor(hit.x * 7.0), floor(hit.y * 2.2)), f = fract(vec2(hit.x * 7.0, hit.y * 2.2)); float n = hash(vec3(k, cell.x + vId));
    if (hit.y < 1.36) { c *= 0.62; if (f.y < 0.3 + 0.5 * n && f.x > 0.08 && n > 0.2) c = mix(vec3(0.36, 0.2, 0.1), n > 0.6 ? vec3(0.62, 0.62, 0.52) : vec3(0.7, 0.34, 0.12), fract(n * 7.0)); if (f.y > 0.92) c = vec3(0.3, 0.17, 0.08); }
  }
  float lamp = 1.0 / (1.0 + 1.1 * dot(hit - vec3(w * 0.5, rise * 0.92, deep * 0.45), hit - vec3(w * 0.5, rise * 0.92, deep * 0.45)));
  vec3 o = vec3(p, 0.0) - vec3(w * 0.5, rise * 0.7, deep * 0.45), dd = normalize(d); float near = length(o - dd * dot(o, dd));
  return mix(c * (0.3 + 1.3 * lamp), vec3(2.2, 1.9, 1.4), 1.0 - smoothstep(0.13, 0.16, near));
}
void main() {
  if (vOver > 0.0) discard;
  float S = texture2D(sunMap, vUv).r; S = S * S * 1.4; float A = texture2D(skyMap, vUv).r; A = A * A; float L = texture2D(lampMap, vUv).r; L = L * L * 3.0;
  vec3 V = vPos - cameraPosition; float far = length(V); V /= far;
  vec3 N = normalize(cross(dFdx(vPos), dFdy(vPos)));
  // Land outside the model is too large to have been lit in Blender.
  bool outer = max(abs(vPos.x) / 46.4, abs(vPos.z) / 42.4) > 1.0;
  if (outer) { S = max(0.0, dot(N, SUN)); A = 0.75 + 0.25 * N.y; }
  if (vKind == 9) { S = 0.42; A = 0.85; L = 0.5; }
  // The timber stands inside the finished walls, where the stored light is dark. It gets plain daylight instead, and the color of wood.
  bool wood = abs(vId - bare.x) < 0.5 || abs(vId - bare.y) < 0.5;
  if (wood) { vec3 F = dot(N, V) > 0.0 ? -N : N; S = 0.95 * max(0.0, dot(F, SUN)); A = 0.62 + 0.3 * F.y; L = 0.0; }
  // Two directions on the surface: along it, and up it. Boards, slates and bricks are measured in these.
  vec3 T = abs(N.y) > 0.97 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), N)), B = cross(N, T);
  vec3 q = vPos - vHome; vec2 at = vec2(dot(q, T), dot(q, B)); float px = max(fwidth(at.x), fwidth(at.y));
  vec4 fine = texture2D(grit, at * 0.55), wide = texture2D(grit, at * 0.07 + vId * 0.13);
  vec3 a = mat[vKind], M = N; float own = vId > 0.5 ? hash(vec3(vId * 1.7, vId * 0.3, 4.0)) : 0.5, deep = 1.0;
  float bump = 0.05;
  if (wood || (abs(vId - ${(byName("stake"))}.0) < 0.5 && vKind == 3 && vPos.y < 0.98)) a = vec3(0.56, 0.42, 0.27) * (0.78 + 0.44 * texture2D(grit, at.yx * vec2(0.12, 1.7)).r);
  else if (vKind == 0 && vId > 0.5) {
    a = walls[int(own * 5.99)]; a = mix(a, found[0], vOn);
    float brick = step(0.8, fract(own * 13.0)) * (1.0 - vOn);
    // Painted boards, each lying on the one below, with a line of shade under its edge. Or brick.
    float n = mix(8.5, 13.0, brick), y = at.y * n, row = floor(y), f = fract(y), sharp = 1.0 - smoothstep(0.16, 0.6, px * n);
    float x = at.x * mix(0.42, 4.6, brick) + row * mix(0.37, 0.5, brick), col = floor(x), e = fract(x);
    float tone = hash(vec3(row, col, vId)) - 0.5;
    a *= 1.0 + tone * mix(0.1, 0.26, brick) * sharp;
    float gap = brick > 0.5 ? max(1.0 - smoothstep(0.0, 0.14, f), 1.0 - smoothstep(0.0, 0.08, e)) : 0.0;
    a = mix(a, vec3(0.6, 0.55, 0.47), gap * 0.55 * sharp);
    if (brick < 0.5) { deep *= 1.0 - 0.42 * smoothstep(0.8, 0.98, f) * sharp; M = normalize(N - B * 0.16 * sharp); }
    // Weather: a little darker by the ground and in streaks below the eaves.
    a *= 0.9 + 0.2 * wide.r; a *= 1.0 - 0.13 * smoothstep(0.55, 0.0, q.y) * step(0.0, q.y); a *= 1.0 - 0.1 * texture2D(grit, vec2(at.x * 0.9, at.y * 0.05)).g;
  } else if (vKind == 2 && vId > 0.5) {
    a = roofs[int(fract(own * 7.3) * 3.99)]; a = mix(a, found[1], vOn); if (abs(vId - ${byName("stake")}.0) < 0.5) a = vec3(0.035, 0.12, 0.1);
    if (abs(N.y) > 0.2 && abs(N.y) < 0.97) {
      // Slates: no two the same color, and each casts a thin shadow on the row below.
      float n = 7.5, y = at.y * n, row = floor(y), f = fract(y), x = at.x * 5.6 + hash(vec3(row, 3.0, vId)) * 3.0, e = fract(x), sharp = 1.0 - smoothstep(0.2, 0.7, px * n);
      float tone = hash(vec3(row, floor(x), vId + 2.0));
      a *= mix(1.0, 0.7 + 0.62 * tone, sharp); a = mix(a, a * vec3(1.12, 1.0, 0.86), step(0.86, tone) * sharp);
      deep *= 1.0 - 0.5 * smoothstep(0.22, 0.0, f) * sharp; deep *= 1.0 - 0.36 * smoothstep(0.12, 0.0, min(e, 1.0 - e)) * sharp; M = normalize(N + B * 0.12 * sharp + T * (tone - 0.5) * 0.16 * sharp);
      // Moss where the sun doesn't reach.
      a = mix(a, vec3(0.2, 0.25, 0.13), smoothstep(0.62, 0.86, wide.g + (1.0 - S) * 0.1) * 0.3 * (1.0 - vOn));
    } else a *= 0.85 + 0.3 * texture2D(grit, at * vec2(1.6, 0.25)).r;
  } else if (vKind == 3 || vKind == 9) { a = mix(a, found[2], vOn); a *= 0.95 + 0.08 * fine.r; }
  else if (vKind == 6) { a *= 0.5; bump = 0.5; }
  else if (vKind == 8) {
    // Grass: worn and pale in some places, deep in others, and mown along the houses.
    vec4 g = texture2D(grit, vPos.xz * 0.021), k = texture2D(grit, vPos.xz * 0.16), t = texture2D(grit, vPos.xz * 1.3);
    a = mix(a, vec3(0.11, 0.19, 0.085), smoothstep(0.38, 0.68, g.r) * 0.62); a = mix(a, vec3(0.42, 0.39, 0.22), smoothstep(0.5, 0.75, k.g) * 0.32);
    a *= 0.72 + 0.56 * mix(0.5, t.r, 1.0 - smoothstep(0.2, 0.9, px)); bump = 0.35;
    if (abs(N.y) < 0.5) a *= vec3(0.86, 0.76, 0.6);
  } else if (vKind == 4) {
    vec4 k = texture2D(grit, vPos.xz * 0.11), t = texture2D(grit, vPos.xz * 1.9);
    a *= (0.8 + 0.34 * k.r) * (0.8 + 0.4 * t.g); a = mix(a, vec3(0.3, 0.32, 0.17), smoothstep(0.62, 0.78, k.b) * 0.35); bump = 0.2;
  } else if (vKind == 11) { float who = hash(floor(vec3(vPos.x * 0.8, 0.0, vPos.z * 0.8))); a = who < 0.35 ? a : who < 0.6 ? vec3(0.23, 0.3, 0.24) : who < 0.8 ? vec3(0.34, 0.2, 0.17) : vec3(0.42, 0.4, 0.36); }
  // The light was stored for flat walls. Turning the surface a little changes how much of the sun it catches.
  M = normalize(M + (fine.gbr - 0.5) * bump * (1.0 - smoothstep(0.03, 0.2, px)));
  float flatly = max(dot(N, SUN), 0.12); S *= clamp((max(dot(M, SUN), 0.0) + 0.02) / flatly, 0.35, 1.7);
  // Skylight goes blue in the shade, and the grass throws a little of its own warmth back up.
  float hollow = mix(A, A * A, 0.45);
  vec3 light = sunCol * S * sunK + skyCol * hollow * (0.82 + 0.22 * N.y) + vec3(0.34, 0.3, 0.14) * (0.5 - 0.5 * N.y) * sunK * hollow * 0.42;
  vec3 col = a * light * deep;
  if (vKind == 1 || vKind == 5) {
    vec3 n = vKind == 5 ? normalize(N + vec3(texture2D(grit, vPos.xz * vec2(0.2, 0.05)).r - 0.5, 0.0, texture2D(grit, vPos.zx * vec2(0.07, 0.3)).g - 0.5) * 0.12) : N;
    float f = 0.12 + 0.75 * pow(1.0 - abs(dot(V, n)), 3.0); vec3 r = reflect(V, n); r.y = abs(r.y); 
    if (vKind == 1) { float y = fract(q.y / 1.3), hung = step(0.52, hash(vec3(floor(at.x / 0.9), floor(q.y / 1.3), vId))); col = mix(col, vec3(0.5, 0.46, 0.38) * light * 0.55, hung * smoothstep(0.62, 0.66, y) * (1.0 - vLamp)); }
    col = mix(col, airAt(r) * (vKind == 1 ? 0.8 : 0.92), f * min(1.0, A * 1.3));
  }
  // Lamplight falls only where somebody can be found: on their own walls, and on the ground around them.
  float near = vLamp;
  if (vId < 0.5) for (int i = 0; i < 8; i++) near = max(near, lit[i].w * smoothstep(8.5, 2.5, distance(vPos.xz, lit[i].xz)));
  col += (a + 0.04) * lampCol * L * near * 1.9 * deep;
  if (vKind == 1) {
    float glow = max(vLamp, vOn * 0.3), close = 1.0 - smoothstep(35.0, 60.0, far);
    vec3 inside = lampCol * (1.0 + 0.5 * fine.r);
    if (glow > 0.01 && close > 0.0) inside = mix(inside, lampCol * room(V, N, 2.7, 2.35) * 1.5, close);
    col = mix(col, inside + col * 0.6, glow);
  }
  if (vKind == 9) col += a * mix(lampCol, vec3(1.0), 0.35) * near * 0.3;
  gl_FragColor = vec4(finish(veil(col, vPos, V, far)), alpha);
}`;

/**
 * Leaves and grass. The model only stores the round shape of each crown and the flat land; these are scattered over it,
 * thousands of small tufts that take the light stored at the spot where they stand. It gives trees and hedges the loose
 * edge that foam on wire has, and costs nothing to download.
 */
const tuftVertex = /* glsl */ `
attribute vec2 luv; attribute vec4 look; /* size, tone, kind, building */
uniform sampler2D sunMap; uniform sampler2D skyMap; uniform sampler2D lampMap; uniform sampler2D state; uniform float tall; uniform vec3 skyCol; uniform vec3 lampCol; uniform vec4 lit[8];
varying vec3 vCol; varying vec3 vPos; varying float vKind; varying float vTurn;
${air}
void main() {
  vec4 s = texture2D(state, vec2((look.w + 0.5) / ${IDS}.0, 0.5)); vec3 p = position; float size = look.x;
  if (look.w > 0.5) size *= s.g > 0.995 ? 1.0 : s.g < 0.004 ? 0.0 : step(p.y, s.g * 5.4);
  vec4 view = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * view;
  gl_PointSize = size * tall * projectionMatrix[1][1] / -view.z;
  if (gl_PointSize < 1.6 || size < 0.001) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }
  float S = texture2D(sunMap, luv).r; S = S * S * 1.4; float A = texture2D(skyMap, luv).r; A = A * A; float L = texture2D(lampMap, luv).r; L = L * L * 3.0;
  vec3 a;
  if (look.z < 0.5) a = mix(mix(vec3(0.045, 0.1, 0.05), vec3(0.17, 0.25, 0.08), look.y), vec3(0.09, 0.17, 0.12), fract(look.y * 7.0) * 0.5);
  else if (look.z < 1.5) a = mix(vec3(0.11, 0.17, 0.08), vec3(0.32, 0.34, 0.18), look.y);
  else if (look.z < 2.5) { a = mix(vec3(0.17, 0.22, 0.13), vec3(0.25, 0.29, 0.17), look.y); S = 0.6 + 0.3 * look.y; A = 0.9; L = 0.0; }
  else a = look.y > 0.5 ? vec3(0.85, 0.82, 0.7) : vec3(0.62, 0.5, 0.75);
  float near = s.a * step(0.5, look.w); for (int i = 0; i < 8; i++) near = max(near, lit[i].w * smoothstep(8.5, 2.5, distance(p.xz, lit[i].xz)));
  vCol = a * (sunCol * S * sunK * 1.15 + skyCol * A) + (a + 0.03) * lampCol * L * near * 1.6;
  vPos = p; vKind = look.z; vTurn = look.y * 40.0;
}`;
const tuftFragment = /* glsl */ `
precision highp float; uniform float night;
varying vec3 vCol; varying vec3 vPos; varying float vKind; varying float vTurn;
${air}
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0; float shade = 1.0;
  if (vKind < 0.5) { float a = atan(p.y, p.x) + vTurn, r = length(p); if (r > 0.7 + 0.26 * sin(a * 2.0) * sin(a * 3.0 + vTurn)) discard; shade = 0.78 + 0.42 * smoothstep(0.7, -0.6, p.y) - 0.25 * smoothstep(0.35, 0.0, abs(fract(r * 2.2 + vTurn) - 0.5)); }
  else if (vKind < 1.5) { float y = (1.0 - p.y) * 0.5, w = 0.17 * (1.0 - y); float b = min(abs(p.x - y * y * 0.5 * sin(vTurn)), min(abs(p.x + 0.34 + y * y * 0.3), abs(p.x - 0.38 - y * y * 0.35 * cos(vTurn)))); if (b > w) discard; shade = 0.6 + 0.65 * y; }
  else if (vKind < 2.5) { float r = length(p * vec2(1.0, 0.86)); if (r > 0.8 + 0.18 * sin(atan(p.y, p.x) * 6.0 + vTurn)) discard; shade = 0.72 + 0.5 * smoothstep(0.6, -0.7, p.y + p.x * 0.5); }
  else if (length(p) > 0.8) discard;
  vec3 V = vPos - cameraPosition; float far = length(V);
  gl_FragColor = vec4(finish(veil(vCol * shade, vPos, V / far, far)), 1.0);
}`;

const airVertex = `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`;
const airFragment = `precision highp float; uniform sampler2D grit; varying vec3 vDir; ${air} void main(){ vec3 d = normalize(vDir), c = airAt(d);
  // Thin, high cloud, lit from the side the sun is on.
  vec2 q = d.xz / (0.16 + max(d.y, 0.0)); float n = texture2D(grit, q * vec2(0.022, 0.05)).r * 0.62 + texture2D(grit, q * vec2(0.06, 0.13) + 0.3).r * 0.38;
  float k = smoothstep(0.5, 0.78, n) * smoothstep(0.01, 0.14, d.y); c = mix(c, horizon * 1.1 + sunCol * sunK * 0.08, k * 0.6);
  gl_FragColor = vec4(finish(c), 1.0); }`;
const screenVertex = `uniform vec4 crop; varying vec2 vUv; void main(){ vUv = uv * crop.xy + crop.zw; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const screenFragment = `precision highp float; uniform sampler2D map; uniform float on; varying vec2 vUv; void main(){ vec4 t = texture2D(map, vUv); gl_FragColor = vec4(t.rgb * on, t.a); }`;

/** A lens focused on one place, so the rest goes soft like a photograph of a small model. */
const flat2 = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const softFragment = /* glsl */ `precision highp float; varying vec2 vUv; uniform sampler2D map; uniform vec2 dir;
void main(){ vec4 c = texture2D(map, vUv) * 0.1964; c += (texture2D(map, vUv + dir * 1.411) + texture2D(map, vUv - dir * 1.411)) * 0.2969; c += (texture2D(map, vUv + dir * 3.294) + texture2D(map, vUv - dir * 3.294)) * 0.0945; c += (texture2D(map, vUv + dir * 5.18) + texture2D(map, vUv - dir * 5.18)) * 0.0104; gl_FragColor = c; }`;
const lensHead = /* glsl */ `precision highp float; varying vec2 vUv; uniform sampler2D map; uniform sampler2D depth; uniform vec2 clip; uniform float focus; uniform float blur;
float away(vec2 u){ float z = texture2D(depth, u).r * 2.0 - 1.0; return 2.0 * clip.x * clip.y / (clip.y + clip.x - z * (clip.y - clip.x)); }
float loose(float d){ return smoothstep(0.16, 0.8, d < focus ? (focus - d) / focus * 2.1 : (d - focus) / d * 1.25) * blur; }`;
/** Only what is out of focus goes into the soft copy. A sharp roof would otherwise leak a pale edge into the sky behind it. */
const sortFragment = lensHead + `void main(){ float k = max(loose(away(vUv)), 0.004); gl_FragColor = vec4(texture2D(map, vUv).rgb * k, k); }`;
const lensFragment = lensHead + /* glsl */ `uniform sampler2D soft;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ vec4 s = texture2D(soft, vUv); vec3 o = mix(texture2D(map, vUv).rgb, s.rgb / s.a, loose(away(vUv))); vec2 e = vUv - 0.5; o *= 1.0 - 0.2 * smoothstep(0.2, 0.62, e.x * e.x + e.y * e.y * step(e.y, 0.0)); gl_FragColor = vec4(o + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0); }`;

/** A tile of soft noise that repeats without a seam, four different ones in its four channels. */
function gritTile(n = 256) {
  const out = new Uint8Array(n * n * 4);
  let seed = 7; const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let c = 0; c < 4; c++) {
    const sum = new Float32Array(n * n); let total = 0;
    for (let cells = 8, k = 1; cells <= 128; cells *= 2, k *= 0.62) {
      const g = Float32Array.from({ length: cells * cells }, next), step = cells / n; total += k;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = x * step, w = y * step, i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), i2 = (i + 1) % cells, j2 = (j + 1) % cells;
        sum[y * n + x] += k * ((g[j * cells + i] * (1 - p) + g[j * cells + i2] * p) * (1 - q) + (g[j2 * cells + i] * (1 - p) + g[j2 * cells + i2] * p) * q);
      }
    }
    for (let i = 0; i < n * n; i++) out[i * 4 + c] = Math.max(0, Math.min(255, ((sum[i] / total - 0.5) * 1.7 + 0.5) * 255));
  }
  const t = new THREE.DataTexture(out, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

async function inflate(url: string) {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error("no town");
  return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

type Plate = { full: THREE.WebGLRenderTarget; half: THREE.WebGLRenderTarget[] };

export class TownScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(30, 1, 2, 400);
  private scene = new THREE.Scene();
  private state = new Float32Array(IDS * 4);
  private stateTex: THREE.DataTexture;
  private homeTex: THREE.DataTexture;
  private shared: Record<string, THREE.IUniform>;
  private screens: THREE.ShaderMaterial[] = [];
  private sign?: Sign; private signs: Sign[] = [];
  private ray = new THREE.Raycaster();
  /** What each building should look like. The scene eases toward it. */
  readonly want = Array.from({ length: IDS }, () => ({ on: 0, show: 1, lift: 0, lamp: 0 }));
  size = { w: 1, h: 1 };
  private tier = 0; private slow = 0; private seen = 0;
  private bin: THREE.Texture[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the colours above are final
    this.stateTex = new THREE.DataTexture(this.state, IDS, 1, THREE.RGBAFormat, THREE.FloatType);
    const home = new Float32Array(IDS * 4);
    for (const [id, , c] of town.buildings) { const [x, y, z] = c as number[]; home.set([x, z, -y, 0], (id as number) * 4); }
    this.homeTex = new THREE.DataTexture(home, IDS, 1, THREE.RGBAFormat, THREE.FloatType);
    this.homeTex.needsUpdate = true;
    for (let i = 0; i < IDS; i++) this.state[i * 4 + 1] = 1;
    this.shared = {
      state: { value: this.stateTex }, home: { value: this.homeTex }, night: { value: 0 }, steep: { value: 4.2 }, middle: { value: new THREE.Vector3() }, after: { value: new THREE.Vector3() }, sunK: { value: 1 },
      mat: { value: [] }, found: { value: [] }, sunCol: { value: new THREE.Vector3() }, skyCol: { value: new THREE.Vector3() }, lampCol: { value: new THREE.Vector3() }, horizon: { value: new THREE.Vector3() }, zenith: { value: new THREE.Vector3() },
      sunMap: { value: null }, skyMap: { value: null }, lampMap: { value: null }, walls: { value: [] }, roofs: { value: [] }, grit: { value: gritTile() }, tall: { value: 900 }, bare: { value: new THREE.Vector2(byName("string"), byName("frame")) }, lit: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
    };
    this.paint(PALETTE);
    const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), new THREE.ShaderMaterial({ vertexShader: airVertex, fragmentShader: airFragment, uniforms: this.shared, side: THREE.BackSide, depthWrite: false, depthFunc: THREE.LessEqualDepth }));
    dome.frustumCulled = false; dome.renderOrder = 1; this.scene.add(dome);
    const plane = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: flat2, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.soften = plane(softFragment, { map: { value: null }, dir: { value: new THREE.Vector2() } });
    const lens = { map: { value: null }, soft: { value: null }, depth: { value: null }, clip: { value: new THREE.Vector2(2, 400) }, focus: { value: 40 }, blur: { value: 1 } };
    this.lens = plane(lensFragment, lens); this.sort = plane(sortFragment, lens);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.lens); this.quad.frustumCulled = false; this.flat.add(this.quad);
  }

  private pal: Record<string, THREE.Vector3> = {};
  paint(p: Palette) {
    this.shared.mat.value = p.mat.map((h) => lin(h)); this.shared.found.value = p.found.map((h) => lin(h)); this.shared.walls.value = p.walls.map((h) => lin(h)); this.shared.roofs.value = p.roofs.map((h) => lin(h));
    this.pal = { sun: lin(p.sun, 2.35), sky: lin(p.sky, 0.66), shade: lin(p.shade, 0.85), lamp: lin(p.lamp, 1.25), after: lin(p.after, 1.15), d0: lin(p.day[0]), d1: lin(p.day[1]), k0: lin(p.dusk[0]), k1: lin(p.dusk[1]), km: lin(p.dusk[2]), n0: lin(p.night[0]), n1: lin(p.night[1]) };
    (this.shared.lampCol.value as THREE.Vector3).copy(this.pal.lamp);
  }

  private flat = new THREE.Scene();
  private quad: THREE.Mesh;
  private soften: THREE.ShaderMaterial;
  private lens: THREE.ShaderMaterial;
  private sort: THREE.ShaderMaterial;
  /** What the town is drawn into before it reaches the window: at full sharpness, and on slow computers also a smaller one for while things move. */
  private sharp?: Plate; private quickly?: Plate;

  private texture(url: string, mips = true) {
    return new THREE.TextureLoader().loadAsync(url).then((t) => {
      t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      this.bin.push(t);
      return t;
    });
  }

  async load(small: boolean) {
    const big = !small && this.renderer.capabilities.maxTextureSize >= 4096;
    const [buf, sun, sky, lamp] = await Promise.all([inflate("/botweb/town.bin"), this.texture(`/botweb/light-sun${big ? "" : "-s"}.webp`, big), this.texture(`/botweb/light-sky${small ? "-s" : ""}.webp`, false), this.texture(`/botweb/light-lamp${small ? "-s" : ""}.webp`, false)]);
    Object.assign(this.shared.sunMap, { value: sun }); Object.assign(this.shared.skyMap, { value: sky }); Object.assign(this.shared.lampMap, { value: lamp });
    const bytes = new Uint8Array(buf);
    let at = 0;
    town.meta.forEach(([nv, ni], k) => {
      // Numbers are stored as steps from the one before, with their bytes sorted by weight. It zips far smaller.
      const axis = (n: number, s: number, norm: number) => {
        const out = new Float32Array(nv * n);
        for (let a = 0; a < n; a++) { for (let i = 0, v = 0; i < nv; i++) { v = (v + bytes[at + i] + bytes[at + nv + i] * 256) & 65535; out[i * n + a] = (v > 32767 ? v - 65536 : v) / s + norm; } at += nv * 2; }
        return new THREE.BufferAttribute(out, n);
      };
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", axis(3, town.scale, 0));
      g.setAttribute("luv", axis(2, 16383, 0));
      const lv = g.getAttribute("luv"); for (let i = 0; i < nv; i++) lv.setY(i, 1 - lv.getY(i));
      g.setAttribute("bid", new THREE.BufferAttribute(new Uint8Array(buf, at, nv), 1)); at += nv;
      g.setAttribute("kind", new THREE.BufferAttribute(new Uint8Array(buf, at, nv), 1)); at += nv;
      const idx = new Uint32Array(ni);
      for (let i = 0, v = 0; i < ni; i++) idx[i] = v = (v + bytes[at + i] + bytes[at + ni + i] * 256 + bytes[at + 2 * ni + i] * 65536 + bytes[at + 3 * ni + i] * 16777216) >>> 0;
      at += ni * 4;
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      const m = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: { ...this.shared, alpha: { value: 1 } }, transparent: k === 2, polygonOffset: k === 2, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; if (k === 2) { mesh.renderOrder = 2; this.shadow = m; }
      this.scene.add(mesh);
      if (k === 0) this.plant(g, small);
    });
  }

  /** Scatters leaves over every crown and hedge, and grass where the camera comes close. */
  private plant(g: THREE.BufferGeometry, small: boolean) {
    const pos = g.getAttribute("position").array, luv = g.getAttribute("luv").array, kind = g.getAttribute("kind").array, bid = g.getAttribute("bid").array, idx = g.index!.array;
    let seed = 11; const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const P: number[] = [], U: number[] = [], K: number[] = [], less = small ? 0.5 : 1;
    const plot = town.buildings.find((b) => b[1] === "fit")![2] as number[];
    // Nothing grows through the paving in front of the hall.
    const paved = new Set<string>(), cell = (x: number, z: number) => `${Math.round(x * 5)},${Math.round(z * 5)}`;
    for (let t = 0; t < idx.length; t += 3) {
      const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]]; if (kind[a] !== 4 || Math.hypot(pos[a * 3] - 2, pos[a * 3 + 2] - 3) > 24) continue;
      for (let i = 0; i <= 60; i++) for (let j = 0; j <= 60 - i; j++) { const [p, q] = [i / 60, j / 60], at = (n: number) => pos[a * 3 + n] * (1 - p - q) + pos[b * 3 + n] * p + pos[c * 3 + n] * q; paved.add(cell(at(0), at(2))); }
    }
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t], k = kind[a]; if (k !== 6 && k !== 8) continue;
      const b = idx[t + 1], c = idx[t + 2], at = (i: number, j: number) => pos[i * 3 + j];
      const ux = at(b, 0) - at(a, 0), uy = at(b, 1) - at(a, 1), uz = at(b, 2) - at(a, 2), wx = at(c, 0) - at(a, 0), wy = at(c, 1) - at(a, 1), wz = at(c, 2) - at(a, 2);
      const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, area = Math.hypot(nx, ny, nz) / 2;
      const x = at(a, 0), z = at(a, 2), own = bid[a], far = Math.max(Math.abs(x) / 46.4, Math.abs(z) / 42.4) > 1;
      const toPlot = Math.hypot(x - plot[0], z + plot[1]), toHall = Math.hypot(x - 2, z - 3);
      let many = 0;
      if (k === 6) many = area * (toPlot < 13 ? 300 : toHall < 26 ? 46 : 24) * less;
      else if (!far && ny / (area * 2) > 0.5) many = area * (toPlot < 11 ? 46 : 0.5 + 26 * Math.max(0, 1 - toHall / 17)) * less;
      else if (far && at(a, 1) > 1) many = area * 0.09;
      let n = Math.floor(many + next());
      while (n-- > 0) {
        let r = next(), s = next(); if (r + s > 1) { r = 1 - r; s = 1 - s; }
        const X = x + ux * r + wx * s, Y = at(a, 1) + uy * r + wy * s, Z = z + uz * r + wz * s, tone = next(), l = 2 * area || 1;
        const place = (d: number, up: number, size: number, look: number, tint = tone) => { P.push(X + (nx / l) * d, Y + (ny / l) * d + up, Z + (nz / l) * d); for (const j of [0, 1]) U.push(luv[a * 2 + j] + (luv[b * 2 + j] - luv[a * 2 + j]) * r + (luv[c * 2 + j] - luv[a * 2 + j]) * s); K.push(size, tint, look, own); };
        if (k === 6) { const fine = toPlot < 13 ? 0.075 : toHall < 26 ? 0.15 : 0.24; place(next() * 0.06 - 0.01, 0, fine * (0.7 + 0.7 * next()), 0); }
        else if (far) { if (Math.sin(X * 0.09) + Math.sin(Z * 0.13 + X * 0.05) > 0.75) place(0, 0.7, 1.6 + 1.4 * next(), 2); }
        else if (paved.has(cell(X, Z))) continue;
        else { const size = (toPlot < 11 ? 0.13 : 0.15) * (0.6 + 0.8 * next()); if (tone > 0.985) place(0.09, 0, 0.05, 3, next()); else place(0, size * 0.4, size, 1); }
      }
    }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); q.setAttribute("luv", new THREE.Float32BufferAttribute(U, 2)); q.setAttribute("look", new THREE.Float32BufferAttribute(K, 4));
    const m = new THREE.Points(q, new THREE.ShaderMaterial({ vertexShader: tuftVertex, fragmentShader: tuftFragment, uniforms: this.shared })); m.frustumCulled = false; this.scene.add(m);
  }
  private shadow?: THREE.ShaderMaterial;

  /** Hangs the first screen of each example site on its board at the edge of town. */
  async hang(urls: string[]) {
    await Promise.all(urls.slice(0, 1).map(async (u, i) => {
      const t = await this.texture(u); t.flipY = true; t.needsUpdate = true;
      const image = t.image as { width: number; height: number }, cut = image.width / image.height / 1.6; if (cut < 1) { t.repeat.set(1, cut); t.offset.set(0, (1 - cut) / 2); } else { t.repeat.set(1 / cut, 1); t.offset.set((1 - 1 / cut) / 2, 0); }
      const b = town.buildings.find((x) => x[1] === `screen${i}`)!, [x, y] = b[2] as number[], [w, h, z] = b[3] as number[];
      const m = new THREE.ShaderMaterial({ vertexShader: screenVertex, fragmentShader: screenFragment, uniforms: { map: { value: t }, on: { value: 0.35 }, crop: { value: new THREE.Vector4(t.repeat.x, t.repeat.y, t.offset.x, t.offset.y) } } });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.y = ((b[4] as number) * Math.PI) / 180; p.position.set(x, z + h / 2, -y); p.translateZ(0.05);
      this.screens[i] = m; this.scene.add(p);
    }));
  }
  screen(i: number, on: number) { const u = this.screens[i]?.uniforms.on; if (!u) return false; const d = on - u.value; u.value += Math.abs(d) < 0.01 ? d : d * 0.14; return Math.abs(d) > 0.01; }

  /** The clock on the hall tells the hour the town is showing. */
  private hands: THREE.Mesh[] = [];
  clock(hour: number) {
    if (!this.hands.length) {
      const [x, y] = town.buildings.find((b) => b[1] === "hall")![2] as number[], ink = new THREE.ShaderMaterial({ vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: `void main(){ gl_FragColor = vec4(0.13, 0.1, 0.08, 1.0); }`, side: THREE.DoubleSide });
      // The tower has four faces, and all of them agree.
      for (const turn of [0, 1, 2, 3].map((q) => (q * Math.PI) / 2)) for (const [long, wide] of [[0.25, 0.045], [0.37, 0.03]]) {
        const g = new THREE.PlaneGeometry(wide, long + 0.06); g.translate(0, long / 2 - 0.03, 0);
        const m = new THREE.Mesh(g, ink), face = new THREE.Group(); m.frustumCulled = false; face.rotation.y = turn; face.position.set(x, 5.32, 1.45 - y); m.position.z = 0.72 + 0.045; face.add(m); this.scene.add(face); this.hands.push(m);
      }
    }
    this.hands.forEach((m, i) => { m.rotation.z = -2 * Math.PI * (i % 2 ? hour % 1 : (hour % 12) / 12); });
  }

  /** A painted sign: cream lettering inside a fine rule on deep green, the way a sign writer sets it out. Signs read from across the town are cut bolder, on a dark ground and without the rule. */
  private write(ctx: CanvasRenderingContext2D, text: string, font: string, far = false) {
    const { width: W, height: H } = ctx.canvas, caps = text === text.toUpperCase();
    ctx.clearRect(0, 0, W, H); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1c463e"); g.addColorStop(1, "#143630"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = ctx.strokeStyle = far ? "#fff3da" : "#ffeccb"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    if (!far) { ctx.globalAlpha = 0.62; ctx.lineWidth = H * 0.018; ctx.strokeRect(H * 0.09, H * 0.09, W - H * 0.18, H - H * 0.18); ctx.globalAlpha = 1; }
    const edge = H * (far ? 0.4 : 0.62); let s = H * (far ? 0.92 : caps ? 0.62 : 0.66); do { ctx.font = `${far ? 700 : 560} ${s}px ${font}`; ctx.letterSpacing = `${s * (caps ? 0.075 : -0.01)}px`; s -= 3; } while (s > 20 && ctx.measureText(text).width > W - edge);
    if (far) { ctx.lineWidth = s * 0.028; ctx.lineJoin = "round"; }
    const m = ctx.measureText(caps ? text : "Hx"), x = W / 2 + (caps ? s * 0.037 : 0), y = H / 2 + m.actualBoundingBoxAscent / 2; ctx.fillText(text, x, y); if (far) ctx.strokeText(text, x, y); // a stroke in the same paint keeps the thin strokes from vanishing
  }

  private hangSign(text: string, w: number, h: number, id: number, font: string, far = false) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round((1024 * h) / w);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ vertexShader: screenVertex, fragmentShader: screenFragment, uniforms: { map: { value: tex }, on: { value: 1 }, crop: { value: new THREE.Vector4(1, 1, 0, 0) } }, transparent: true, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -60 }));
    mesh.renderOrder = 3; this.scene.add(mesh);
    const sign = { ctx: c.getContext("2d")!, tex, mesh, text, id, y: 0 }; this.signs.push(sign); this.write(sign.ctx, text, font, far); return sign;
  }

  /** The names on the buildings in town. */
  letter(font: string) {
    for (const [text, x, y, z, r, w, h, id] of town.signs as [string, number, number, number, number, number, number, number][]) {
      const s = this.hangSign(text, w, h, id, font, text !== "YOU?"); s.mesh.rotation.y = (r * Math.PI) / 180; s.mesh.position.set(x, z, -y); s.y = z;
    }
    // The next sign, painted and waiting by the ladder to be hung.
    const next = this.hangSign("LIBRARY", 1.1, 0.38, 1, font, true); next.mesh.position.set(3.55, 0.21, 3.1); next.y = 0.21;
  }

  /** The board over the new building's door. It takes whatever name is typed into the form. */
  name(text: string, font: string) {
    if (!this.sign) {
      const b = town.buildings.find((x) => x[1] === "fit")!, [x, y] = b[2] as number[], s = this.hangSign(text, 4.62, 0.52, b[0] as number, font);
      s.mesh.rotation.y = ((b[4] as number) * Math.PI) / 180; s.mesh.position.set(x, 1.905, -y); s.mesh.translateZ((b[3] as number[])[1] / 2 + 0.185); s.y = 1.905; this.sign = s;
    }
    if (this.sign.text === text) return;
    this.sign.text = text; this.write(this.sign.ctx, text, font); this.sign.tex.needsUpdate = true;
  }

  resize(w: number, h: number) {
    this.size = { w, h };
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 800 ? 2 : 1.5));
    this.renderer.setSize(w, h, false);
    const d = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.drop(); this.sharp = this.plate(d.x, d.y, 4); const k = [1, 0.75, 0.6][this.tier];
    if (this.tier) this.quickly = this.plate(Math.round(d.x * k), Math.round(d.y * k), 4);
  }

  private plate(x: number, y: number, samples: number): Plate {
    // The soft copy is small: it has no detail to lose, and phones have less to do.
    const k = Math.min(1, 460 / y);
    return { full: new THREE.WebGLRenderTarget(x, y, { samples, depthTexture: new THREE.DepthTexture(x, y, THREE.UnsignedIntType) }), half: [0, 1].map(() => new THREE.WebGLRenderTarget(Math.round(x * k), Math.round(y * k), { depthBuffer: false, type: THREE.HalfFloatType })) };
  }

  private drop() { for (const p of [this.sharp, this.quickly]) if (p) { p.full.depthTexture?.dispose(); p.full.dispose(); p.half.forEach((t) => t.dispose()); } this.sharp = this.quickly = undefined; }

  /** True on a computer that needs a smaller picture while things move. Once they stop, it gets a sharp one. */
  get hurried() { return this.tier > 0; }

  /** Which building is under the pointer. x and y run from -1 to 1. */
  pick(x: number, y: number) {
    this.ray.setFromCamera(new THREE.Vector2(x, y), this.camera);
    let best = 0, dist = Infinity; const hit = new THREE.Vector3(), r = new THREE.Ray();
    for (const b of boxes) {
      r.copy(this.ray.ray).applyMatrix4(b.inv);
      if (r.intersectBox(b.box, hit)) { const d = hit.distanceTo(r.origin); if (d < dist) { dist = d; best = b.id; } }
    }
    return best;
  }

  /** Eases every building toward what it should be. Returns true while something is still moving. */
  step(dt: number, jump = false) {
    let busy = false; const s = this.state, k = jump ? 1 : 1 - Math.exp(-dt * 7);
    const frame = byName("frame"), lid = byName("lid"), wall = s[byName("walls") * 4 + 1];
    for (const [id] of town.buildings) {
      const i = (id as number) * 4, w = this.want[id as number];
      // The timber frame is taken away behind finished walls, or its edges show through them.
      if (id === frame && wall > 0.02) { s[i] = w.on; s[i + 1] = w.show && wall < 0.98 ? 1 : 0; continue; }
      if (w.show === 0 && s[i + 1] < 0.03) s[i + 1] = 0;
      if (id === lid && w.show) s[i + 1] = 1; // the roof comes down in one piece
      [w.on, w.show, w.lift, w.lamp].forEach((v, j) => { const d = v - s[i + j]; if (Math.abs(d) > 0.002) { s[i + j] += d * k; busy = true; } else s[i + j] = v; });
    }
    this.stateTex.needsUpdate = true;
    const lit = this.shared.lit.value as THREE.Vector4[]; let n = 0;
    for (const [id, , c] of town.buildings) { const l = s[(id as number) * 4 + 3]; if (l > 0.02 && n < 8) { const p = c as number[]; lit[n++].set(p[0], 0, -p[1], l); } }
    for (; n < 8; n++) lit[n].w = 0;
    const walls = byName("walls");
    if (this.shadow) this.shadow.uniforms.alpha.value = s[walls * 4 + 1];
    return busy;
  }

  /** Steps the sharpness of moving pictures down when a computer can't keep up, so scrolling stays smooth. */
  pace(ms: number) {
    if (ms > 200 || this.tier > 1) return;
    this.seen++; if (ms > 26) this.slow++;
    if (this.seen < 45) return;
    if (this.slow > 18) { this.tier++; this.resize(this.size.w, this.size.h); }
    this.seen = this.slow = 0;
  }

  /** Where a building's roof is in the window, in pixels. */
  where(name: string, id?: number): [number, number] {
    const b = town.buildings.find((x) => (id ? x[0] === id : x[1] === name))!, [x, y, z] = b[2] as number[], h = (b[3] as number[])[2];
    return this.point(x, z + h, -y);
  }

  /** Where a place in town is in the window, in pixels. */
  point(x: number, y: number, z: number): [number, number] {
    const p = new THREE.Vector3(x, y, z).project(this.camera);
    return [(p.x * 0.5 + 0.5) * this.size.w, (0.5 - p.y * 0.5) * this.size.h];
  }

  /**
   * Draws the town. Where two sections meet that show two different places, the lower part of the window can show the
   * second one: `from` says how far down it starts, so each picture stays on its own piece of the page.
   */
  draw(v: View, second?: { view: View; from: number }, still = false) {
    const plate = (still ? this.sharp : this.quickly ?? this.sharp)!; this.shared.tall.value = plate.full.height / 2;
    this.shot(v, plate);
    if (!second || second.from >= 1) return;
    const { w, h } = this.size, r = this.renderer; r.setScissor(0, 0, w, Math.round(h * (1 - Math.max(0, second.from)))); r.setScissorTest(true); this.shot(second.view, plate); r.setScissorTest(false);
  }

  private shot(v: View, { full, half: [p, q] }: Plate) {
    const c = this.camera, { w, h } = this.size;
    c.position.set(...v.at); c.up.set(0, 1, 0); c.fov = v.fov; c.aspect = w / h; c.lookAt(...v.to);
    c.setViewOffset(w, h, -v.shift[0] * w, -v.shift[1] * h, w, h); c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.light(v.night);
    // Signs come and go with their building, rise with it, and only shine at night when somebody is in.
    const st = this.state; for (const q of this.signs) { q.mesh.visible = st[q.id * 4 + 1] * 5.4 > q.y + 0.5; q.mesh.position.y = q.y + st[q.id * 4 + 2]; ((q.mesh.material as THREE.ShaderMaterial).uniforms.on as { value: number }).value = 1 - v.night * (1 - Math.max(0.3, st[q.id * 4 + 3])); }
    const r = this.renderer, far = Math.hypot(v.at[0] - v.to[0], v.at[1] - v.to[1], v.at[2] - v.to[2]);
    r.setRenderTarget(full); r.render(this.scene, c);
    const l = this.lens.uniforms; l.map.value = full.texture; l.soft.value = null; l.depth.value = full.depthTexture; l.focus.value = far; l.blur.value = v.blur ?? 1;
    this.quad.material = this.sort; r.setRenderTarget(p); r.render(this.flat, c);
    this.quad.material = this.soften;
    const s = this.soften.uniforms, pass = (from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget, x: number, y: number) => { s.map.value = from.texture; s.dir.value.set(x / to.width, y / to.height); r.setRenderTarget(to); r.render(this.flat, c); };
    pass(p, q, 1, 0); pass(q, p, 0, 1); pass(p, q, 1.6, 0); pass(q, p, 0, 1.6);
    l.soft.value = p.texture; this.quad.material = this.lens; r.setRenderTarget(null); r.render(this.flat, c);
  }

  /** The hour. The sun goes first and turns red, then the sky follows, and lamps are left. */
  private light(n: number) {
    const u = this.shared, p = this.pal, dusk = Math.min(1, n * 2), dark = Math.max(0, n * 2 - 1);
    const three = (to: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => { if (n < 0.5) to.lerpVectors(a, b, dusk); else to.lerpVectors(b, c, dark); };
    u.night.value = n; u.sunK.value = Math.pow(1 - Math.min(1, n * 1.7), 1.4);
    three(u.horizon.value, p.d0, p.k0, p.n0); three(u.zenith.value, p.d1, p.k1, p.n1); three(u.middle.value, p.d0.clone().lerp(p.d1, 0.5), p.km, p.n0.clone().lerp(p.n1, 0.5));
    u.steep.value = 4.2 + 9 * Math.min(1, n * 3) * (1 - n); // at dusk the color stays low, just over the hills
    (u.after.value as THREE.Vector3).copy(p.after).multiplyScalar(Math.min(1, n * 3) * Math.pow(Math.max(0, 1 - n * 1.05), 1.3));
    (u.sunCol.value as THREE.Vector3).copy(p.sun).lerp(new THREE.Vector3(1.5, 0.42, 0.16), Math.min(1, n * 1.6));
    (u.skyCol.value as THREE.Vector3).lerpVectors(p.sky, p.shade, Math.min(1, n * 1.15));
  }

  dispose() { this.drop(); this.soften.dispose(); this.lens.dispose(); this.sort.dispose(); this.quad.geometry.dispose(); this.bin.forEach((t) => t.dispose()); this.scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose(); o.material.dispose(); } }); this.renderer.dispose(); }
}
