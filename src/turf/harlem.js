import { halftone } from '../plates/kit/draw.js';
const CR = '#D9CBAA', IK = '#120f0e', P = s => new Path2D(s);
// 剪纸三件套：at 摆放，cut 投影加粗边（整组轮廓一起描，内部不留缝），dots 裁在形状里的网点
const kit = g => { const S = g.getTransform().a; return {
  at(x, y, s, r, f) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, Math.abs(s)); f(); g.restore(); },
  cut(ps, { e = 4, ec = CR, sh = [6, 9], sa = .62 } = {}) { const m = g.getTransform(), k = Math.hypot(m.a, m.b) / S, w = 2 * e / k; g.save(); g.lineJoin = 'round'; g.lineWidth = w; if (sh) { g.setTransform(m.a, m.b, m.c, m.d, m.e + sh[0] * S, m.f + sh[1] * S); g.fillStyle = g.strokeStyle = '#000'; g.globalAlpha = sa; const u = new Path2D(); ps.forEach(p => u.addPath(p)); g.stroke(u); g.fill(u); g.setTransform(m); g.globalAlpha = 1; } g.strokeStyle = ec; ps.forEach(p => g.stroke(p)); g.restore(); },
  fill(l) { for (const [p, c] of l) { g.fillStyle = c; g.fill(p); } },
  ln(p, w, c, cap = 'butt') { g.lineWidth = w; g.strokeStyle = c; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(p); },
  dots(p, [x, y, w, h], f, c, step = 6) { g.save(); g.clip(p); halftone(g, x, y, w, h, f, { step, color: c }); g.restore(); },
}; };
// 东哈勒姆：阿若悠一家住的褐石老楼，窗里都亮着灯。青藤的石像形态蹲在檐口（tengu Stone Form，被收留前她是满身常青藤的石像鬼）。
// 墙上贴着卡洛斯的竞选海报（N:ivy），门口台阶上是一臼冒热气的磨丰果（L:tengu::Mofongo）。
const BR = '#7a4a33', BD = '#4a2a20', BL = '#a86a45', TE = '#3f6a62', TD = '#1d383b', LIT = '#F0A95A', LF = '#5f9a4c', LD = '#2f5e36', SG = '#8f9a94', SDK = '#56645f';
const leaf = (g, x, y, r, a, c, v) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(r, r); const p = P('M0 .95L-.3 .55L-.95 .45L-.62 .02L-.72-.5L-.24-.38L0-1L.24-.38L.72-.5L.62 .02L.95 .45L.3 .55Z'); g.lineJoin = 'round'; g.lineWidth = 5 / r; g.strokeStyle = IK; g.stroke(p); g.fillStyle = c; g.fill(p); g.lineWidth = 2.2 / r; g.strokeStyle = v; g.stroke(P('M0 .8V-.7M0 .3L-.6 .3M0 .3L.6 .3')); g.restore(); };
export default {
  base: '#1d383b', edge: 5,
  shape(b) { const h = b.plates[0], n = b.plates.at(-1), c = h.x, t = b.label.y, y1 = n.y + n.h / 2; return [[c - 172, t - 46], [c - 60, t - 48], [c + 60, t - 47], [c + 172, t - 46], [c + 170, t - 24], [c + 160, t - 14], [c + 156, t + 34], [c + 155, h.y + 40], [c + 157, y1 - 30], [c + 158, y1 + 14], [c + 168, y1 + 16], [c + 170, y1 + 50], [c, y1 + 52], [c - 170, y1 + 50], [c - 168, y1 + 16], [c - 158, y1 + 14], [c - 156, y1 - 50], [c - 155, h.y + 30], [c - 156, t + 34], [c - 160, t - 14], [c - 170, t - 24]]; },
  fill(g, b, K) { const k = kit(g), h = b.plates[0], n = b.plates.at(-1), c = h.x, t = b.label.y, y1 = n.y + n.h / 2;
    // 褐石墙面压在照片的两侧，中间还露着原来的街景
    for (const s of [-1, 1]) { const w = P(`M${c + s * 175} ${t}H${c + s * 96}V${y1 + 20}H${c + s * 175}Z`); k.fill([[w, BR]]); k.dots(w, [Math.min(c + s * 175, c + s * 96), t, 79, y1 - t + 20], (x, y) => .12 + .5 * K.fbm(x * .02, y * .012), BD, 7); g.fillStyle = BD; for (let y = t + 40, i = 0; y < y1; y += 26, i++) g.fillRect(Math.min(c + s * 175, c + s * 96), y, 79, 3); }
    // 檐口
    g.fillStyle = BL; g.fillRect(c - 180, t - 52, 360, 40); g.fillStyle = CR; g.fillRect(c - 180, t - 28, 360, 4); g.fillStyle = BD; for (let x = c - 170; x < c + 170; x += 24) g.fillRect(x, t - 22, 13, 15);
    // 亮着的窗
    for (const [dx, y, W] of [[-128, h.y + 62, 44], [-134, n.y - 104, 40], [130, h.y - 16, 46], [134, n.y - 4, 40]]) { const x = c + dx, p = P(`M${x - W / 2} ${y - 34}h${W}v72h${-W}z`); g.fillStyle = BD; g.fillRect(x - W / 2 - 6, y - 46, W + 12, 94); g.fillStyle = CR; g.fillRect(x - W / 2 - 9, y - 48, W + 18, 9); g.fillRect(x - W / 2 - 9, y + 41, W + 18, 8); k.fill([[p, LIT]]); k.dots(p, [x - W / 2, y - 34, W, 72], (X, Y) => (Y - y + 34) / 100, '#c86a34', 5); k.ln(P(`M${x} ${y - 34}v72M${x - W / 2} ${y}h${W}`), 4, BD); }
    // 门前台阶
    for (let i = 0; i < 3; i++) { g.fillStyle = [BL, BR, BL][i]; g.fillRect(c - 180, y1 + 14 + i * 14, 360, 16); g.fillStyle = CR; g.fillRect(c - 180, y1 + 14 + i * 14, 360, 3); } g.fillStyle = 'rgba(18,15,14,.5)'; g.fillRect(c - 180, y1 + 4, 360, 11); },
  over(g, b, K) { const k = kit(g), h = b.plates[0], n = b.plates.at(-1), c = h.x, t = b.label.y, y1 = n.y + n.h / 2;
    // 防火梯
    const F = c + 152, a = h.y + 36, z = h.y + 196, bars = P(`M${F - 38} ${a}H${F + 40}M${F - 38} ${z}H${F + 40}M${F - 38} ${a - 34}H${F + 40}M${F - 38} ${z - 34}H${F + 40}` + [-36, -17, 2, 21, 38].map(x => `M${F + x} ${a}v-34M${F + x} ${z}v-34`).join('')), lad = P(`M${F - 30} ${z}L${F + 14} ${a}M${F - 10} ${z}L${F + 34} ${a}`), rung = P([.12, .28, .44, .6, .76, .9].map(q => `M${F - 30 + 44 * q} ${z - (z - a) * q}h20`).join('')); g.save(); g.translate(6, 8); k.ln(bars, 6, 'rgba(0,0,0,.6)'); g.restore(); k.ln(bars, 10, CR); k.ln(lad, 11, CR); k.ln(rung, 9, CR); k.ln(lad, 5, IK); k.ln(rung, 4, IK); k.ln(bars, 5, IK);
    // 常青藤：顺着左墙往上爬
    const v = []; for (let i = 0; i <= 26; i++) { const u = i / 26, y = K.lerp(y1 + 34, t + 60, u); v.push([c - 150 + Math.sin(u * 13) * 13, y]); } const vp = P('M' + v.map(q => q.map(e => e.toFixed(1)).join(' ')).join('L')); k.ln(vp, 13, IK); k.ln(vp, 7, '#6d5a38'); v.forEach((q, i) => { if (i % 2 === 0 || i > 25) return; const s = i % 4 === 1 ? 1 : -1, r = 17 + 8 * K.hash(i, 3); leaf(g, q[0] + s * 17, q[1], r, s * (1.1 + .5 * K.hash(i)), K.hash(i, 7) > .45 ? LF : LD, '#b9cf8a'); }); leaf(g, c - 128, y1 + 34, 25, 2.2, LF, '#b9cf8a'); leaf(g, c - 162, y1 + 40, 22, -2.4, LD, '#b9cf8a');
    // 石像鬼：蹲在左檐角
    k.at(c - 152, t + 34, 1.04, 0, () => { const wB = P('M8-52L22-96L52-104L40-84L56-76L38-64L48-50L24-34Z'), wA = P('M-8-54L-34-92L-62-88L-46-72L-60-58L-40-54L-46-38L-18-34Z'), body = P('M-22 0L-30-14L-24-40L-14-56L14-56L26-38L30-12L22 0L12 0L8-12L-8-12L-12 0Z'), head = P('M-16-56L-20-72L-44-86L-20-84L-8-92L-4-104L2-92L16-90L20-82L46-90L28-70L30-62L18-52L2-48Z'), blk = P('M-44 0H42V16H-44Z'); k.cut([wA, wB, body, head, blk], { e: 4 }); k.fill([[wA, SDK], [wB, SDK], [blk, BL], [body, SG], [head, SG]]); k.dots(body, [-30, -56, 60, 56], (x, y) => K.clamp((x + 8) / 34, 0, .8), SDK, 5); k.dots(head, [-44, -104, 90, 56], (x, y) => K.clamp((y + 84) / 60, 0, .5), SDK, 5); k.ln(P('M-10-56L-14-34M12-54L16-32M-8-30L-6-14M8-30L8-14'), 4, SDK); k.fill([[P('M-10-72L0-68L-9-64Z'), LIT], [P('M10-68L21-73L18-64Z'), LIT]]); k.ln(P('M-4-57L4-60L12-56L18-59'), 3.4, IK); });
    // 竞选海报
    k.at(c + 142, t + 62, 1, .07, () => { const s = P('M-36-50L36-48L34 46L-35 48Z'); k.cut([s], { e: 3 }); k.fill([[s, TD], [P('M-33-46L33-44V-6H-33Z'), LIT]]); g.save(); g.clip(s); g.fillStyle = '#c86a34'; for (let i = 0; i < 9; i++) { g.save(); g.translate(0, 6); g.rotate(-1.57 + (i - 4) * .36); g.fillRect(0, -4, 80, 8); g.restore(); } k.fill([[P('M-28 48L-24 24L-9 16H9L24 24L28 48Z'), CR], [P('M-7 16H7L0 34Z'), '#c0392b'], [P('M-15-14L-13 10L0 18L13 10L15-14Z'), '#8a5a3c'], [P('M-18-8L-17-26L-6-34L12-32L18-22L17-8L13-17H-12Z'), IK], [P('M-10 1Q0 12 10 1Z'), '#fff3d8'], [P('M-11-1Q-5-5 0-2Q5-5 11-1L0 2Z'), IK]]); g.fillStyle = IK; g.fillRect(-8, -11, 5, 5); g.fillRect(4, -11, 5, 5); g.restore(); });
    // 磨丰果：木臼、木杵、热气
    k.at(c + 104, y1 + 84, 1.08, 0, () => { const bowl = P('M-42-40H42L34-12L14-8L20 0H-20L-14-8L-34-12Z'), md = P('M-36-40C-36-60-18-70 0-70C20-70 36-58 36-40Z'), pes = P('M20-54L52-92L64-82L34-44Z'); k.cut([bowl, md, pes], { e: 4 }); k.fill([[pes, BL], [md, LIT], [bowl, BD]]); k.dots(md, [-36, -70, 72, 30], (x, y) => K.clamp((x + 10) / 50, 0, .7), '#c86a34', 5); k.ln(P('M-40-32H40'), 4, BL); k.fill([[P('M-18-62L-8-66L-4-56L-14-52Z'), LF], [P('M6-60L16-56L10-50Z'), LF], [P('M-26-50L-18-52L-20-44Z'), '#c0392b']]); });
  },
};
