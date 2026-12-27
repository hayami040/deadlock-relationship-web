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
// 马布尔山附身科病房：白瓷砖病房墙，被两道皮带连纸一起捆住，底下有东西正往外钻，露出手和眼睛（nurse 大招 Lurking Terrors）。
// 左边一罐水蛭（V:nurse_use_power1_05）和她那只长着眼睛、关着病人痛苦的医疗包（官方立绘和技能图标）；右边一支橙色药剂的长针筒（Healing Needles，照官方立绘的配色）。
const T0 = '#dcdcc6', T1 = '#c2c4ab', T2 = '#6f7a6c', T3 = '#343a35', SK = '#10110f', OR = '#F0802A', OD = '#a8441a', LE = '#6b3f26', LD = '#3b2115', BR = '#c9a45a';
export default {
  base: '#343a35', edge: 5, edgeColor: '#ECE6D0',
  shape(b) { const { x0, x1, y0, y1 } = b; const C = 26; return [[x0 - 2 + C, y0 - 2], [x1 + 2 - C, y0], [x1 + 3, y0 + C], [x1, y1 - 118], [x1 - 14, y1 - 96], [x1 + 1, y1 - 84], [x1 - 16, y1 - 60], [x1 - 34, y1 - 52], [x1 - 40, y1 - 28], [x1 - 60, y1 - 30], [x1 - 72, y1 + 2], [x0 + C, y1], [x0 - 3, y1 - C], [x0, y0 + C]]; },
  under(g, b, K) { const k = kit(g); // 从右下撕口里钻出来的黑影
    k.at(b.x1 - 34, b.y1 - 34, 1, 0, () => { const p = P('M-60-70L20-92C40-90 46-70 34-54L62-66L70-58L46-36L78-34L78-24L48-18L72 2L64 10L36-6L42 26L32 30L18 4L6 38L-4 38L-2 8L-50 40Z'), q = P('M-10-120C10-150 40-148 34-124C32-106 14-100 0-70Z'); k.cut([p], { e: 4, ec: OR, sh: [5, 8] }); k.fill([[p, SK]]); }); },
  fill(g, b, K) { const k = kit(g), { x0, x1, y0, y1 } = b, h = b.plates[0], c = h.x;
    // 两侧瓷砖，中间留着照片
    for (const s of [-1, 1]) { const a = s < 0 ? x0 - 5 : c + 94, w = s < 0 ? c - 94 - x0 + 5 : x1 - c - 94 + 5, p = P(`M${a} ${y0 - 5}h${w}v${b.h + 10}h${-w}z`); k.fill([[p, T1]]); for (let y = y0 - 4, i = 0; y < y1 + 5; y += 31, i++) for (let j = 0; j < 4; j++) { const x = a + j * 31 - (s > 0 ? 6 : 0); g.fillStyle = K.hash(i, j, s + 3) > .82 ? T2 : K.hash(i, j, s + 9) > .5 ? T0 : T1; g.fillRect(x + 1.5, y + 1.5, 28, 28); } k.dots(p, [a, y0, w, b.h], (x, y) => K.clamp((y - y0) / b.h * .8 - .25 + .3 * K.fbm(x * .02, y * .02), 0, .75), T2, 7); }
    g.fillStyle = T3; g.fillRect(x0 - 5, y0 + 62, b.w + 10, 12); g.fillStyle = OR; g.fillRect(x0 - 5, y0 + 78, b.w + 10, 5);
    // 污迹从撕口漫上来
    K.halftone(g, x1 - 150, y1 - 220, 160, 230, (x, y) => K.clamp(1.15 - Math.hypot(x - x1 + 10, y - y1 + 40) / 170, 0, 1), { step: 8, color: SK }); },
  over(g, b, K) { const k = kit(g), { x0, x1, y0, y1 } = b, h = b.plates[0], n = b.plates[1], c = h.x;
    // 皮带：绕过整张纸
    const strap = (y, r, buckle) => { const p = P(`M${x0 - 17} ${y - 13 - r}L${x1 + 17} ${y - 13 + r}L${x1 + 15} ${y + 14 + r}L${x0 - 15} ${y + 14 - r}Z`); k.cut([p], { e: 3.5 }); k.fill([[p, LE]]); k.ln(P(`M${x0 - 14} ${y - 7 - r}L${x1 + 14} ${y - 7 + r}M${x0 - 14} ${y + 8 - r}L${x1 + 14} ${y + 8 + r}`), 2.6, LD); if (buckle) k.at(buckle, y, 1, .02, () => { g.fillStyle = LD; for (const q of [-40, -26, 30]) { g.beginPath(); g.arc(q, 0, 3.6, 0, 7); g.fill(); } const o = P('M-19-23H19V23H-19Z'); k.ln(o, 15, IK); k.ln(o, 8.5, BR); k.ln(P('M-19 0H14'), 6, BR); }); };
    strap(h.y - 58, 3, x1 - 34); strap(h.y + 134, -4, x0 + 30);
    // 水蛭罐
    k.at(x0 + 14, h.y + 44, 1, -.04, () => { const lid = P('M-30-66H30V-50H-30Z'), kn = P('M-9-78H9V-66H-9Z'), j = P('M-26-50H26L38-34V52H-38V-34Z'); k.cut([kn, lid, j], { e: 4 }); k.fill([[j, '#a9c0ae'], [lid, BR], [kn, BR]]); k.fill([[P('M-33-18H33V47H-33Z'), T2]]); const le = (d, w, x, y, r) => { k.ln(P(d), w + 5, '#d5dcc4', 'round'); k.ln(P(d), w, '#2a1417', 'round'); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = OD; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2a1417'; g.stroke(); g.save(); g.translate(x, y); g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(-Math.cos(a) * r, -Math.sin(a) * r); } g.stroke(); g.restore(); }; le('M22 36C-4 40-20 26-6 12C4 2 0-14-12-20', 13, -13, -24, 10); le('M-22 38C-10 44 0 44 6 40', 9, -22, 34, 0); le('M24 20C28 6 20-4 20-8', 11, 19, -11, 8); k.fill([[P('M-32-30L-22-42L-16-42L-26-28V30H-32Z'), 'rgba(255,255,240,.6)']]); });
    // 针筒
    k.at(x1 - 8, h.y + 46, 1, .09, () => { const nd = P('M-2.6 74H2.6L1 132L-3 126Z'), hub = P('M-10 56H10L6 76H-6Z'), br = P('M-19-46H19V58H-19Z'), fl = P('M-32-54H32V-44H-32Z'), rod = P('M-5-92H5V-54H-5Z'), ring = P('M0-122A17 17 0 1 1-.1-122ZM0-113A8 8 0 1 0 .1-113Z'); k.cut([nd, hub, br, fl, rod, ring], { e: 4 }); k.fill([[nd, T0], [hub, BR], [br, '#f3e3c0'], [fl, BR], [rod, T2], [ring, BR]]); g.fillStyle = OR; g.fillRect(-15, -16, 30, 70); g.fillStyle = '#FFC25A'; g.fillRect(-15, -16, 8, 70); g.fillStyle = T3; g.fillRect(-15, -26, 30, 10); k.ln(P('M19-34H8M19-20H10M19-6H8M19 8H10M19 22H8M19 36H10'), 3, IK); const d = P('M-2 146C-10 158-4 166 0 166C6 166 8 156-2 146Z'); k.cut([d], { e: 2.5, ec: IK }); k.fill([[d, OR]]); });
    // 医疗包
    k.at(x0 + 34, y1 + 6, 1, -.03, () => { const v = P('M-60-66C-78-88-52-96-66-120C-46-108-40-88-48-66ZM52-66C70-84 50-98 68-118C74-96 80-84 64-62Z'); k.cut([v], { e: 3, ec: IK }); k.fill([[v, OR]]); const hd = P('M-24-70C-24-100 24-100 24-70'); k.ln(hd, 17, CR); const bg = P('M-54-68L-40-76H40L54-68L64-8L56 6L50 18L44 6H-44L-50 18L-56 6L-64-8Z'); k.cut([bg], { e: 4.5 }); k.ln(hd, 9, LD); k.fill([[bg, LE]]); k.dots(bg, [-64, -76, 128, 94], (x, y) => K.clamp((y + 56) / 90, 0, .75), LD, 6); k.fill([[P('M-54-68L-40-76H40L54-68L55-58H-55Z'), BR]]); k.ln(P('M-40-58L-46 6M40-58L46 6'), 4.5, LD); const s = []; for (let i = 0; i < 20; i++) { const a = i / 20 * K.TAU, r = i % 2 ? 24 : 34; s.push(`${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r - 27).toFixed(1)}`); } const sun = P('M' + s.join('L') + 'Z'); k.cut([sun], { e: 2.5, ec: IK, sh: null }); k.fill([[sun, OR], [P('M-22-27Q0-50 22-27Q0-4-22-27Z'), '#ffe9b0'], [P('M0-41L6-27L0-13L-6-27Z'), IK]]); });
    // 撕口里的眼睛
    k.at(b.x1 - 14, b.y1 - 40, 1.12, .1, () => { const e = P('M-16 0Q0-15 16 0Q0 13-16 0Z'), f = P('M24 14Q34 5 44 14Q34 22 24 14Z'); k.fill([[e, OR], [P('M0-9L4 0L0 8L-4 0Z'), IK]]); });
  },
};
