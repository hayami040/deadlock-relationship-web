import { VERT, FRAG } from './shaders.js';
const compile = (gl, t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
// 所有关系线放进一块显存，一次画完；每条线的亮暗写在一张小贴图里，每帧只更新贴图
export class Threads {
  constructor(canvas, edges) {
    this.c = canvas; const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('这个浏览器不支持 WebGL2');
    const p = this.p = gl.createProgram(); gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    this.u = Object.fromEntries(['u_cam', 'u_ctr', 'u_vp', 'u_meta', 'u_state', 'u_pass', 'u_time', 'u_k0'].map(n => [n, gl.getUniformLocation(p, n)]));
    this.setEdges(edges); gl.enable(gl.BLEND);
  }
  setEdges(edges) {
    const gl = this.gl; this.edges = edges; const n = edges.length; let V = 0, I = 0; for (const e of edges) { V += e.path.n * 2; I += (e.path.n - 1) * 6; }
    const pos = new Float32Array(V * 7), idx = new Uint32Array(I); let v = 0, q = 0;
    edges.forEach((e, ei) => { const P = e.path.p, m = e.path.n; let s = 0; for (let i = 0; i < m; i++) {
      const x = P[i * 2], y = P[i * 2 + 1], x0 = P[Math.max(0, i - 1) * 2], y0 = P[Math.max(0, i - 1) * 2 + 1], x1 = P[Math.min(m - 1, i + 1) * 2], y1 = P[Math.min(m - 1, i + 1) * 2 + 1];
      if (i) s += Math.hypot(x - x0, y - y0); const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
      for (const sd of [-1, 1]) { const o = v * 7; pos[o] = x; pos[o + 1] = y; pos[o + 2] = nx; pos[o + 3] = ny; pos[o + 4] = s; pos[o + 5] = sd; pos[o + 6] = ei; v++; }
      if (i < m - 1) { const b = v - 2; idx.set([b, b + 1, b + 2, b + 2, b + 1, b + 3], q); q += 6; } } });
    this.n = I; if (this.vao) gl.deleteVertexArray(this.vao); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
    [[0, 2, 0], [1, 2, 8], [2, 3, 16]].forEach(([l, c, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 28, o); });
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
    const tex = (w, h, data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
    const meta = new Float32Array(n * 8); edges.forEach((e, i) => { meta.set([e.type, e.weight, e.path.len, e.seed ?? (i * .618) % 1], i * 4); const d = e.dir === 0 ? 0 : e.dir > 0 ? 1 : 2; meta.set([...e.color, e.implied ? -(d === 0 ? 3 : d) : d], (n + i) * 4); });
    this.meta = tex(n, 2, meta); this.state = new Float32Array(n * 4); this.stTex = tex(n, 1, this.state);
  }
  resize(w, h, dpr) { this.dpr = dpr; this.vw = w; this.vh = h; const W = Math.round(w * dpr), H = Math.round(h * dpr); if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; } }
  draw(cam, time) {
    const gl = this.gl, u = this.u; gl.viewport(0, 0, this.c.width, this.c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(this.p); gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.meta); gl.uniform1i(u.u_meta, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.stTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.edges.length, 1, gl.RGBA, gl.FLOAT, this.state); gl.uniform1i(u.u_state, 1);
    const d = this.dpr; gl.uniform3f(u.u_cam, cam.x, cam.y, cam.k * d); gl.uniform2f(u.u_ctr, cam.cx * d, cam.cy * d); gl.uniform2f(u.u_vp, this.c.width, this.c.height); gl.uniform1f(u.u_time, time); gl.uniform1f(u.u_k0, cam.fitK() * d);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const pass of this.lit ? [0, 1, 2] : [0]) { gl.uniform1i(u.u_pass, pass); if (pass === 1) gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_INT, 0); }
    gl.bindVertexArray(null);
  }
}
