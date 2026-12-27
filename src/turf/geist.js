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
// 盖斯特夫人的公寓：顶层公寓的阶梯形屋冠。右上是官方视觉小说封面上那面带灯泡的梳妆镜，一半是年轻的她，一半是老去的她（L:ghost::restore her youth）。
// 右边是守誓者：从地块背后伸上来的绿色鬼手，腕上扣着生锈的锁（V:shopkeeper_hotdog_t4_ghost_03、geist_vn/johann_sacrifice.png）。下边是她想挪开的那块地毯。左墙挂约翰的两幅画，下面那幅只剩空框，被悖论偷走了（C:ghost|chrono|01#01）。
const G1 = '#12362a', G2 = '#2b6a4f', G3 = '#74a888', HOT = '#54d98a', PALE = '#d6f2d0', GD = '#c9a45a', GDD = '#7d5f2c', RST = '#8a4a2a';
const ARM = 'M-27 146L-21 44L-23 12L-41-18L-46-50L-52-94L-46-112L-37-98L-28-64L-24-64L-27-118L-19-140L-10-120L-8-68L-3-68L1-126L10-148L18-126L14-66L19-63L30-108L41-124L45-104L35-52L33-32L45-45L60-58L61-40L45-10L24 14L23 44L30 146Z';
export default {
  base: '#08130f', edge: 5.5,
  shape(b) { const x0 = b.x0 + 8, x1 = b.x1 + 6, y0 = b.y0, y1 = b.y1, u = b.plates[2]; return [[x0, y0 + 4], [x0 + 175, y0 - 2], [u.x - 52, y0], [u.x - 50, y0 - 24], [u.x - 28, y0 - 25], [u.x - 27, y0 - 44], [x1 - 34, y0 - 42], [x1 - 33, y0 - 22], [x1 - 12, y0 - 23], [x1 - 10, y0 + 4], [x1 + 8, y0 + 5], [x1 + 5, y0 + 160], [x1 + 9, y0 + 300], [x1 + 3, y1 - 62], [u.x + 30, y1 - 34], [b.plates[0].x + 60, y1 - 12], [x0 + 60, y1 - 9], [x0 - 2, y1 - 6], [x0 + 5, y1 - 150], [x0 - 3, y1 - 300]]; },
  under(g, b, K) { const k = kit(g), u = b.plates[2], y = b.y1 - 96; // 从背后漏出来的鬼气
    for (let i = 0; i < 4; i++) { const X = b.x1 - 6, Y = y - 116 + i * 48, p = P(`M${X - 20} ${Y + 18}C${X + 20} ${Y + 10} ${X + 16} ${Y - 26} ${X + 34 + (i % 2) * 8} ${Y - 40}C${X + 32} ${Y - 14} ${X + 48} ${Y + 6} ${X - 20} ${Y + 42}Z`); k.cut([p], { e: 3 }); k.fill([[p, i % 2 ? G2 : HOT]]); } },
  fill(g, b, K) { const k = kit(g), u = b.plates[2]; g.fillStyle = 'rgba(8,19,15,.5)'; g.fillRect(b.x0, b.y0, b.w, b.h);
    // 屋冠的竖条，和守誓者的绿光
    const cr = P(`M${u.x - 56} ${b.y0}H${b.x1}V${b.y0 + 150}H${u.x - 56}Z`); k.fill([[cr, G1]]); g.fillStyle = G2; for (let x = u.x - 48; x < b.x1; x += 24) g.fillRect(x, b.y0, 9, 150);
    K.halftone(g, u.x - 150, b.y1 - 200, 340, 210, (x, y) => K.clamp(1.1 - Math.hypot(x - b.x1 + 30, (y - b.y1 + 90) * 1.5) / 250, 0, .8), { step: 9, color: HOT }); },
  over(g, b, K) { const k = kit(g), h = b.plates[0], o = b.plates[1], u = b.plates[2], v = b.plates[3];
    // 画
    const frame = (x, y, w, H, r, f) => k.at(x, y, 1, r, () => { const o = P(`M${-w / 2} ${-H / 2}h${w}v${H}h${-w}z`), i = P(`M${-w / 2 + 9} ${-H / 2 + 9}h${w - 18}v${H - 18}h${-w + 18}z`); k.cut([o], { e: 3 }); k.fill([[o, GD]]); k.ln(P(`M${-w / 2 + 4.5} ${-H / 2 + 4.5}h${w - 9}v${H - 9}h${-w + 9}z`), 2.5, GDD); k.fill([[i, IK]]); g.save(); g.clip(i); f(w, H); g.restore(); });
    const fx = h.x - 125; frame(fx, h.y - 30, 58, 150, -.035, (w, H) => { g.fillStyle = '#b9562f'; g.fillRect(-40, -90, 80, 180); K.halftone(g, -30, -80, 60, 90, (x, y) => .75 - (y + 80) / 110, { step: 5, color: '#3a1712' }); g.beginPath(); g.arc(-4, -30, 13, 0, 7); g.fillStyle = CR; g.fill(); k.fill([[P('M-30 80V20L-16 12V-10H-12V-20H-6V-10H0V-26H5V-36L11-52L17-36V-26H30V80Z'), IK]]); g.fillStyle = GD; g.fillRect(8, -18, 5, 9); g.fillRect(-10, 2, 5, 8); g.fillRect(12, 6, 5, 9); });
    frame(fx + 1, h.y + 112, 54, 100, .05, () => { g.fillStyle = '#0c1a14'; g.fillRect(-40, -90, 80, 180); k.ln(P('M-20-42L-6-34L-16-24M22 44L10 32L20 26'), 5, CR); });
    // 梳妆镜
    k.at(u.x + 74, u.y - 126, 1, .03, () => { const f = P('M-84 78V-20C-84-66-46-92 0-92C46-92 84-66 84-20V78Z'), m = P('M-62 78V-18C-62-52-34-72 0-72C34-72 62-52 62-18V78Z'); k.cut([f], { e: 4 }); k.fill([[f, GDD], [m, '#0d2a20']]); k.ln(P('M-80 78V-20C-80-64-44-88 0-88C44-88 80-64 80-20V78'), 4, GD);
      g.save(); g.clip(m); const L = P('M-70-80H4L-6-46L8-20L-4 8L6 34L-2 78H-70Z'); k.fill([[L, G3]]); k.dots(L, [-66, -76, 80, 156], (x, y) => .1 + (y + 70) / 260, G2, 6);
      // 头发、脖子、脸：左半年轻，右半苍老
      k.fill([[P('M-40 78L-30 58L-10 50L-10 30H10L10 50L34 62L42 78Z'), IK], [P('M0-60C-34-62-42-34-34-8L-28 10L-20-6L0-26Z'), '#f4efdd'], [P('M0-60C30-62 44-40 40-4L50 40L38 78L26 40L22-4L0-26Z'), '#8f9a8c'], [P('M0-34C-22-34-26-16-22 4C-20 20-10 32 0 36Z'), PALE], [P('M0-34C20-34 24-16 21 2L13 14L14 24L0 36Z'), '#6d8a72']]);
      k.fill([[P('M-18-4L-5-1L-6 5L-15 3Z'), IK], [P('M-20-11L-6-10L-7-7L-19-7Z'), IK], [P('M-9 21L0 18V27Z'), '#c0263a'], [P('M4-3L17-4L15 6L6 6Z'), IK], [P('M0 20H9L0 23Z'), IK]]); k.ln(P('M9 9L6 16M17 8L10 15M4-20L16-18M5-26L14-25M4 29L9 27'), 2.6, '#2b4a38'); g.fillStyle = HOT; g.fillRect(9, -1, 4, 4);
      k.fill([[P('M-24-46L-60-62L-34-52L-58-44L-30-42Z'), HOT]]); g.restore();
      const cr = P('M8-72L-6-46L8-20L-4 8L6 34L-2 78M8-20L34-34M-4 8L-26 18M6 34L26 42'); k.ln(cr, 6.5, IK); k.ln(cr, 2.6, CR); for (const [x, y] of [[-73, 56], [-73, 20], [-72, -18], [-54, -54], [-22, -78], [22, -78], [54, -54], [72, -18], [73, 20], [73, 56]]) { g.beginPath(); g.arc(x, y, 8.5, 0, 7); g.fillStyle = IK; g.fill(); g.beginPath(); g.arc(x, y, 6, 0, 7); g.fillStyle = '#fff0bd'; g.fill(); } });
    // 地毯：掀起一角，底下是血（N:oath::Let me, ah, move the rug.）
    k.at(o.x + 238, v.y + 98, 1, .02, () => { const bl = P('M-124-8L-112-34L-92-26L-78-42L-60-24L-66 6L-84 2L-92 22L-106 10L-118 16Z'), r = P('M-70-40H96L112 36H-104L-94 4Z'), fr = P('M96-40L112-41L116-26L118-10L121 4L124 20L127 36H112Z'), cu = P('M-70-40L-94 4L-44-6Z'); k.fill([[bl, '#8e1a22']]); k.cut([r, fr], { e: 4 }); k.fill([[r, '#6e2430'], [fr, CR]]); k.dots(r, [-104, -40, 216, 76], (x, y) => K.clamp((y + 30) / 90, 0, .7), '#2c0e16', 6); k.ln(P('M-38-28H86L98 24H-78'), 5, GD); k.fill([[P('M20-20L46-2L24 16L-6-2Z'), GD], [P('M21-11L35-2L23 7L6-2Z'), G1], [P('M66-14L78-2L68 10L56-2Z'), G3], [P('M-26-14L-14-2L-26 10L-38-2Z'), G3]]); k.ln(P('M97-30H115M100-14H118M104 2H121M107 18H124'), 3, '#6e2430'); k.cut([cu], { e: 3.5, sh: [4, 6] }); k.fill([[cu, '#c7b690']]); });
    // 守誓者的手和那把锁
    k.at(u.x + u.w / 2 + 34, v.y + 34, 1, .03, () => { const a = P(ARM); k.cut([a], { e: 4.5, sh: [7, 10] }); k.fill([[a, HOT]]); k.dots(a, [-54, -150, 118, 300], (x, y) => K.clamp((x + 8) / 46, 0, .8), G2, 6.5); k.ln(P('M-10 140C-16 100 0 70-8 20C-14 0-26-14-26-40M12 140C4 110 14 80 8 20C10-6 2-20 4-46M-18-76L-19-108M8-78L10-112M27-70L34-96M-37-60L-43-86'), 4.5, PALE, 'round'); k.fill([[P('M-51-94L-46-112L-38-99Z'), IK], [P('M-27-119L-19-140L-10-120Z'), IK], [P('M2-127L10-148L18-126Z'), IK], [P('M31-109L41-124L45-105Z'), IK], [P('M47-46L60-58L61-42Z'), IK]]);
      const sh = P('M-31 20L30 17L33 45L-32 48Z'); k.cut([sh], { e: 3.5 }); k.fill([[sh, RST]]); k.dots(sh, [-34, 16, 68, 34], (x, y) => K.fbm(x * .06, y * .05), '#4a2214', 5); k.ln(P('M-29 27L30 24M-30 41L31 38'), 3, '#c98a5a'); const sk = P('M-15 72V54C-15 34 17 34 17 54V72'), lb = P('M-27 68H30L27 114H-24Z'); k.ln(sk, 17, CR); k.ln(sk, 10, '#5a5148'); k.cut([lb], { e: 4 }); k.fill([[lb, '#a85a30']]); k.dots(lb, [-27, 68, 58, 48], (x, y) => .1 + .8 * K.fbm(x * .05 + 4, y * .06), '#5a2814', 5); k.fill([[P('M1 80A8 8 0 1 1 .9 80ZM-4 92H6L9 106H-7Z'), IK]]); const c = P('M30 80L16 86L25 94L14 114'); k.ln(c, 7, IK); k.ln(c, 3, PALE); });
  },
};
