// 几何工具：环形站位、绕开中心的连线
export const TAU = Math.PI * 2;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => t * t * (3 - 2 * t);
export function rng(seed) { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// 中心异度涡旋把线推开：半径 r 映射到 (Rc^p + r^p)^(1/p)，离得远几乎不动，正穿圆心的线会绕着它走半圈
export function warp(x, y, hole) {
  const X = x / hole.ax, r = Math.hypot(X, y); if (r < 1e-6) return [hole.r * hole.ax, 0];
  const R = Math.pow(Math.pow(hole.r, hole.p) + Math.pow(r, hole.p), 1 / hole.p), f = R / r;
  return [X * f * hole.ax, y * f];
}
// 由两个锚点和各自的“朝里”方向生成折线，等弧长重采样
export function route(a, b, hole, step = 26, bend = 0) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
  const m = Math.min(d * .42, 620);
  const c1 = [a.x + a.nx * m, a.y + a.ny * m], c2 = [b.x + b.nx * m, b.y + b.ny * m];
  const ox = -dy / d * bend, oy = dx / d * bend;
  const raw = [], N = 180;
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t, w = 4 * t * u;
    let x = u * u * u * a.x + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b.x + ox * w;
    let y = u * u * u * a.y + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b.y + oy * w;
    raw.push(hole ? warp(x, y, hole) : [x, y]);
  }
  // 端点保持贴在锚点上：把推开造成的位移在两端收回来
  if (hole) { const e0 = [raw[0][0] - a.x, raw[0][1] - a.y], e1 = [raw[N][0] - b.x, raw[N][1] - b.y];
    for (let i = 0; i <= N; i++) { const t = i / N, k0 = Math.pow(1 - t, 6), k1 = Math.pow(t, 6); raw[i][0] -= e0[0] * k0 + e1[0] * k1; raw[i][1] -= e0[1] * k0 + e1[1] * k1; } }
  // 正穿圆心时相邻采样点会隔开很远，沿圆弧补点
  const pts = [raw[0]];
  for (let i = 1; i < raw.length; i++) {
    const p = pts[pts.length - 1], q = raw[i], g = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (hole && g > 90) { const a0 = Math.atan2(p[1], p[0] / hole.ax); let a1 = Math.atan2(q[1], q[0] / hole.ax); while (a1 - a0 > Math.PI) a1 -= TAU; while (a1 - a0 < -Math.PI) a1 += TAU;
      const r0 = Math.hypot(p[0] / hole.ax, p[1]), r1 = Math.hypot(q[0] / hole.ax, q[1]), n = Math.ceil(g / 24);
      for (let j = 1; j < n; j++) { const t = j / n, A = lerp(a0, a1, t), R = lerp(r0, r1, t); pts.push([Math.cos(A) * R * hole.ax, Math.sin(A) * R]); } }
    pts.push(q);
  }
  // 两遍平滑，去掉补点处的折角
  for (let k = 0; k < 3; k++) for (let i = 1; i < pts.length - 1; i++) pts[i] = [(pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4];
  return resample(pts, step);
}
export function resample(pts, step) {
  let L = 0; const acc = [0]; for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(L); }
  const n = Math.max(8, Math.round(L / step)), out = new Float32Array((n + 1) * 2); let j = 1;
  for (let i = 0; i <= n; i++) { const s = L * i / n; while (j < acc.length - 1 && acc[j] < s) j++; const t = (s - acc[j - 1]) / ((acc[j] - acc[j - 1]) || 1); out[i * 2] = lerp(pts[j - 1][0], pts[j][0], t); out[i * 2 + 1] = lerp(pts[j - 1][1], pts[j][1], t); }
  return { p: out, n: n + 1, len: L };
}
