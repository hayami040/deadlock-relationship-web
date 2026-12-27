// 进城的公路：一轮血月顶满整块地，右上角的崖尖上狼在嚎（西尔芙）；左边框外伸进来一只血红的爪（孤猎）；左下角一辆老轿车亮着灯从夜路上开过来，电线杆一路歪过去。
import { T, ell, rect, curve, tube, fillP, line, sticker, tone, pl, halftone, clamp, fbm, splat, lerp, CR, DK } from './arctic.js';
const C = ['#0c0e10', '#23292e', '#4a5250', '#8f8a68'], MO = '#e2592f', RD = '#b51f1c';
const pole = (x, y, h, r, s = 1) => { const m = p => T(p, x, y, s, r); return [[m(rect(-5, -h, 10, h + 20)), DK], [m(rect(-34, -h + 14, 68, 8)), DK], [m(rect(-26, -h + 38, 52, 7)), DK], ...[-30, -12, 12, 30].map(q => [m(rect(q - 3, -h + 4, 6, 12)), DK])]; };
export default {
  shape(b, { rough }) { const d = pl(b, 'drifter'), w = pl(b, 'werewolf'), t = pl(b, 'npc:troubadour'), T0 = Math.min(d.y, w.y) - 222, B = t.y + 88; return rough([[d.x - 142, T0 + 6], [d.x + 60, T0 - 4], [w.x + 100, T0 + 4], [w.x + 142, T0 - 2], [w.x + 148, w.y + 60], [w.x + 146, B - 6], [w.x - 60, B + 8], [d.x - 40, B - 2], [d.x - 146, B + 4], [d.x - 138, d.y + 70]], 'road', 7, 30); },
  fill(g, b) { const d = pl(b, 'drifter'), w = pl(b, 'werewolf'), t = pl(b, 'npc:troubadour'), mx = (d.x + w.x) / 2 + 8, my = d.y - 34, R = 232, B = b.y1;
    halftone(g, mx - 330, my - 330, 660, 660, (x, y) => clamp((1.45 - Math.hypot(x - mx, y - my) / R) * 1.5, 0, .5), { step: 9, color: '#7d2a1b' });
    const moon = ell(mx, my, R, R, 64); fillP(g, moon, MO); tone(g, moon, '#f6a24a', (u, v) => .95 - (u + v) * .8, 9); tone(g, moon, '#8e2a1c', (u, v, x, y) => (fbm(x * .013, y * .013) - .4) * 2.6, 8);
    // 地平线：远处的山和松
    const hz = []; for (let i = 0; i <= 60; i++) { const x = b.x0 - 10 + (b.w + 20) * i / 60; hz.push([x, my + 146 - (i % 2 ? 26 + 18 * Math.abs(Math.sin(i * 2.3)) : 0) + 14 * Math.sin(i * .3)]); } fillP(g, hz.concat([[b.x1 + 10, B + 40], [b.x0 - 10, B + 40]]), C[0]);
    // 公路
    const rd = [[b.x0 - 20, B - 6], [b.x0 + 60, B - 96], [d.x + 70, my + 178], [d.x + 98, my + 178], [d.x + 116, B - 70], [t.x - 40, B - 34], [b.x1 + 20, B - 40], [b.x1 + 20, B + 20], [b.x0 - 20, B + 20]]; fillP(g, rd, C[1]); tone(g, rd, C[2], (u, v) => v * .9 - .15, 7);
    const mid = curve([[d.x + 84, my + 186], [d.x + 60, B - 100], [d.x + 50, B - 40], [d.x + 150, B - 16], [t.x + 40, B - 14], [b.x1 + 10, B - 18]], 6); for (let i = 4; i < mid.length - 3; i += 8) fillP(g, tube(mid.slice(i, i + 5), 6 + Math.min(4, i * .1)), '#e3b04b');
    // 右边的崖
    fillP(g, [[b.x1 + 20, w.y - 178], [w.x + 118, w.y - 168], [w.x + 98, w.y - 158], [w.x + 112, w.y - 120], [w.x + 104, w.y - 40], [w.x + 116, w.y + 60], [w.x + 104, B - 70], [b.x1 + 20, B - 60]], DK); },
  over(g, b) { const d = pl(b, 'drifter'), w = pl(b, 'werewolf'), t = pl(b, 'npc:troubadour'), B = b.y1;
    // 电线杆和电线
    const px = d.x - 122; for (const [q, e] of [[-30, 0], [30, 6]]) line(g, curve([[px + q, d.y - 74 + e], [px + 92 + q, d.y - 30], [px + 236, d.y - 58], [px + 330, d.y - 90]], 10), 3, DK); sticker(g, pole(px, d.y + 190, 280, -.04), { e: 3.5 });
    // 爪子：从上沿外面扣进来
    const cx = d.x - 92, cy = d.y - 218, M0 = p => T(p, cx, cy, 1, -.04), fs = [[-34, -66, 52, 26], [-13, -25, 66, 28], [12, 18, 66, 28], [33, 58, 50, 25]].map(([x, X, L, w]) => [curve([[x, -26], [lerp(x, X, .5), 2], [X, L * .55], [X * .96, L]], 5), w, X]);
    const tip = ([p, w]) => { const e = p[p.length - 1]; return M0([[e[0] - w * .42, e[1] - 6], [e[0] + w * .42, e[1] - 6], [e[0] + w * .3, e[1] + 14], [e[0] - 2, e[1] + 36], [e[0] - w * .4, e[1] + 10]]); }, hand = [[-52, -10], [-50, -32], [-26, -44], [24, -44], [50, -30], [50, -8], [26, 14], [-26, 14]];
    sticker(g, [...fs.map(f => [tip(f), DK]), [M0(hand), RD], ...fs.map(f => [M0(tube(f[0], t => f[1] * (1 - t * .3 + .16 * Math.exp(-((t - .55) ** 2) * 60)))), RD])], { e: 4 });
    tone(g, M0(hand), '#7a1212', (u, v) => .8 - v * 1.2, 6); for (const f of fs) { tone(g, M0(tube(f[0].slice(4), f[1] * .62)), '#f0553a', (u, v) => .9 - v * .9, 6); const q = f[0][Math.floor(f[0].length * .56)]; line(g, M0([[q[0] - 9, q[1] - 2], [q[0], q[1] + 3], [q[0] + 9, q[1] - 2]]), 3.4, '#6d1010'); }
    // 迎面开来的老轿车
    const X = d.x - 34, Y = B - 14, M = p => T(p, X, Y, 1.06); g.save(); for (const [f, k] of [[-1, 1], [1, 1]]) { const cone = M([[32 * f - 8, -34], [32 * f + 8, -34], [32 * f + 46 + 20 * f, 44], [32 * f - 46 + 20 * f, 44]]); g.globalAlpha = .9; tone(g, cone, '#f4cf6a', (u, v) => .8 - v * .75, 7); } g.restore();
    sticker(g, [[M(rect(-50, -14, 20, 24)), DK], [M(rect(30, -14, 20, 24)), DK], [M([[-34, -96], [34, -96], [42, -58], [-42, -58]]), '#2b3338'], [M([[-62, -10], [-58, -38], [-40, -50], [-22, -44], [-22, -64], [22, -64], [22, -44], [40, -50], [58, -38], [62, -10]]), '#2b3338'], [M(rect(-60, -14, 120, 10)), CR]], { e: 4 });
    fillP(g, M([[-28, -90], [28, -90], [34, -64], [-34, -64]]), '#e2592f'); fillP(g, M(rect(-2.5, -92, 5, 30)), '#2b3338'); fillP(g, M([[-17, -58], [0, -66], [17, -58], [14, -16], [-14, -16]]), CR); for (let i = -2; i <= 2; i++) fillP(g, M(rect(i * 5.6 - 1.7, -56, 3.4, 38)), DK); for (const f of [-1, 1]) { fillP(g, M(ell(33 * f, -36, 15, 15, 20)), CR); fillP(g, M(ell(33 * f, -36, 11, 11, 18)), '#ffe08a'); }
    // 嚎叫的狼
    const wx = w.x + 122, wy = w.y - 160, W = p => T(p, wx, wy, .84); sticker(g, [[W([[-26, 8], [-22, -26], [-32, -34], [-26, -46], [-34, -54], [-22, -70], [-30, -86], [-50, -98], [-46, -106], [-28, -102], [-54, -130], [-46, -136], [-20, -122], [-4, -116], [16, -106], [34, -110], [26, -94], [36, -84], [26, -76], [36, -58], [42, -34], [46, -12], [60, -12], [80, -30], [86, -12], [74, 4], [46, 10], [8, 10], [2, 0], [12, -14], [2, -24], [-8, 8]]), DK]], { e: 4 }); line(g, W([[14, -88], [24, -66], [30, -38]]), 3.6, MO); fillP(g, W([[-21, -112], [-10, -108], [-18, -104]]), '#ffd15a');
    // 车后拖出来的血
    splat(g, t.x + 74, B - 2, 15, 4, RD, 5); splat(g, t.x + 22, B + 6, 9, 9, RD, 3); },
};
