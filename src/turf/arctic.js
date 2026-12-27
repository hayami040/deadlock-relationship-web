// 北极漂来的浮冰：开尔文和全员遇难的远征队。整块地是一座浮冰，下半截是冰崖，队员的身影冻在冰里；左上角冻着探险船，牌边立着那块发光的符文石。
// 文件前半是 turf4 这八块地共用的剪纸小工具（arctic、hunters、road、chapel、coney、scrapyard、rikers、deep 都从这里引）。
import { halftone, clamp, fbm, hash, noise, rng, TAU, lerp, poly, flame, puff, splat } from '../plates/kit/draw.js';
export { halftone, clamp, fbm, hash, noise, rng, TAU, lerp, poly, flame, puff, splat };
export const CR = '#D9CBAA', DK = '#14100f';
export const pl = (b, id) => b.plates.find(p => p.id === id);
// 点列的平移、旋转、缩放；s 可给 [sx, sy]
export const T = (p, x, y, s = 1, rot = 0) => { const [sx, sy] = Array.isArray(s) ? s : [s, s], c = Math.cos(rot), n = Math.sin(rot); return p.map(q => { const a = q[0] * sx, b = q[1] * sy; return [x + a * c - b * n, y + a * n + b * c]; }); };
export const ell = (x, y, rx, ry = rx, n = 28, a0 = 0, a1 = TAU) => Array.from({ length: n + (a1 - a0 < TAU - .01 ? 1 : 0) }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export function curve(p, step = 8) { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } o.push(p[p.length - 1]); return o; }
// 粗细会变的一条：w 是数字或 f(0..1)
export function tube(p, w) { const f = typeof w === 'function' ? w : () => w, L = [], R = [], n = p.length; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = f(i / (n - 1)) / 2, nx = -(b[1] - a[1]) / l * k, ny = (b[0] - a[0]) / l * k; L.push([q[0] + nx, q[1] + ny]); R.push([q[0] - nx, q[1] - ny]); }); return L.concat(R.reverse()); }
export function fillP(g, p, c) { poly(g, p); g.fillStyle = c; g.fill(); }
export function line(g, p, w, c, close = false) { poly(g, p, close); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
// 贴纸：几片色块合成一个外轮廓，硬投影加一圈白边。parts = [[点列, 颜色], …]
export function sticker(g, parts, { e = 4, ec = CR, sh = [7, 10], sa = .6 } = {}) { g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; if (sa) { g.save(); g.translate(sh[0], sh[1]); g.fillStyle = g.strokeStyle = `rgb(6,6,6)`; g.globalAlpha = sa; g.beginPath(); for (const [p] of parts) { p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); } g.fill('nonzero'); g.restore(); } if (e) for (const [p] of parts) { poly(g, p); g.lineWidth = e * 2; g.strokeStyle = ec; g.stroke(); } for (const [p, c] of parts) if (c) fillP(g, p, c); g.restore(); }
export function clipTo(g, p, fn) { g.save(); poly(g, p); g.clip(); fn(); g.restore(); }
// 只在一片形状里铺网点；f(x,y) 0..1，u/v 是外框里的比例
export function tone(g, p, c, f, step = 7, angle = .4) { const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y; clipTo(g, p, () => halftone(g, x, y, w, h, (X, Y) => clamp(f((X - x) / w, (Y - y) / h, X, Y), 0, .8), { step, color: c, angle })); }

