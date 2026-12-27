// p05 这一批（灰爪、希弗、薇妲和霍桑等）共用的小画笔：同一份形状既能写成静态 SVG，也能画到画布上
import { poly, pathStr, INK, TAU, clamp, hash } from './draw.js';
export const D = Math.PI / 180;
// shapes: [[填色, 点阵]…]。先垫一圈墨边，再逐片平涂
export const svgShapes = (sh, { x = 0, y = 0, s = 1, r = 0, line = 2.6, ink = INK, cls = '', back = '' } = {}) => `<g ${cls ? `class="${cls}"` : ''}><g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${back}<path d="${sh.map(q => pathStr(q[1])).join('')}" fill="${ink}" stroke="${ink}" stroke-width="${line * 2}" stroke-linejoin="round"/>${sh.map(q => `<path d="${pathStr(q[1])}" fill="${q[0]}"/>`).join('')}</g></g>`;
export function drawShapes(g, sh, { line = 2.6, ink = INK } = {}) { if (line) { g.beginPath(); for (const [, p] of sh) { p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); } g.fillStyle = g.strokeStyle = ink; g.lineWidth = line * 2; g.lineJoin = 'round'; g.stroke(); } for (const [c, p] of sh) { poly(g, p); g.fillStyle = c; g.fill(); } }
export const at = (g, x, y, r, s, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1) Array.isArray(s) ? g.scale(s[0], s[1]) : g.scale(s, s); fn(); g.restore(); };
export const mirror = p => p.map(q => [-q[0], q[1]]).reverse();
// 张开的翅膀（侧面，朝上）：肩在原点，一排硬边飞羽往后甩。扇动时把 y 方向按 -1..1 缩放就行
export function wing(cols, { arm = 30, len = 38, n = 7, a0 = 188, a1 = 262, w = 9 } = {}) { const A = (a1 - 14) * D, W = [Math.cos(A) * arm, Math.sin(A) * arm], o = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), a = (a0 + (a1 - a0) * u) * D, L = len * (.66 + .5 * u - .12 * u * u), x = W[0] * u, y = W[1] * u, c = Math.cos(a), s = Math.sin(a), h = w * (1 - .25 * u); o.push([i % 2 ? cols[0] : cols[1], [[x - s * h * .5, y + c * h * .5], [x + c * L * .7 - s * h * .55, y + s * L * .7 + c * h * .55], [x + c * L, y + s * L], [x + c * L * .8 + s * h * .5, y + s * L * .8 - c * h * .5], [x + s * h * .5, y - c * h * .5]]]); } const m = [W[0] * .5, W[1] * .5]; o.push([cols[2], [[5, 3], [m[0] + 6, m[1]], [W[0] + 4, W[1] - 5], [W[0] - 6, W[1] + 2], [m[0] - 13, m[1] + 6], [-15, 3]]]); return o; }
// 沿盒子边找箭或子弹落点：从 from 射向名牌中心，返回撞上的那条边再往里 d
export function hitEdge(from, c, d = 9) { const hw = c.npc ? 113 : 98, hh = c.npc ? 43 : 126, dx = c.x - from.x, dy = c.y - from.y, L = Math.hypot(dx, dy) || 1, k = Math.max(0, 1 - Math.min(hw / (Math.abs(dx) || 1e-6), hh / (Math.abs(dy) || 1e-6))) + d / L; return { x: from.x + dx * k, y: from.y + dy * k, a: Math.atan2(dy, dx) }; }
// 名牌本体带着歪斜和放大，画布跟着它走。要在画布上对准别人的名牌，先把地图坐标换算进来
export function toBody(body, q) { const m = new DOMMatrix(getComputedStyle(body).transform).inverse(), p = m.transformPoint(new DOMPoint(q.x - 100, q.y - 143)); return { ...q, x: p.x + 100, y: p.y + 143 }; }
export const inFx = q => q.x > -160 && q.x < 360 && q.y > -160 && q.y < 420;
// 纸屑四溅
export function shards(g, x, y, t, { n = 9, r = 34, dir = 0, spread = 3, cols = ['#E9DCC5'], seed = 1, life = .4, size = 5 } = {}) { const u = t / life; if (u < 0 || u > 1) return; for (let i = 0; i < n; i++) { const a = dir + (hash(seed, i) - .5) * spread, d = r * (.35 + .8 * hash(seed, i, 2)) * (1 - (1 - u) ** 3), z = size * (.5 + hash(seed, i, 3)) * (1 - u * u); at(g, x + Math.cos(a) * d, y + Math.sin(a) * d + 26 * u * u, u * 9 * (hash(seed, i, 4) - .5), z, () => { g.fillStyle = cols[i % cols.length]; poly(g, [[-1, -.5], [.8, -.8], [.5, .9]]); g.fill(); }); } }
// 一下撞击的放射尖刺
export function burst(g, x, y, r, seed, fill = '#F3E7CF', n = 9) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + seed, k = i % 2 ? r * .34 : r * (.65 + .5 * hash(seed, i)); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fillStyle = fill; g.fill(); }
export { clamp };
