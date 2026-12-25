import { toHorizon } from "./astro";

/** 5,044 real stars, a Milky Way where it belongs, and a made-up town that can be turned down. */
export type Figures = { lines: number[][]; names: [string, number, number][]; stars: [string, number, number][] };
export type View = { time: number; az: number; alt: number; fov: number; level: number; town: number };

const D = Math.PI / 180;
const dir = (ra: number, de: number) => [Math.cos(de * D) * Math.cos(ra * D), Math.cos(de * D) * Math.sin(ra * D), Math.sin(de * D)];

const QUAD = `#version 300 es
void main(){ gl_Position = vec4(vec2((gl_VertexID<<1)&2, gl_VertexID&2)*2.-1., 0., 1.); }`;
const SKY = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform mat3 uHor; uniform vec3 uF, uR, uU; uniform float uZoom, uLevel, uTown, uAz;
out vec4 o;
float h3(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n3(p); p=p*2.03+7.1; a*=.5; } return s; }
float h1(float n){ return fract(sin(n)*43758.5453); }
float n1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
float ridge(float x, float s){ return n1(x*1.1+s)*.6 + n1(x*2.7+s*2.)*.27 + n1(x*7.+s)*.09; }
float pines(float x){ float c = x*95.; float i = floor(c), f = abs(fract(c)-.5)*2.; float t = h1(i*1.7); return (1.-f)*(.35+.65*t)*step(.25,h1(i+4.)); }
void main(){
  vec2 p = (gl_FragCoord.xy*2.-uRes)/uRes.y / uZoom;
  float r2 = dot(p,p);
  vec3 d = uF*(4.-r2)/(4.+r2) + (uR*p.x+uU*p.y)*4./(4.+r2);
  float alt = asin(clamp(d.z,-1.,1.));
  vec3 eq = d*uHor;                       // transpose: horizon back to the celestial sphere
  float up = clamp(alt/1.5708,0.,1.);
  vec3 dark = mix(vec3(.018,.050,.150), vec3(.004,.009,.042), pow(up,.5));
  vec3 lit  = mix(vec3(.86,.30,.055), vec3(.075,.040,.120), pow(up,.40));
  float L = uLevel*uTown;
  // the galaxy
  vec3 ngp = vec3(-.86767,-.19805,.45594), gc = vec3(-.05488,-.87344,-.48384);
  float b = asin(clamp(dot(eq,ngp),-1.,1.)), g = dot(eq,gc);
  float warp = fbm(eq*3.2);
  float band = exp(-pow((b+(warp-.5)*.12)/(.15+.07*smoothstep(-.2,1.,g)),2.));
  float dust = smoothstep(.36,.72,fbm(eq*7.+3.)) * exp(-pow(b/.075,2.));
  float mw = band*(.62+.7*smoothstep(-.4,1.,g))*(.45+.95*fbm(eq*11.))*(1.-.72*dust);
  vec3 milk = mix(vec3(.30,.38,.62), vec3(.75,.62,.52), smoothstep(-.1,.9,g));
  vec3 c = mix(dark, lit, L*.92);
  c += milk*mw*.40*pow(1.-L,3.);
  c += vec3(.0,.016,.03)*exp(-pow((alt-.16)/.12,2.))*(1.-L);        // airglow
  c += vec3(1.,.52,.2)*exp(-alt*alt*22.)*L*.55*(1.+.25*sin(p.x*2.));
  // hills
  float x = mod(atan(d.y,d.x)+.4,6.28319)*3.1;
  float far = -.012+.085*ridge(x*1.4,3.), near = -.085+.085*ridge(x*.9,19.)+.012*pines(x);
  float w = 1.5/uRes.y;
  vec3 fc = mix(vec3(.014,.022,.05), vec3(.30,.15,.10), L*.75), nc = mix(vec3(.004,.007,.018), vec3(.055,.03,.035), L*.8);
  fc += vec3(.9,.45,.16)*L*.22*exp(-pow((alt+.02)/.05,2.));
  c = mix(c, fc, uTown*smoothstep(far+w,far-w,alt));
  c = mix(c, nc, uTown*smoothstep(near+w,near-w,alt));
  c = mix(c, vec3(.006,.010,.022), (1.-uTown)*smoothstep(w,-w,alt));
  c = 1.-exp(-c*1.7);
  c = pow(c, vec3(1./1.75));
  c += (h1(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))-.5)/170.;
  o = vec4(c,1.);
}`;
const STARV = `#version 300 es
precision highp float;
layout(location=0) in vec4 aS; // direction, magnitude
layout(location=1) in float aBv;
uniform mat3 uHor; uniform vec3 uF, uR, uU; uniform vec2 uRes; uniform float uZoom, uLimit, uPx, uT, uTown;
out vec3 vC; out float vA; out float vBig;
void main(){
  vec3 h = vec3(dot(vec3(uHor[0][0],uHor[1][0],uHor[2][0]),aS.xyz), dot(vec3(uHor[0][1],uHor[1][1],uHor[2][1]),aS.xyz), dot(vec3(uHor[0][2],uHor[1][2],uHor[2][2]),aS.xyz));
  float c = dot(h,uF);
  vec2 p = vec2(dot(h,uR),dot(h,uU))*2./(1.+c)*uZoom;
  gl_Position = vec4(p.x*uRes.y/uRes.x, p.y, 0., 1.);
  float over = uLimit - aS.w;
  float low = uTown*.055; float ex = smoothstep(low,low+.12,h.z);
  vA = clamp(over*.9,0.,1.)*(.5+.5*clamp((6.6-aS.w)/4.,0.,1.))*mix(.35,1.,ex);
  float tw = 1.+.22*(1.-ex)*sin(uT*(3.+aBv*5.)+aS.x*900.);
  vA *= tw;
  float s = 1.95 + pow(max(0.,5.2-aS.w),1.55)*.95*clamp(over*.35+.3,0.,1.);
  vBig = s;
  gl_PointSize = (h.z < low || c < -.6 || vA <= 0.) ? 0. : max(2.,s*2.4)*uPx;
  float t = clamp((aBv+.2)/1.9,0.,1.);
  vC = t < .35 ? mix(vec3(.62,.75,1.),vec3(1.),t/.35) : mix(vec3(1.),vec3(1.,.66,.36),(t-.35)/.65);
}`;
const STARF = `#version 300 es
precision highp float;
in vec3 vC; in float vA; in float vBig; out vec4 o;
void main(){
  vec2 q = gl_PointCoord*2.-1.; float r = length(q);
  float core = exp(-r*r*(vBig>5.?16.:5.5)), halo = vBig>5. ? exp(-r*3.4)*.28*(1.-r) : 0.;
  float a = max(0.,core+halo)*vA*smoothstep(1.,.8,r);
  o = vec4(mix(vC,vec3(1.),core*.55)*a, 0.);
}`;
const LAMPV = `#version 300 es
precision highp float;
layout(location=0) in vec4 aL; // azimuth, altitude, size, when it goes off
layout(location=1) in float aK;
uniform vec3 uF, uR, uU; uniform vec2 uRes; uniform float uZoom, uLevel, uPx;
out vec3 vC; out float vA;
void main(){
  vec3 h = vec3(cos(aL.y)*cos(aL.x), cos(aL.y)*sin(aL.x), sin(aL.y));
  vec2 p = vec2(dot(h,uR),dot(h,uU))*2./(1.+dot(h,uF))*uZoom;
  gl_Position = vec4(p.x*uRes.y/uRes.x, p.y, 0., 1.);
  vA = smoothstep(aL.w-.05,aL.w+.03,uLevel);
  gl_PointSize = vA > 0. ? aL.z*uPx*(1.+uLevel*.6) : 0.;
  vC = aK < .72 ? vec3(1.,.62,.25) : aK < .9 ? vec3(1.,.86,.62) : vec3(.72,.86,1.);
}`;
const LAMPF = `#version 300 es
precision highp float;
in vec3 vC; in float vA; out vec4 o;
void main(){ float r = length(gl_PointCoord*2.-1.); float c = exp(-r*r*95.)*1.5, g = exp(-r*5.2)*.34*max(0.,1.-r); o = vec4((mix(vC,vec3(1.),min(1.,c))*c+vC*g)*vA, 0.); }`;

export class Sky {
  private gl: WebGL2RenderingContext;
  private p: Record<"sky" | "star" | "lamp", WebGLProgram>;
  private u = new Map<string, WebGLUniformLocation | null>();
  private starVao: WebGLVertexArrayObject; private lampVao: WebGLVertexArrayObject; private none: WebGLVertexArrayObject;
  private n = 0; private lamps = 0;
  private W = 1; private H = 1; private dpr = 1;
  /** Directions and magnitudes, brightest first, for counting and for finding what was tapped. */
  dirs = new Float32Array(0); mags = new Float32Array(0);

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    const make = (v: string, f: string) => {
      const pr = gl.createProgram()!;
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
        const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
        gl.attachShader(pr, sh);
      }
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) ?? "link");
      return pr;
    };
    this.p = { sky: make(QUAD, SKY), star: make(STARV, STARF), lamp: make(LAMPV, LAMPF) };
    this.none = gl.createVertexArray()!; this.starVao = gl.createVertexArray()!; this.lampVao = gl.createVertexArray()!;
    this.town();
  }

  async load(url: string) {
    const v = new DataView(await (await fetch(url)).arrayBuffer());
    const n = (this.n = v.byteLength / 8), a = new Float32Array(n * 5);
    this.dirs = new Float32Array(n * 3); this.mags = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = dir((v.getInt16(i * 8, true) / 32767) * 180, (v.getInt16(i * 8 + 2, true) / 32767) * 90);
      a.set([x, y, z, v.getInt16(i * 8 + 4, true) / 1000, v.getInt16(i * 8 + 6, true) / 1000], i * 5);
      this.dirs.set([x, y, z], i * 3); this.mags[i] = a[i * 5 + 3];
    }
    this.fill(this.starVao, a);
  }

  private fill(vao: WebGLVertexArrayObject, a: Float32Array) {
    const gl = this.gl;
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
    gl.bindVertexArray(null);
  }

  /** Streets, windows and one bad parking lot, strung along the valley. */
  private town() {
    let s = 12345;
    const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const a: number[] = [];
    for (let i = 0; i < 620; i++) {
      const middle = R() < 0.62, az = middle ? 2.98 + (R() + R() + R() - 1.5) * 0.4 : R() * 6.283;
      const depth = R() ** 1.7, alt = -0.012 - depth * (middle ? 0.075 : 0.05);
      const big = R() < 0.08;
      a.push(az, alt, (big ? 95 : 16 + R() * 26) * (0.6 + depth), 0.03 + R() * 0.92, R());
    }
    for (let i = 0; i < 26; i++) a.push(3.2 + (i % 13) * 0.011, -0.052 - Math.floor(i / 13) * 0.012, 46, 0.55 + R() * 0.03, 0.95);
    this.lamps = a.length / 5;
    this.fill(this.lampVao, new Float32Array(a));
  }

  resize(w: number, h: number) {
    this.W = w; this.H = h; this.dpr = Math.min(devicePixelRatio || 1, w > 1100 ? 1.5 : 2);
    this.canvas.width = Math.round(w * this.dpr); this.canvas.height = Math.round(h * this.dpr);
  }

  private at(pr: WebGLProgram, name: string) {
    const k = `${Object.values(this.p).indexOf(pr)}${name}`;
    if (!this.u.has(k)) this.u.set(k, this.gl.getUniformLocation(pr, name));
    return this.u.get(k)!;
  }

  basis(v: View) {
    const a = v.az * D, h = v.alt * D;
    return { f: [Math.cos(h) * Math.cos(a), Math.cos(h) * Math.sin(a), Math.sin(h)], r: [-Math.sin(a), Math.cos(a), 0], u: [-Math.sin(h) * Math.cos(a), -Math.sin(h) * Math.sin(a), Math.cos(h)], zoom: 1 / (2 * Math.tan((v.fov * D) / 4)) };
  }

  /** Where a direction in the sky lands on screen, in CSS pixels, or null behind you or below ground. */
  project(eq: ArrayLike<number>, v: View): [number, number] | null {
    const m = toHorizon(v.time), b = this.basis(v);
    const h = m.map((r) => r[0] * eq[0] + r[1] * eq[1] + r[2] * eq[2]);
    const dot = (q: number[]) => q[0] * h[0] + q[1] * h[1] + q[2] * h[2];
    const c = dot(b.f);
    if (h[2] < 0 || c < -0.3) return null;
    const k = (2 / (1 + c)) * b.zoom * (this.H / 2);
    return [this.W / 2 + dot(b.r) * k, this.H / 2 - dot(b.u) * k];
  }

  /** Stars above the horizon, all of them and those bright enough to see. */
  count(time: number, limit: number) {
    const u = toHorizon(time)[2], d = this.dirs;
    let all = 0, seen = 0;
    for (let i = 0; i < this.n; i++) if (d[i * 3] * u[0] + d[i * 3 + 1] * u[1] + d[i * 3 + 2] * u[2] > 0.05) { all++; if (this.mags[i] < limit) seen++; }
    return { all, seen };
  }

  /** Draws part of the window only when `cut` gives a left and right edge, from 0 to 1. */
  draw(v: View, limit: number, t = 0, cut?: [number, number]) {
    const { gl, p } = this, m = toHorizon(v.time), b = this.basis(v);
    // Column-major, so that `d * uHor` in the shader turns the horizon back into the celestial sphere.
    const mat = [m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]];
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (cut) { gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(cut[0] * this.canvas.width), 0, Math.ceil((cut[1] - cut[0]) * this.canvas.width), this.canvas.height); } else gl.disable(gl.SCISSOR_TEST);
    const common = (pr: WebGLProgram) => {
      gl.useProgram(pr);
      gl.uniform2f(this.at(pr, "uRes"), this.canvas.width, this.canvas.height);
      gl.uniformMatrix3fv(this.at(pr, "uHor"), false, mat);
      gl.uniform3fv(this.at(pr, "uF"), b.f); gl.uniform3fv(this.at(pr, "uR"), b.r); gl.uniform3fv(this.at(pr, "uU"), b.u);
      gl.uniform1f(this.at(pr, "uZoom"), b.zoom); gl.uniform1f(this.at(pr, "uLevel"), v.level); gl.uniform1f(this.at(pr, "uTown"), v.town);
      gl.uniform1f(this.at(pr, "uPx"), this.dpr); gl.uniform1f(this.at(pr, "uLimit"), limit); gl.uniform1f(this.at(pr, "uT"), t);
    };
    gl.disable(gl.BLEND); common(p.sky); gl.bindVertexArray(this.none); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    if (this.n) { common(p.star); gl.bindVertexArray(this.starVao); gl.drawArrays(gl.POINTS, 0, this.n); }
    if (v.town > 0.5) { common(p.lamp); gl.bindVertexArray(this.lampVao); gl.drawArrays(gl.POINTS, 0, this.lamps); }
  }

}