// ── 北极 ──
const C = ['#0d1a22', '#2b5060', '#78a5af', '#d8e4dc'], GLOW = '#6ff0e2';
const man = [[-13, 0], [-17, -40], [-26, -36], [-31, -58], [-20, -74], [-11, -78], [-14, -92], [-6, -104], [6, -104], [13, -93], [10, -79], [21, -72], [30, -52], [24, -34], [17, -38], [14, 0], [3, 0], [0, -26], [-3, 0]];
const reach = [[-13, 0], [-16, -42], [-28, -60], [-40, -92], [-31, -96], [-19, -76], [-10, -79], [-13, -93], [-5, -104], [7, -103], [12, -92], [9, -78], [19, -74], [33, -98], [41, -92], [28, -60], [15, -42], [13, 0], [3, 0], [0, -26], [-3, 0]];
const tops = b => { const k = pl(b, 'kelvin'), t = pl(b, 'npc:kelvin_team'), e = pl(b, 'npc:ettrick'); return { k, t, e, foot: e.y + 58, L: t.x - 190, R: k.x + 152 }; };
export default {
  edge: 6, edgeColor: '#E4EDE4',
  shape(b, { rough }) { const { k, t, e, L, R, foot } = tops(b), top = k.y - 216; return rough([[L, t.y - 74], [L + 44, t.y - 214], [L + 130, t.y - 250], [L + 222, top - 6], [k.x - 60, top - 18], [k.x + 60, top - 4], [R - 26, top - 14], [R, top + 40], [R - 14, k.y - 20], [R + 8, e.y - 40], [R - 6, foot + 44], [R - 46, foot + 82], [k.x + 66, foot + 66], [k.x + 14, foot + 110], [k.x - 62, foot + 86], [k.x - 128, foot + 116], [k.x - 206, foot + 78], [k.x - 250, foot + 4], [k.x - 262, foot - 62], [t.x + 6, t.y + 128], [t.x - 88, t.y + 112], [L - 8, t.y + 40]], 'arctic-floe', 3, 70); },
  under(g, b) { const { k, L, foot } = tops(b); // 周围散开的碎冰
    for (const [x, y, s, r] of [[L - 18, foot - 158, 34, .2], [k.x - 300, foot + 92, 40, -.1], [k.x - 60, foot + 134, 30, .3], [k.x + 74, foot + 118, 26, 0]]) { const p = T([[-1, -.1], [-.5, -.5], [.4, -.45], [1, 0], [.5, .4], [-.6, .42]], x, y, [s, s * .8], r); sticker(g, [[T(p, 0, 9), C[1]], [p, C[3]]], { e: 0, sh: [5, 16], sa: .5 }); } },
  fill(g, b) { const { k, t, e, L, R, foot } = tops(b);
    // 冰面：大块平涂的切面
    g.fillStyle = 'rgba(98,146,158,.62)'; g.fillRect(b.x0, b.y0, b.w, b.h); g.globalAlpha = .62; const F = [[[L - 20, t.y + 60], [L + 60, t.y - 230], [L + 190, t.y - 90], [t.x - 30, t.y + 60]], [[L + 190, t.y - 90], [L + 150, t.y - 270], [k.x - 90, k.y - 240], [k.x - 100, k.y + 20]], [[k.x + 90, k.y - 230], [R + 20, k.y - 250], [R + 20, k.y + 60], [k.x + 80, k.y - 40]], [[k.x - 270, foot - 60], [t.x + 110, t.y + 30], [k.x - 90, e.y - 10], [k.x - 140, foot]], [[R + 20, e.y - 90], [k.x + 80, e.y], [k.x + 100, foot + 10], [R + 20, foot]]];
    F.forEach((p, i) => fillP(g, p, [C[3], C[2], C[3], C[2], C[3]][i])); g.globalAlpha = 1; F.forEach((p, i) => tone(g, p, '#ffffff', (u, v) => .5 - v * .7, 9));
    // 裂缝
    for (const p of [[[L + 50, t.y - 200], [L + 96, t.y - 130], [L + 80, t.y - 70], [L + 150, t.y - 20], [L + 142, t.y + 70]], [[k.x - 122, k.y - 210], [k.x - 108, k.y - 120], [k.x - 130, k.y - 30], [k.x - 116, k.y + 60], [k.x - 176, e.y - 30], [k.x - 150, foot + 4]], [[R + 4, k.y - 120], [R - 34, k.y - 60], [R - 24, k.y + 40], [R - 44, k.y + 130]]]) { line(g, T(p, 3, 2), 5, C[3]); line(g, p, 4.5, C[1]); }
    // 冰崖：竖着的切面，里面冻着一队人
    const y0 = foot + 2, cliff = [[k.x - 275, foot - 78], [k.x - 236, foot - 6], [k.x - 158, y0 - 8], [k.x - 90, y0 + 6], [k.x + 20, y0 - 2], [k.x + 100, y0 + 8], [R + 24, y0 - 8], [R + 24, foot + 160], [k.x - 275, foot + 160]]; fillP(g, cliff, C[1]);
    clipTo(g, cliff, () => { [[-262, -196, '#3b6a7a'], [-196, -120, '#234552'], [-120, -30, '#3b6a7a'], [-30, 44, '#2b5060'], [44, 116, '#457b8a'], [116, 190, '#234552']].forEach(([a, c, col], i) => fillP(g, [[k.x + a, foot - 90], [k.x + c, foot - 90], [k.x + c + 12 - i * 4, foot + 160], [k.x + a - 10 + i * 3, foot + 160]], col)); });
    tone(g, cliff, C[2], (u, v) => .55 - v * 1.1, 8);
    [[-206, 78, man, -.1, .74], [-140, 104, reach, .07, .92], [-62, 86, man, .13, .76], [10, 100, reach, -.14, .86], [76, 74, T(man, 0, 0, [-1, 1]), .05, .64], [122, 76, man, -.12, .66]].forEach(([x, y, m, r, s]) => { const p = T(m, k.x + x, foot + y, s, r); line(g, p, 8, 'rgba(120,165,175,.55)', true); fillP(g, p, C[0]); });
    line(g, cliff.slice(0, 7), 6, C[3]); },
  over(g, b) { const { k, t, L, foot } = tops(b);
    // 冻住的探险船：船头翘起，帆成了破布
    const X = L + 98, Y = t.y - 66, M = (p, s = 1) => T(p, X, Y, s, -.13);
    const hull = M([[-104, -58], [-78, -52], [66, -50], [106, -74], [92, -28], [70, 8], [-72, 8], [-96, -22]]), mast = (x, h) => M(rect(x - 4, -h, 8, h - 48)), yard = (x, y, w) => M(rect(x - w / 2, y - 3.5, w, 7));
    const sail = (x, y, w, h, s) => { const p = [[x - w / 2, y], [x + w / 2, y]]; for (let i = 0; i <= 6; i++) p.push([x + w / 2 - w * i / 6, y + h * (i % 2 ? .52 + .2 * hash(s, i) : .84 + .16 * hash(s, i, 2))]); return M(p); };
    sticker(g, [[mast(-46, 178), C[0]], [mast(30, 196), C[0]], [yard(-46, -164, 74), C[0]], [yard(30, -180, 84), C[0]], [sail(-46, -162, 66, 84, 3), C[3]], [sail(30, -178, 74, 98, 8), C[3]], [M(tube([[90, -62], [140, -96]], 8)), C[0]], [M([[34, -196], [74, -206], [62, -194], [78, -184], [34, -182]]), '#d1572f'], [hull, C[0]]], { e: 4 });
    tone(g, sail(-46, -162, 66, 84, 3), C[2], (u, v) => v * .8, 6); tone(g, sail(30, -178, 74, 98, 8), C[2], (u, v) => v * .8, 6);
    fillP(g, M([[-96, -40], [94, -42], [92, -30], [-94, -28]]), '#d1572f'); for (let i = 0; i < 5; i++) fillP(g, M(ell(-66 + i * 30, -14, 5, 5, 10)), C[2]);
    for (const p of [[[-46, -176], [-96, -56]], [[30, -192], [-40, -56]], [[30, -192], [128, -90]]]) line(g, M(p), 2.6, C[1]);
    const ice = [[L - 6, t.y - 48], [L + 10, t.y - 92], [L + 34, t.y - 70], [L + 56, t.y - 108], [L + 84, t.y - 62], [L + 112, t.y - 84], [L + 142, t.y - 56], [L + 172, t.y - 104], [L + 206, t.y - 52]]; sticker(g, [[ice, C[3]]], { e: 0, sh: [4, 6], sa: .4 }); [[1, 2], [3, 4], [5, 6], [7, 8]].forEach(([i, j]) => fillP(g, [ice[i], ice[j], [ice[i][0] + 6, t.y - 50]], C[2]));
    // 符文石：他冻僵的手里攥着的那块
    const sx = k.x - 164, sy = foot - 66, st = T([[-32, 36], [-38, -8], [-20, -46], [8, -56], [32, -30], [36, 14], [22, 40]], sx, sy); g.save(); g.globalCompositeOperation = 'screen'; halftone(g, sx - 84, sy - 90, 168, 168, (x, y) => clamp(1 - Math.hypot(x - sx, y - sy + 6) / 82, 0, 1), { step: 8, color: '#2f9d9a' }); g.restore();
    sticker(g, [[st, C[0]]], { e: 4 }); fillP(g, T([[8, -56], [32, -30], [36, 14], [22, 40], [10, 6]], sx, sy), '#1d3a47'); g.lineCap = g.lineJoin = 'round'; for (const [w, c] of [[10, '#1f7f86'], [5, GLOW]]) { line(g, T([[-6, -36], [-6, 22]], sx, sy), w, c); line(g, T([[-22, -16], [-6, -30], [12, -14]], sx, sy), w, c); line(g, T([[-20, 14], [-6, 0], [10, 14]], sx, sy), w, c); } },
};
