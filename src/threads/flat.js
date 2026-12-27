// 显卡不可用时的替代画法：普通画布画彩色线，材质从简，其余交互照旧
export class FlatThreads {
  constructor(canvas, edges) { this.c = canvas; this.g = canvas.getContext('2d'); this.setEdges(edges); }
  setEdges(edges) { this.edges = edges; this.state = new Float32Array(edges.length * 4); }
  resize(w, h, dpr) { this.dpr = dpr; const W = Math.round(w * dpr), H = Math.round(h * dpr); if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; } }
  draw(cam) {
    const g = this.g, d = this.dpr; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.lineCap = 'round'; g.lineJoin = 'round';
    this.edges.forEach((e, i) => { const [h, a, rev, end] = this.state.subarray(i * 4, i * 4 + 4); if (a < .01) return; const P = e.path.p, n = e.path.n, m = Math.max(2, Math.ceil(n * rev)), o = end < 0 ? n - m : 0, w = (e.weight > 3.5 ? 1.7 : 1.1) * (1 + h * 1.6) * d; g.beginPath(); for (let k = 0; k < m; k++) { const x = cam.sx(P[(o + k) * 2]) * d, y = cam.sy(P[(o + k) * 2 + 1]) * d; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.setLineDash(e.implied ? [6 * d, 5 * d] : []); g.globalAlpha = a; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = w + 2 * d; g.stroke(); g.strokeStyle = `rgb(${e.color.map(c => Math.round(c * 255)).join(',')})`; g.lineWidth = w; g.stroke(); }); g.setLineDash([]); g.globalAlpha = 1;
  }
}
