// turf1 的势力小工具：徽记的模切纸边，和绳子的取点、描线、末端标记。绳子每帧重画，所以都是平涂、合并路径。
export const INK = '#15100f', CR = '#EFE3C8', TAU = Math.PI * 2;
export const circ = (x, y, r, ry = r) => `M${x - r} ${y}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0Z`;
export const badge = (sil, inner, { e = 3.4, i = 1.8, c = CR } = {}) => `<g stroke-linejoin="round" stroke-linecap="round"><path d="${sil}" fill="${INK}" stroke="${INK}" stroke-width="${(e + i) * 2}"/><path d="${sil}" fill="${c}" stroke="${c}" stroke-width="${e * 2}"/>${inner}</g>`;
const h1 = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }; export const rnd = (a, b = 0) => h1(a + b * 57.31);
export const kind = s => s === 'former' ? 'former' : s === 'target' ? 'target' : s === 'client' || s === 'ally' ? 'light' : 'full';
// 可见的几段（按点的下标）；former 中间断开一截
export function spans(p, s) { const N = p.length - 1, e = Math.min(1, Math.max(0, s.k)) * N; if (kind(s.status) !== 'former') return [[0, e]]; const g = Math.min(4, N * .1), a = N * .5 - g, b = N * .5 + g; return e <= b ? [[0, Math.min(e, a)]] : [[0, a], [b, e]]; }
export const pos = (p, i) => { const N = p.length - 1, j = Math.max(0, Math.min(N - 1, Math.floor(i))), f = i - j, a = p[j], b = p[j + 1] || a; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
export const ang = (p, i) => { const N = p.length - 1, a = p[Math.max(0, Math.round(i) - 1)], b = p[Math.min(N, Math.round(i) + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
export function trace(g, p, [a, b]) { if (b - a < .05) return; const q = pos(p, a); g.moveTo(q[0], q[1]); for (let i = Math.ceil(a + .01); i < b; i++) g.lineTo(p[i][0], p[i][1]); const z = pos(p, b); g.lineTo(z[0], z[1]); }
export function line(g, p, sp, w, c, dash) { g.beginPath(); for (const s of sp) trace(g, p, s); g.lineWidth = w; g.strokeStyle = c; if (dash) g.setLineDash(dash); g.stroke(); if (dash) g.setLineDash([]); }
// 每隔 step 单位停一下：fn(x, y, cos, sin, 第几个)
export function walk(p, sp, step, fn) { const L = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) || 12, d = step / L, N = p.length - 1; for (const [a, b] of sp) for (let n = Math.ceil(a / d); n * d <= b; n++) { const i = n * d, j = Math.min(N - 1, Math.floor(i)), f = i - j, A = p[j], B = p[j + 1], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; fn(A[0] + dx * f, A[1] + dy * f, dx / l, dy / l, n); } }
// 局部坐标的多边形加进当前路径
export function put(g, x, y, c, s, q) { for (let i = 0; i < q.length; i += 2) { const X = x + q[i] * c - q[i + 1] * s, Y = y + q[i] * s + q[i + 1] * c; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); }
export function tip(g, p, s, fn, rot = false) { const N = p.length - 1, i = Math.min(1, Math.max(0, s.k)) * N; if (i < 2) return; const q = pos(p, i); g.save(); g.translate(q[0], q[1]); if (rot) g.rotate(ang(p, i)); fn(g); g.restore(); }
const P = {}; export const P2 = d => P[d] || (P[d] = new Path2D(d));
export function glyph(g, parts, e = 2.6) { g.lineJoin = g.lineCap = 'round'; const sil = parts.filter(q => !q[3]); for (const [c, w] of [[INK, e + 2.4], [CR, e]]) { g.fillStyle = g.strokeStyle = c; for (const [d, f, sw] of sil) { g.lineWidth = w * 2 + (sw || 0); if (f && !sw) g.fill(P2(d)); g.stroke(P2(d)); } } for (const [d, f, sw] of parts) if (sw) { g.strokeStyle = f; g.lineWidth = sw; g.stroke(P2(d)); } else { g.fillStyle = f; g.fill(P2(d)); } }
// 断口：两头各散开几根线头
export function fray(g, p, sp, c, w = 3) { if (sp.length < 2 && sp[0][1] < (p.length - 1) * .5 - 5) return; g.lineCap = 'round'; for (const [q, W] of [[INK, w + 2.6], [c, w]]) { g.beginPath(); [[sp[0][1], 0], ...(sp[1] ? [[sp[1][0], Math.PI]] : [])].forEach(([i, r]) => { const a = pos(p, i), t = ang(p, i) + r; for (const d of [-.75, -.2, .4]) { g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[0] + Math.cos(t) * 9, a[1] + Math.sin(t) * 9, a[0] + Math.cos(t + d) * 17, a[1] + Math.sin(t + d) * 17); } }); g.lineWidth = W; g.strokeStyle = q; g.stroke(); } }
export const lock = g => glyph(g, [['M-7 -4V-11A7 7 0 0 1 7 -11V-4', '#C9A04A', 4.5], ['M-12 -5H12V12H-12Z', '#C9A04A'], [circ(0, 2, 2.8) + 'M-1.4 2H1.4V9H-1.4Z', INK, 0, 1]]);
