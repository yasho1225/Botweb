/**
 * Sunlight on a painted wall, drawn in one WebGL2 pass.
 * A 2D canvas holds the shapes the sun shines through (`paint`). The shader slants them across the wall, softens their
 * edges, moves leaf shadows over them and lets a little of the light bounce onto the paint around it.
 */
export type RGB = [number, number, number];
export type WallColors = { shade: RGB; lit: RGB; rim: RGB };
export type WallState = { flood: number; focus: number; slant: number; slide: number; leaf: number; sunX: number; sunY: number; power: number };

const VERT = "#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
const FRAG = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D mask,leaf,grain;uniform vec2 r,sun,origin;uniform float t,flood,focus,slant,slide,leaves,power;uniform vec3 shade,lit,rim;
float opening(vec2 q,float b){
  // Eight taps on a small disc, over a mip level chosen to match, read as one soft edge.
  float s=0.,lod=max(0.,log2(b*float(textureSize(mask,0).x)*1.1));
  for(int i=0;i<8;i++){float a=float(i)*2.399963;s+=textureLod(mask,q+vec2(cos(a),sin(a)*r.x/r.y)*b*sqrt((float(i)+.5)/8.),lod).r;}
  return s/8.;
}
float leafy(vec2 q,float b,float lod){float s=0.;for(int i=0;i<6;i++){float a=float(i)*2.399963;s+=textureLod(leaf,q+vec2(cos(a),sin(a))*b*sqrt((float(i)+.5)/6.),lod).r;}return s/6.;}
void main(){
  float asp=r.x/r.y;vec2 q=v;q.x+=(v.y-.5)*slant/asp+slide+sun.x*.006;q.y+=sun.y*.005;
  // Edges soften the further the light has to travel down the wall.
  float m=opening(q,.0006+focus+.0009*v.y);
  float inside=step(0.,q.x)*step(q.x,1.);m*=inside;
  vec2 w=vec2(v.x*asp,v.y);
  vec2 sway=vec2(sin(t*.55+w.y*2.1)+.5*sin(t*1.27+w.x*3.),cos(t*.43+w.x*1.7)*.6)*.009;
  vec2 lp=vec2((v.x-1.)*asp,v.y)*.80+vec2(.965,.0)+sway-sun*vec2(.030,.022);
  vec2 lp2=lp*1.28+vec2(-.36,-.06)+sway*1.4-sun*vec2(.02,.014);
  float l=leafy(lp,.0045,2.)*step(0.,lp.x)*step(lp.y,1.);
  float l2=leafy(lp2,.017,3.6)*step(0.,lp2.x)*step(lp2.y,1.);
  float leafShade=1.-clamp(l*.62+l2*.42,0.,.78)*leaves;
  // Scrolling opens the shutters: light spreads from the pane until the wall is all sun.
  float d=length((v-origin)*vec2(asp,1.));float front=flood*(1.35+asp*.75);
  float open=smoothstep(front,front-.34,d+.05*sin(v.x*9.+v.y*5.))*step(.001,flood);
  float light=max(m,open)*mix(leafShade,1.,smoothstep(.55,.95,flood))*power;
  vec3 g=texture(grain,w*1.15).rgb;float relief=(g.r-.5)*2.;float speck=g.b-.5;
  float bounce=textureLod(mask,q,6.6).r*power;
  vec3 dark=shade*(1.+relief*.10+speck*.05)*(.80+.30*(1.-v.y)*.6+.18*v.x)+lit*bounce*.115;
  vec3 sunny=lit*(1.+relief*.055*(1.-flood)+speck*.02*(1.-flood));
  float edge=light*(1.-light)*4.;
  vec3 c=mix(dark,sunny,light);c=mix(c,rim,edge*edge*.42*(1.-smoothstep(.8,1.,flood)));
  c=mix(c,lit,smoothstep(.86,1.,flood)*power);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  o=vec4(c,1.);
}`;

/** An olive branch as a shadow: narrow paired leaves on arcing stems. */
function drawLeaves() {
  const c = document.createElement("canvas"); c.width = c.height = 1024;
  const x = c.getContext("2d")!; x.fillStyle = "#000"; x.fillRect(0, 0, 1024, 1024); x.fillStyle = x.strokeStyle = "#fff"; x.lineCap = "round";
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const stem = (px: number, py: number, a: number, len: number, bend: number, size: number) => {
    const n = Math.round(len / (size * 0.42)); let X = px, Y = py;
    for (let i = 0; i < n; i++) {
      const k = i / n, dir = a + bend * k; const nx = X + Math.cos(dir) * (len / n), ny = Y + Math.sin(dir) * (len / n);
      x.lineWidth = 7 * (1 - k) + 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(nx, ny); x.stroke();
      for (const side of [-1, 1]) {
        if (rnd() < 0.16) continue;
        const la = dir + side * (0.62 + rnd() * 0.5), L = size * (0.75 + rnd() * 0.5) * (1 - k * 0.45), W = L * (0.12 + rnd() * 0.07);
        const ex = nx + Math.cos(la) * L, ey = ny + Math.sin(la) * L, mx = (nx + ex) / 2, my = (ny + ey) / 2, ox = -Math.sin(la) * W, oy = Math.cos(la) * W;
        x.beginPath(); x.moveTo(nx, ny); x.quadraticCurveTo(mx + ox, my + oy, ex, ey); x.quadraticCurveTo(mx - ox, my - oy, nx, ny); x.fill();
      }
      X = nx; Y = ny;
    }
  };
  stem(1040, 40, 2.72, 760, -0.5, 118); stem(1040, 190, 2.5, 640, 0.35, 104); stem(960, -20, 2.1, 560, 0.5, 100); stem(1040, 420, 2.75, 420, -0.4, 92); stem(700, -20, 1.9, 330, 0.4, 84);
  return c;
}

/** Hand-trowelled plaster: broad soft undulation with finer drag marks on top. */
function drawGrain() {
  const N = 256, a = new Float32Array(N * N); let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [cells, amp, sx] of [[5, 1, 1], [11, 0.62, 2], [26, 0.4, 1], [64, 0.28, 2]] as const) {
    const gx = cells, gy = cells * sx, g = Float32Array.from({ length: gx * gy }, rnd);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x / N) * gx, w = (y / N) * gy, i = Math.floor(u), j = Math.floor(w), f = u - i, h = w - j, F = f * f * (3 - 2 * f), H = h * h * (3 - 2 * h);
      const q = (m: number, n: number) => g[(n % gy) * gx + (m % gx)];
      a[y * N + x] += amp * ((q(i, j) * (1 - F) + q(i + 1, j) * F) * (1 - H) + (q(i, j + 1) * (1 - F) + q(i + 1, j + 1) * F) * H);
    }
  }
  const d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const h = a[y * N + x], e = a[((y + 2) % N) * N + ((x + N - 2) % N)], k = (y * N + x) * 4;
    d[k] = Math.max(0, Math.min(255, 128 + (h - e) * 330)); d[k + 1] = h * 110; d[k + 2] = rnd() * 255; d[k + 3] = 255;
  }
  return { N, d };
}

export function createWall(canvas: HTMLCanvasElement, colors: WallColors, start: Partial<WallState> = {}) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const x = gl.createShader(type)!; gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const prog = gl.createProgram()!; gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(["mask", "leaf", "grain", "r", "sun", "origin", "t", "flood", "focus", "slant", "slide", "leaves", "power", "shade", "lit", "rim"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const made: WebGLTexture[] = [];
  const texture = (unit: number, wrap: number) => { const x = gl.createTexture()!; made.push(x); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return x; };
  texture(0, gl.CLAMP_TO_EDGE);
  texture(1, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, drawLeaves()); gl.generateMipmap(gl.TEXTURE_2D);
  const g = drawGrain(); texture(2, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, g.N, g.N, 0, gl.RGBA, gl.UNSIGNED_BYTE, g.d); gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(U.mask, 0); gl.uniform1i(U.leaf, 1); gl.uniform1i(U.grain, 2);

  const state: WallState = { flood: 0, focus: 0, slant: 0, slide: 0, leaf: 1, sunX: 0, sunY: 0, power: 1, ...start };
  const origin = { x: 0.7, y: 0.75 };
  const col = { ...colors };
  const cut = document.createElement("canvas"), pen = cut.getContext("2d")!;
  let W = 0, H = 0, scale = 1;

  return {
    state, origin, colors: col,
    /** Redraws what the sun shines through. `draw` works in CSS pixels, white on black. */
    paint(draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) {
      W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
      const dpr = Math.min(devicePixelRatio, W < 800 ? 2 : 1.5, 2200 / W); scale = dpr;
      const w = Math.round(W * dpr), h = Math.round(H * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      cut.width = w; cut.height = h; pen.setTransform(scale, 0, 0, scale, 0, 0); pen.fillStyle = "#000"; pen.fillRect(0, 0, W, H); pen.fillStyle = "#fff"; draw(pen, W, H);
      gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, cut); gl.generateMipmap(gl.TEXTURE_2D);
    },
    render(time: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.r, canvas.width, canvas.height); gl.uniform2f(U.sun, state.sunX, state.sunY); gl.uniform2f(U.origin, origin.x, origin.y);
      gl.uniform1f(U.t, time); gl.uniform1f(U.flood, state.flood); gl.uniform1f(U.focus, state.focus); gl.uniform1f(U.slant, state.slant); gl.uniform1f(U.slide, state.slide); gl.uniform1f(U.leaves, state.leaf); gl.uniform1f(U.power, state.power);
      gl.uniform3fv(U.shade, col.shade); gl.uniform3fv(U.lit, col.lit); gl.uniform3fv(U.rim, col.rim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() { made.forEach((x) => gl.deleteTexture(x)); gl.deleteProgram(prog); },
  };
}
export type Wall = NonNullable<ReturnType<typeof createWall>>;

export const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB;

/** Draws an element's text exactly where the browser laid it out, line by line. */
export function paintText(x: CanvasRenderingContext2D, el: HTMLElement, box: DOMRect) {
  const cs = getComputedStyle(el);
  x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing; x.textBaseline = "alphabetic";
  for (const line of el.querySelectorAll<HTMLElement>("[data-line]")) {
    const b = line.getBoundingClientRect(), m = x.measureText(line.textContent!), h = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    x.fillText(line.textContent!, b.left - box.left, b.top - box.top + (b.height - h) / 2 + m.fontBoundingBoxAscent);
  }
}
