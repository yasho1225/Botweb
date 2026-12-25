/**
 * A three-ink screen print, made in the browser so the dots are always sharp.
 * Every pixel becomes gold, blue and black on paper, each ink with its own grid of dots.
 * scripts/print.py makes the still versions with the same numbers.
 */

const VERTEX = "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }";

const FRAGMENT = `
precision highp float;
uniform sampler2D picture;
uniform vec2 size, scale, offset;
uniform float cell, ink;
float dots(float cover, float turn, vec2 at) {
  float c = cos(turn), s = sin(turn);
  vec2 g = vec2(at.x * c + at.y * s, at.y * c - at.x * s) / cell * 6.2831853;
  float grid = (cos(g.x) + cos(g.y)) / 4.0 + 0.5;
  float edge = clamp((cover - (1.0 - grid) * 0.96 - 0.02) * cell * 1.1 + 0.5, 0.0, 1.0);
  return cover > 0.97 ? 1.0 : cover < 0.03 ? 0.0 : edge;
}
void main() {
  vec2 at = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec3 c = texture2D(picture, at / size * scale + offset).rgb;
  float high = max(c.r, max(c.g, c.b));
  float gold = clamp((min(c.r, c.g * 1.25) - c.b) / max(high, 0.05) * 1.35, 0.0, 1.0);
  float blue = clamp((c.b - c.r) / max(high, 0.05) * 1.9, 0.0, 1.0);
  float light = mix(high, min(high, c.g / 0.74), gold);
  float black = clamp((0.8 - light) / 0.62, 0.0, 1.0);
  if (black > 0.78) black = 1.0;
  vec3 sheet = vec3(0.953, 0.957, 0.965);
  sheet *= 1.0 - dots(gold * ink, 0.0, at) * (1.0 - vec3(1.0, 0.776, 0.161) / vec3(0.953, 0.957, 0.965));
  sheet *= 1.0 - dots(blue * ink, 1.309, at - vec2(cell * 0.2)) * (1.0 - vec3(0.384, 0.714, 1.0) / vec3(0.953, 0.957, 0.965));
  sheet *= 1.0 - dots(black * ink, 0.7854, at) * 0.93;
  gl_FragColor = vec4(sheet, 1.0);
}`;

/** Returns null when the browser has no WebGL. The still print underneath stays. */
export function createPress(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const size = at("size"), scale = at("scale"), offset = at("offset"), cell = at("cell"), ink = at("ink");
  let loaded: HTMLImageElement | undefined;

  return {
    /** Prints a picture so it covers the canvas. `x` and `y` say which part stays in view, `amount` how much ink there is. */
    print(picture: HTMLImageElement, x = 0.5, y = 0.5, amount = 1) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      if (picture !== loaded) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture); loaded = picture; }
      const s = Math.max(w / picture.naturalWidth, h / picture.naturalHeight);
      const sx = w / (picture.naturalWidth * s), sy = h / (picture.naturalHeight * s);
      gl.uniform2f(size, w, h);
      gl.uniform2f(scale, sx, sy);
      gl.uniform2f(offset, (1 - sx) * x, (1 - sy) * y);
      gl.uniform1f(cell, (window.innerWidth < 700 ? 4 : 5) * ratio);
      gl.uniform1f(ink, amount);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.printed = ""; // Until now the canvas was empty and hidden.
    },
  };
}
