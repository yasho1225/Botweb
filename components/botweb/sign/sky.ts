import * as THREE from "three";

/** A square of random values that wraps, so clouds cost a few texture reads. */
function noiseTexture() {
  const N = 256, data = new Uint8Array(N * N * 4); let s = 11;
  for (let i = 0; i < data.length; i++) { s = (s * 16807) % 2147483647; data[i] = s & 255; }
  const t = new THREE.DataTexture(data, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

export type SkyUniforms = Record<"uTop" | "uLow" | "uGlow" | "uCloud" | "uShade", { value: THREE.Color }> & { uSun: { value: THREE.Vector3 }; uTime: { value: number }; uStars: { value: number }; uAmount: { value: number }; uNoise: { value: THREE.Texture } };

export function makeSky(sun: { value: THREE.Vector3 }, time: { value: number }) {
  const c = () => ({ value: new THREE.Color() });
  const uniforms: SkyUniforms = { uTop: c(), uLow: c(), uGlow: c(), uCloud: c(), uShade: c(), uSun: sun, uTime: time, uStars: { value: 0 }, uAmount: { value: 1 }, uNoise: { value: noiseTexture() } };
  const mat = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }",
    fragmentShader: `
varying vec3 vDir; uniform vec3 uTop, uLow, uGlow, uCloud, uShade, uSun; uniform float uTime, uStars, uAmount; uniform sampler2D uNoise;
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return texture2D(uNoise, (i + f + .5) / 256.).r; }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 6; i++){ s += a * n(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
float cover(vec2 p){ float big = n(p * .32 + 4.); return smoothstep(.0, .42, fbm(p) - .52 + (big - .5) * .55); }
void main(){
  vec3 d = normalize(vDir); float y = max(d.y, 0.);
  vec3 col = mix(uLow, uTop, 1. - exp(-y * 5.2));
  float s = max(dot(d, uSun), 0.);
  col += uGlow * (pow(s, 5.) * .35 + pow(s, 48.) * .7);
  // Clouds sit on a flat ceiling, so they pack together toward the horizon as real ones do.
  vec2 p = d.xz / (y + .16) * 1.25 + vec2(uTime * .006, 0.) + vec2(5.1, 1.3);
  float a = cover(p) * smoothstep(.015, .16, y) * uAmount;
  if (a > .002) {
    float toward = cover(p + uSun.xz * .16), under = cover(p - d.xz * .1);
    float light = clamp(1. - toward * .62 - under * .22 + (1. - a) * .35, 0., 1.);
    vec3 cl = mix(uShade, uCloud, light) + uGlow * pow(s, 6.) * (1. - a) * .8;
    col = mix(col, cl, a * mix(.75, 1., y));
  }
  if (uStars > .01) { vec2 g = vec2(atan(d.x, d.z) * 90., d.y * 110.), c = floor(g); vec4 r = texture2D(uNoise, (c + .5) / 256.); float o = length(fract(g) - .3 - r.yz * .4); col += uStars * step(.93, r.x) * smoothstep(.13 * r.w + .03, 0., o) * r.w * smoothstep(.03, .3, d.y); }
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat);
  mesh.frustumCulled = false; mesh.renderOrder = -1;
  return { mesh, uniforms };
}
