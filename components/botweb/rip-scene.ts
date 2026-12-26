import { LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector2, WebGLRenderer } from "three";

const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uA, uB; uniform vec2 uSize, uFitA, uFitB, uDir; uniform float uP, uSeed;
  varying vec2 vUv;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { float a = 0.0, k = 0.5; for (int i = 0; i < 5; i++) { a += k * noise(p); p = p * 2.03 + 7.1; k *= 0.5; } return a; }
  vec3 pic(sampler2D t, vec2 fit, vec2 px) { vec2 u = px / uSize; u = vec2((u.x - 0.5) * fit.x + 0.5, 1.0 - u.y * fit.y); return texture2D(t, u).rgb; }
  void main() {
    vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uSize;
    vec2 d = normalize(uDir);
    float unit = min(uSize.x, uSize.y);
    float R = unit * 0.085;
    // How far each point lies along the pull, from the corner that comes away first to the last one.
    float lo = min(0.0, d.x * uSize.x) + min(0.0, d.y * uSize.y);
    float hi = max(0.0, d.x * uSize.x) + max(0.0, d.y * uSize.y);
    vec2 side = vec2(-d.y, d.x);
    float along = dot(px, d) - lo, span = hi - lo;
    float across = dot(px, side);
    float front = mix(-R * 1.2, span + R * 6.0, uP) + (fbm(vec2(across / unit * 2.2, uSeed)) - 0.5) * unit * 0.16 * smoothstep(0.0, 0.08, uP) ;
    float x = along - front;
    vec3 under = pic(uB, uFitB, px), top = pic(uA, uFitA, px);
    vec3 col = top;
    if (x < 0.0) {
      // Behind the curl: the next poster, with scraps of the last one still stuck to the wall.
      float age = clamp(-x / (unit * 1.15), 0.0, 1.0);
      float n = fbm(px / unit * vec2(5.0, 6.5) + uSeed * 3.1) + (fbm(px / unit * 34.0) - 0.5) * 0.09;
      float edge = mix(0.62, 1.02, pow(age, 0.8));
      col = under * mix(0.52, 1.0, smoothstep(0.0, R * 3.4, -x));
      float white = smoothstep(edge - 0.034, edge - 0.028, n), scrap = smoothstep(edge, edge + 0.004, n);
      float fall = smoothstep(edge - 0.075, edge - 0.03, fbm((px - vec2(5.0, 8.0)) / unit * vec2(5.0, 6.5) + uSeed * 3.1));
      col *= 1.0 - 0.28 * fall * (1.0 - white) * step(0.001, uP);
      vec3 pulp = vec3(0.95, 0.94, 0.91) * (0.9 + 0.12 * noise(px * 0.55));
      col = mix(col, mix(pulp, top, scrap), white);
    } else {
      // Shade the flat sheet where the loose paper hangs over it.
      col *= mix(0.55, 1.0, smoothstep(0.0, unit * 0.34, x)) ;
      col = mix(top, col, smoothstep(0.0, 0.03, uP));
    }
    // The loose sheet, rolled over a cylinder that travels with the tear.
    float s = -1.0, nz = 1.0;
    if (x > -R && x <= 0.0) { float a = 3.14159 - asin(clamp(-x / R, 0.0, 1.0)); s = a * R; nz = -cos(a); }
    else if (x > 0.0) { s = x + 3.14159 * R; nz = 1.0; }
    if (s > 0.0) {
      float m = front - s;
      vec2 at = px + d * (m - along);
      float ragged = (fbm(vec2(dot(at, side) / unit * 16.0, uSeed + 4.0)) - 0.5) * unit * 0.07;
      vec2 pad = vec2(0.0);
      float inside = min(min(at.x - pad.x, uSize.x - at.x), min(at.y, uSize.y - at.y));
      if (m > ragged && inside > 0.0) {
        vec3 paper = vec3(0.965, 0.95, 0.92) * (0.95 + 0.07 * noise(at * 0.35));
        paper = mix(paper, pic(uA, uFitA, at), 0.09);
        float creases = fbm(at / unit * vec2(2.6, 3.8) + uSeed);
        float lit = x <= 0.0 ? mix(0.6, 1.03, smoothstep(0.0, 1.0, nz)) : mix(1.03, 0.9, smoothstep(0.0, unit * 0.5, x));
        col = paper * lit * (0.93 + 0.12 * creases);
      }
    }
    gl_FragColor = vec4(col, 1.0);
  }`;

const dirs = [[-0.62, 0.78], [0.8, 0.6], [-0.9, -0.42], [0.55, -0.83]];

/** One poster pulled off the wall to show the next. `at` runs from 0 to the last poster and is written by the scroll. */
export class RipScene {
  private r: WebGLRenderer; private scene = new Scene(); private cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private mat: ShaderMaterial; private textures: Texture[] = []; private size = new Vector2(1, 1); private at = 0; private raf = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.r = new WebGLRenderer({ canvas, alpha: true, powerPreference: "low-power" });
    this.mat = new ShaderMaterial({
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader: fragment,
      uniforms: { uA: { value: null }, uB: { value: null }, uSize: { value: this.size }, uFitA: { value: new Vector2(1, 1) }, uFitB: { value: new Vector2(1, 1) }, uDir: { value: new Vector2(1, 0) }, uP: { value: 0 }, uSeed: { value: 0 } },
    });
    this.scene.add(new Mesh(new PlaneGeometry(2, 2), this.mat));
  }
  async load(images: HTMLImageElement[]) {
    await Promise.all(images.map((i) => i.decode().catch(() => {})));
    this.textures.forEach((t) => t.dispose());
    this.textures = images.map((i) => { const t = new Texture(i); t.minFilter = t.magFilter = LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; });
    this.draw();
  }
  resize(w: number, h: number) { this.size.set(w, h); this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); this.r.setSize(w, h, false); this.set(this.at); }
  /** Cover fit, keeping the top of each picture, because that is where a website says its name. */
  private fit(v: Vector2, t: Texture) {
    const i = t.image as HTMLImageElement, a = i.naturalWidth / i.naturalHeight, b = this.size.x / this.size.y;
    if (a > b) v.set(b / a, 1); else v.set(1, a / b);
  }
  set(at: number) { this.at = at; cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => this.draw()); }
  private draw() {
    const n = this.textures.length;
    if (!n) return;
    const i = Math.min(n - 2, Math.floor(this.at)), u = this.mat.uniforms;
    u.uA.value = this.textures[i]; u.uB.value = this.textures[i + 1];
    this.fit(u.uFitA.value, this.textures[i]); this.fit(u.uFitB.value, this.textures[i + 1]);
    u.uP.value = this.at - i; u.uSeed.value = i * 2.7 + 1.3; u.uDir.value.set(...(dirs[i % dirs.length] as [number, number]));
    this.r.render(this.scene, this.cam);
  }
  dispose() { cancelAnimationFrame(this.raf); this.textures.forEach((t) => t.dispose()); this.mat.dispose(); this.r.dispose(); }
}
