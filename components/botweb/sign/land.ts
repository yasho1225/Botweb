import * as THREE from "three";

const ease = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** One broad hill with a level crest for the sign to stand on. */
export function ground(x: number, z: number) {
  const dx = Math.max(0, Math.abs(x) - 9) / 30, dz = (z > 0 ? Math.max(0, z - 1.5) : Math.max(0, -z - 5)) / 20;
  const hill = 3.5 * Math.exp(-(dx * dx + dz * dz));
  const rough = Math.sin(x * 0.31 + z * 0.17) * 0.12 + Math.sin(x * 0.13 - z * 0.41 + 2) * 0.14 + Math.sin(x * 0.9 + z * 0.7) * 0.03;
  return hill + rough * (0.35 + ease(1, 9, Math.hypot(x * 0.4, z)));
}

export type LandUniforms = { uTime: { value: number }; uSun: { value: THREE.Vector3 }; uBack: { value: number }; uLit: { value: THREE.Color }; uRoot: { value: THREE.Color }; uTip: { value: THREE.Color } };

/** The soil under the stalks, colored to match them so thin places never show. */
export function makeGround(u: LandUniforms) {
  const geo = new THREE.PlaneGeometry(1, 1, 170, 170).rotateX(-Math.PI / 2), p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    // Fine squares near the sign, coarse ones toward the horizon.
    const x = Math.sign(p.getX(i)) * Math.pow(Math.abs(p.getX(i)) * 2, 2.6) * 420, z = Math.sign(p.getZ(i)) * Math.pow(Math.abs(p.getZ(i)) * 2, 2.6) * 420;
    p.setXYZ(i, x, ground(x, z) - 0.02, z);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial();
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vAt; uniform vec3 uLit, uRoot, uTip;
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float d = length(cameraPosition - vAt);
float n = n2(vAt.xz * 1.7) * .5 + n2(vAt.xz * 7.) * .3 + n2(vAt.xz * vec2(38., 11.)) * .35;
float field = n2(vAt.xz * .035 + 3.) ;
vec3 far = mix(uLit, uTip, .25) * mix(.62, 1.05, field);
diffuseColor.rgb = mix(uRoot * (.55 + n * .7), far * (.72 + n * .36), smoothstep(5., 26., d));`);
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

export type Shot = { az: number; dist: number };

/** Barley. Most stalks stand where a camera will be, thick up close and thin far off. */
export function makeBarley(count: number, shots: Shot[], halfFov: number, u: LandUniforms) {
  const STEPS = [0, 0.3, 0.58, 0.68, 0.74, 0.82, 0.91, 1], LEVELS = STEPS.length, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i < LEVELS; i++) { const t = STEPS[i]; pos.push(-1, t, 0, 1, t, 0); if (i) { const a = i * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geo.setIndex(idx);
  const at = new Float32Array(count * 4), look = new Float32Array(count * 4);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < count; i++) {
    const s = shots[Math.floor(rnd() * shots.length)], cx = Math.sin(s.az) * s.dist, cz = Math.cos(s.az) * s.dist;
    // Even steps in log distance give every part of the picture about the same number of stalks.
    const d = 1.5 * Math.pow((s.dist + 16) / 1.5, Math.pow(rnd(), 0.8)), side = (rnd() * 2 - 1) * Math.min(1.35, halfFov * 1.25);
    const a = s.az + Math.PI + side, jitter = 0.35 * Math.min(1, d / 4);
    const x = cx + Math.sin(a) * d + (rnd() - 0.5) * jitter, z = cz + Math.cos(a) * d + (rnd() - 0.5) * jitter;
    const clump = 0.5 + 0.5 * Math.sin(x * 1.3 + Math.sin(z * 1.1) * 2) * Math.sin(z * 0.9 + 1);
    at.set([x, ground(x, z), z, rnd() * Math.PI * 2], i * 4);
    look.set([0.42 + clump * 0.3 + rnd() * 0.34, rnd(), rnd(), 0.8 + rnd() * 0.4], i * 4);
  }
  geo.setAttribute("aAt", new THREE.InstancedBufferAttribute(at, 4));
  geo.setAttribute("aLook", new THREE.InstancedBufferAttribute(look, 4));
  geo.instanceCount = count;

  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
attribute vec4 aAt, aLook; uniform float uTime; varying float vT, vHue, vEar; varying vec3 vWhere;`)
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(vec3(sin(aAt.w) * .35, 1., cos(aAt.w) * .35));")
      .replace("#include <begin_vertex>", `
float t = position.y, tall = aLook.x, ear = step(.42, aLook.y);
float eyeAt = length(cameraPosition - aAt.xyz);
float earAt = smoothstep(.6, .72, t) * (1. - smoothstep(.76, 1., t) * .9);
// Stalks stay thin up close and never fall below a pixel or so far away.
float wide = mix(1. - t * .85, .32 + earAt * 1.15, ear) * aLook.w * (.0036 + eyeAt * .0008);
tall *= mix(.45, 1., smoothstep(1., 5., eyeAt));
// A slow gust crosses the hill, with a quicker shiver on top.
float gust = sin(aAt.x * .22 + aAt.z * .13 - uTime * 1.1) * .5 + .5; gust *= gust;
float bend = (.04 + aLook.z * .34) * t * t + (gust * .34 + sin(uTime * 3.1 + aLook.y * 40. + aAt.x) * .035) * t * t;
vec2 lean = normalize(vec2(1., .25) + vec2(sin(aAt.w), cos(aAt.w)) * 1.1);
vec3 toEye = normalize(cameraPosition - aAt.xyz); vec3 across = normalize(vec3(toEye.z, 0., -toEye.x) + vec3(sin(aAt.w), 0., cos(aAt.w)) * .45);
vec3 transformed = aAt.xyz + across * position.x * wide * step(.9, eyeAt);
transformed.xz += lean * bend * tall; transformed.y += tall * t * (1. - bend * .35) - .03;
vT = t; vHue = aLook.z; vEar = ear * earAt; vWhere = transformed;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vT, vHue, vEar; varying vec3 vWhere; uniform vec3 uLit, uRoot, uTip, uSun; uniform float uBack;")
      .replace("#include <color_fragment>", `#include <color_fragment>
vec3 stalk = mix(uRoot, uLit, smoothstep(.05, .75, vT)); stalk = mix(stalk, uTip, max(vEar * .8, smoothstep(.7, 1., vT) * .6));
diffuseColor.rgb = stalk * (.74 + vHue * .5);`)
      // Light through the ears when the camera looks toward the sun.
      .replace("#include <opaque_fragment>", `float through = pow(max(dot(normalize(vWhere - cameraPosition), uSun), 0.), 5.) * uBack * smoothstep(.3, 1., vT);
outgoingLight += vec3(1.25, .78, .42) * uTip * through;
#include <opaque_fragment>`);
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.receiveShadow = true;
  return mesh;
}

/** Three ridges, each paler than the last. */
export function makeRidges() {
  const g = new THREE.Group();
  [[150, 17, 0.55, 1], [230, 30, 0.72, 5], [340, 50, 0.86, 9]].forEach(([r, h, haze, s]) => {
    const pos: number[] = [], idx: number[] = [], N = 240;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2, y = h * (0.42 + 0.3 * Math.sin(a * 3 + s) * Math.sin(a * 2 + s * 2) + 0.16 * Math.sin(a * 11 + s) + 0.05 * Math.sin(a * 37 + s * 3) + 0.02 * Math.sin(a * 90));
      pos.push(Math.sin(a) * r, -14, Math.cos(a) * r, Math.sin(a) * r, y, Math.cos(a) * r);
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }));
    m.userData.haze = haze; g.add(m);
  });
  return g;
}
