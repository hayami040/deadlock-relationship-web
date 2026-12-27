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
// 哥伦比亚学院：整块地是一座大学门廊，徽记正好坐在山花里。左边的柱子完好；右边的柱子像奇能的身体一样断成几节飘着，中间悬着那颗濒死的小恒星（L:dynamo）。
// 台阶上：没批完的卷子和书（V:dynamo_select_01/07），玛拉烤的青柠派（C:viper|dynamo|03#02）。
const ST = '#93abb5', SM = '#5f8096', SD = '#2f4c64', DK = '#16283a', GD = '#E9B44A';
export default {
  base: '#0c1218', edge: 5,
  shape(b) { const [h, n] = b.plates, c = h.x, t = b.label.y, y1 = n.y + n.h / 2; return [[c - 176, t - 30], [c - 92, t - 58], [c, t - 86], [c + 92, t - 58], [c + 166, t - 32], [c + 168, t + 34], [c + 154, t + 38], [c + 153, y1 - 60], [c + 156, y1 + 6], [c + 164, y1 + 8], [c + 166, y1 + 50], [c, y1 + 53], [c - 176, y1 + 50], [c - 175, y1 + 8], [c - 160, y1 + 6], [c - 156, y1 - 80], [c - 157, t + 38], [c - 177, t + 34]]; },
  fill(g, b) { const k = kit(g), [h, n] = b.plates, c = h.x, t = b.label.y, y1 = n.y + n.h / 2; const gab = P(`M${c - 190} ${t - 26}L${c} ${t - 92}L${c + 190} ${t - 26}V${t + 40}H${c - 190}Z`); k.fill([[gab, SM]]); k.dots(gab, [c - 190, t - 92, 380, 134], (x, y) => .15 + .5 * Math.max(0, (y - t + 60) / 90), SD, 7); k.fill([[P(`M${c - 138} ${t - 32}L${c} ${t - 78}L${c + 138} ${t - 32}Z`), DK], [P(`M${c - 190} ${t - 32}h380v7h-380z`), CR]]);
    // 台阶
    const st = [[y1 + 6, SM], [y1 + 21, ST], [y1 + 36, SM]]; for (const [y, q] of st) { g.fillStyle = q; g.fillRect(c - 190, y, 380, 18); g.fillStyle = CR; g.fillRect(c - 190, y, 380, 3); } g.fillStyle = 'rgba(12,18,24,.55)'; g.fillRect(c - 190, y1 - 4, 380, 10); },
  over(g, b, K) { const k = kit(g), [h, n] = b.plates, c = h.x, t = b.label.y, y1 = n.y + n.h / 2, top = t + 38, bot = y1 + 10, W = 21, X = 139;
    const cap = (x, y) => { const p = P(`M${x - 31} ${y}H${x + 31}V${y + 9}L${x + 27} ${y + 12}V${y + 26}H${x - 27}V${y + 12}L${x - 31} ${y + 9}Z`); return { p, d() { k.fill([[p, ST]]); g.fillStyle = CR; g.fillRect(x - 31, y, 62, 4); for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 21, y + 18, 11, 0, 7); g.fillStyle = CR; g.fill(); g.beginPath(); g.arc(x + s * 21, y + 18, 5.4, 0, 7); g.fillStyle = SD; g.fill(); } } }; };
    const drum = (x, a, z, j = 0) => { const p = P(`M${x - W} ${a}L${x + W} ${a + j}V${z}L${x - W} ${z - j}Z`); return { p, d() { k.fill([[p, ST]]); k.dots(p, [x - W, a - 8, W * 2, z - a + 16], (q) => K.clamp((q - x + 4) / 30, 0, .8), SD, 5.5); g.save(); g.clip(p); g.fillStyle = SD; for (const q of [-11, 1, 12]) g.fillRect(x + q, a - 9, 3.6, z - a + 18); g.fillStyle = '#c9d6d6'; g.fillRect(x - W, a - 9, 6, z - a + 18); g.restore(); } }; };
    const base = (x, y) => { const p = P(`M${x - 25} ${y - 20}H${x + 25}V${y - 10}H${x + 31}V${y}H${x - 31}V${y - 10}H${x - 25}Z`); return { p, d() { k.fill([[p, ST]]); g.fillStyle = SD; g.fillRect(x - 25, y - 12, 50, 3.5); g.fillStyle = CR; g.fillRect(x - 31, y - 10, 62, 3); } }; };
    const put = a => { k.cut(a.map(q => q.p)); a.forEach(q => q.d()); };
    put([cap(c - X, top), drum(c - X, top + 26, bot - 20), base(c - X, bot)]);
    // 右柱：断开、错位、悬空
    const mid = h.y + 14, R = c + X + 3; put([cap(R, top), drum(R, top + 26, mid - 62, 12)]); k.at(R + 4, mid + 74, 1, .13, () => { const d = drum(0, -20, 22, -9); put([d]); }); put([drum(R, mid + 116, bot - 20, -10), base(R, bot)]);
    // 那颗恒星：两道轨道、硬边光芒
    k.at(R, mid - 2, 1, -.35, () => { const e = P('M-46 0A46 15 0 1 0 46 0A46 15 0 1 0-46 0Z'); k.ln(e, 9, IK); k.ln(e, 4, CR); const s = []; for (let i = 0; i < 16; i++) { const a = i / 16 * K.TAU, r = i % 2 ? 13 : i % 4 ? 25 : 37; s.push(`${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`); } const star = P('M' + s.join('L') + 'Z'); k.cut([star], { e: 3.5, ec: IK, sh: [4, 6] }); k.fill([[star, GD]]); g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fillStyle = '#FFF4D0'; g.fill(); const f = P('M-46 0A46 15 0 0 0 46 0'); k.ln(f, 4, CR); });
    // 书堆：靠着左柱的柱脚
    k.at(c - 146, y1 + 12, 1, 0, () => { const L = [['M-40-22H34V0H-40Z', '#8c3b2e'], ['M-32-42L36-45L38-24L-31-21Z', GD], ['M-38-64H28V-43H-38Z', SD], ['M-26-82L32-88L35-68L-24-62Z', '#c9d6d6']].map(([d, q]) => [P(d), q]); k.cut(L.map(q => q[0]), { e: 3.5 }); k.fill(L); k.ln(P('M-40-22H34M-32-42L36-45M-38-64H28'), 3, IK); g.fillStyle = CR; g.fillRect(-30, -18, 5, 14); g.fillRect(-21, -18, 5, 14); g.fillRect(12, -60, 9, 13); k.ln(P('M-20-41L-18-24M22-44L24-26M-14-82L-12-65'), 4, IK); });
    // 青柠派，缺一角
    k.at(c + 108, y1 + 50, 1, .02, () => { const dish = P('M-52-22H52L40 0H-40Z'), pie = P('M-46-22C-42-42-20-48 0-48C22-48 42-42 46-22Z'); k.cut([dish, pie], { e: 3.5 }); k.fill([[pie, '#c4cf6a'], [dish, ST]]); k.dots(pie, [-46, -48, 92, 28], (x) => K.clamp((x + 6) / 60, 0, .7), '#7f8f35', 5); const cr = []; for (let i = 0; i <= 10; i++) cr.push(`${-50 + i * 10} ${i % 2 ? -29 : -20}`); k.fill([[P('M' + cr.join('L') + 'L50-16H-50Z'), '#D9A35A']]); k.fill([[P('M-10-50C-22-62-2-70 8-62C20-70 28-54 14-48Z'), CR]]); });
    // 卷子：压在正中的台阶上
    k.at(c - 52, y1 + 30, 1.05, -.1, () => { const A = P('M-30-18L26-22L31 14L-26 18Z'), B = P('M-22-20H34L36 16H-20Z'); k.cut([A, B], { e: 1.5, ec: IK }); k.fill([[A, '#b9ac8c'], [B, '#efe4c8']]); k.ln(P('M-14-10H14M-14-2H10M-14 6H12'), 3, SM); k.ln(P('M17 2L23 9L32-10'), 4.5, '#c0392b'); });
  },
};
