/**
 * Minimal WebGL cross-dissolve between cover-fitted images. The incoming picture
 * appears first where it is brightest, as if exposed onto the wall, while the outgoing
 * one is dragged sideways by its own luminance.
 */
const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision mediump float;varying vec2 v;uniform sampler2D a,b;uniform float t;uniform vec2 r,ra,rb;
vec2 fit(vec2 uv,vec2 im){float s=r.x/r.y,i=im.x/im.y;vec2 k=s>i?vec2(1.,i/s):vec2(s/i,1.);return (uv-.5)*k+.5;}
void main(){vec2 uv=vec2(v.x,1.-v.y);vec2 ua=fit(uv,ra),ub=fit(uv,rb);
float lb=texture2D(b,ub).r,la=texture2D(a,ua).r;float w=t*(1.-t)*4.;
vec3 A=texture2D(a,ua+vec2(la*.16*t,0.)).rgb,B=texture2D(b,ub-vec2((1.-lb)*.10*(1.-t),0.)).rgb;
float m=smoothstep(0.,.42,t*1.42-(1.-lb)*1.);vec3 c=mix(A*(1.-t*.55),B,m);c+=w*.22*smoothstep(.35,.0,abs(m-.5))*vec3(1.);gl_FragColor=vec4(c,1.);}`;

export function createBurn(canvas: HTMLCanvasElement, sources: string[]) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = { t: u("t"), r: u("r"), ra: u("ra"), rb: u("rb") };
  gl.uniform1i(u("a"), 0);
  gl.uniform1i(u("b"), 1);

  canvas.addEventListener("webglcontextlost", () => { delete canvas.dataset.ready; });

  let dead = false, from = 0, to = 0, start = 0, raf = 0, t = 1;
  const DURATION = 950;
  const tex = sources.map((src, i) => {
    const o = { tex: gl.createTexture()!, w: 1, h: 1, ready: false };
    const im = new Image();
    im.onload = () => {
      if (dead) return;
      gl.bindTexture(gl.TEXTURE_2D, o.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
      Object.assign(o, { w: im.naturalWidth, h: im.naturalHeight, ready: true });
      if (i === to || i === from) draw();
    };
    im.src = src;
    return o;
  });

  function draw() {
    const A = tex[from].ready ? tex[from] : tex[to], B = tex[to];
    if (!B.ready) return;
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.activeTexture(gl!.TEXTURE0); gl!.bindTexture(gl!.TEXTURE_2D, A.tex);
    gl!.activeTexture(gl!.TEXTURE1); gl!.bindTexture(gl!.TEXTURE_2D, B.tex);
    gl!.uniform1f(U.t, t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    gl!.uniform2f(U.r, canvas.width, canvas.height); gl!.uniform2f(U.ra, A.w, A.h); gl!.uniform2f(U.rb, B.w, B.h);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    canvas.dataset.ready = "";
  }
  const step = (now: number) => {
    t = Math.min(1, (now - start) / DURATION);
    draw();
    if (t < 1) raf = requestAnimationFrame(step);
  };
  const resize = () => { const d = Math.min(1.5, devicePixelRatio); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; draw(); };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  return {
    show(i: number, instant = false) {
      if (i === to) return;
      // Interrupting mid-burn starts from whichever picture currently dominates.
      from = t > 0.45 ? to : from; to = i; start = performance.now();
      cancelAnimationFrame(raf);
      if (instant) { t = 1; draw(); } else { t = 0; raf = requestAnimationFrame(step); }
    },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); tex.forEach((x) => gl.deleteTexture(x.tex)); gl.deleteProgram(prog); },
  };
}
