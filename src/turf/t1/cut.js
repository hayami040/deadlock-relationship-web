// turf1 的剪纸小工具：把几块 SVG 路径叠成一张“模切贴纸”——外圈一道纸边，背后一块硬投影，里面平涂加网点。
import { halftone, clamp } from '../../plates/kit/draw.js';
export const CR = '#D9CBAA', INK = '#15100f';
export const pg = (p, close = true) => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + (close ? 'Z' : '');
export const circ = (x, y, r, ry = r) => `M${x - r} ${y}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0Z`;
export const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
export const at = (g, o, f) => { g.save(); g.translate(o.x, o.y); g.rotate(o.r || 0); const s = o.s ?? 1; g.scale(o.flip ? -s : s, s); f(g); g.restore(); };
// 网点渐变：b 是范围，dir 是变浓的方向，lo..hi 是浓度
export function tone(g, P, { b, dir = [0, 1], lo = 0, hi = .8, c = INK, step = 7, angle = .5 }) { g.save(); if (P) g.clip(P); const l = Math.abs(dir[0]) + Math.abs(dir[1]) || 1; halftone(g, b[0], b[1], b[2], b[3], (x, y) => { let u = (x - b[0]) / b[2], v = (y - b[1]) / b[3]; if (dir[0] < 0) u = 1 - u; if (dir[1] < 0) v = 1 - v; return clamp(lo + (hi - lo) * (u * Math.abs(dir[0]) + v * Math.abs(dir[1])) / l, 0, 1); }, { step, color: c, angle }); g.restore(); }
// parts: { d 路径, f 填色, s 描边色, w 描边宽, in 只画在里面不算外轮廓, t 网点 }
export function cut(g, o, parts, { edge = 4, edgeC = CR, sh = [7, 10], shC = 'rgba(8,6,5,.86)' } = {}) {
  const k = o.s ?? 1, L = parts.map(p => ({ ...p, P: new Path2D(p.d) })), sil = L.filter(p => !p.in); g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const line = (g, c, e) => { g.strokeStyle = g.fillStyle = c; for (const p of sil) { if (p.f) g.fill(p.P); const w = (p.s && !p.f ? p.w : 0) + 2 * e / k; if (w) { g.lineWidth = w; g.stroke(p.P); } } };
  if (sh) at(g, { ...o, x: o.x + sh[0], y: o.y + sh[1] }, g => line(g, shC, edge)); if (edge) at(g, o, g => line(g, edgeC, edge));
  at(g, o, g => { for (const p of L) { if (p.f) { g.fillStyle = p.f; g.fill(p.P, p.rule || 'nonzero'); } if (p.t) for (const t of [p.t].flat()) tone(g, p.P, t); if (p.s) { g.strokeStyle = p.s; g.lineWidth = p.w || 3; g.stroke(p.P); } } }); g.restore(); }
export const plate = (b, id) => b.plates.find(p => p.id === id) || b.plates[0];
export const SPADE = 'M0 -22C5 -9 21 -3 21 9C21 20 9 22 3 14L8 25L-8 25L-3 14C-9 22 -21 20 -21 9C-21 -3 -5 -9 0 -22Z';
export const BOLT = 'M5 -30L-13 4L-2 4L-7 30L13 -7L2 -7Z';
