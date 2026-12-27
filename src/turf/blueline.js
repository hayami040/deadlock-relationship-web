// 蓝线地铁：整块地是一列蓝线车头。圆车顶、两盏大灯、车钩，底下压着铁轨；雷姆的小帮手戴着睡帽趴在车边打盹，枕头照雷姆技能图标里那只：四角流苏，中间一颗八角星。
import { roughPts } from '../plates/kit/draw.js';
const INK = '#0a1118', CR = '#D9CBAA', NAVY = '#16324a', BLUE = '#2f6487', PALE = '#7fb4cf', LIT = '#fff0b8';
const shp = (g, K, p, fill, edge = 4, ec = INK, sh = [7, 10]) => { if (sh) { g.save(); g.translate(...sh); K.path(g, p); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill(); g.restore(); } K.path(g, p); if (edge) { g.lineWidth = edge * 2; g.strokeStyle = ec; g.stroke(); } g.fillStyle = fill; g.fill(); };
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// 小帮手：一团黑，招风耳，发光的眼，蓝睡帽
function helper(g, K, x, y, s, r, shut) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); const head = [[-24, 14], [-28, -2], [-50, -22], [-26, -20], [-16, -28], [16, -28], [26, -20], [50, -22], [28, -2], [24, 14], [12, 24], [-12, 24]]; shp(g, K, head, '#14131f', 4.4, CR, [6, 9]); if (shut) { g.lineWidth = 4.6; g.lineCap = 'round'; g.strokeStyle = '#a9f3ff'; g.beginPath(); for (const d of [-11, 11]) { g.moveTo(d - 7, -1); g.quadraticCurveTo(d, 7, d + 7, -1); } g.stroke(); } else for (const d of [-11, 11]) dot(g, d, 1, 7.4, '#a9f3ff'); const cap = [[-22, -19], [-17, -42], [2, -58], [26, -56], [44, -34], [30, -40], [18, -40], [21, -19]]; shp(g, K, cap, '#5a6fd0', 4, INK, null); g.fillStyle = '#a4b6ff'; for (const [a, c] of [[-8, -34], [6, -46], [10, -30], [24, -48]]) dot(g, a, c, 3.8, '#a4b6ff'); shp(g, K, [[-27, -14], [-26, -24], [24, -24], [26, -14]], CR, 3, INK, null); dot(g, 45, -30, 9, INK); dot(g, 45, -30, 6, CR); g.restore(); }
const star = (g, x, y, r, c) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, q = i % 2 ? r * .5 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fillStyle = c; g.fill(); };
export default {
  edge: 5.5, photo: false, base: BLUE,
  shape(b) { const { x0, y0, x1, y1 } = b, X = (x0 + x1) / 2, L = x0 + 6, R = x1 - 6, B = y1 - 4, T = y0 - 4, p = [[L, B], [L - 3, T + 92]]; for (let i = 0; i <= 5; i++) { const a = Math.PI + i / 5 * Math.PI / 2; p.push([L + 62 + Math.cos(a) * 64, T + 74 + Math.sin(a) * 58]); } p.push([X - 60, T + 9], [X - 52, T - 6], [X + 52, T - 6], [X + 60, T + 9]); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI / 2; p.push([R - 62 + Math.cos(a) * 64, T + 74 + Math.sin(a) * 58]); } p.push([R + 3, T + 92], [R, B]); return roughPts(p, 6, 1.1, 46); },
  under(g, b, K) { // 枕木和铁轨，朝下伸出去
    const X = (b.x0 + b.x1) / 2 + 30, y = b.y1 - 12; g.fillStyle = INK; for (let i = 0; i < 2; i++) g.fillRect(X - 92 - i * 8, y + 10 + i * 17, 184 + i * 16, 12); g.fillStyle = '#54402c'; for (let i = 0; i < 2; i++) g.fillRect(X - 88 - i * 8, y + 12.500 + i * 17, 176 + i * 16, 7); for (const d of [-1, 1]) shp(g, K, [[X + d * 50 - 5, y], [X + d * 50 + 5, y], [X + d * 58 + 6, y + 42], [X + d * 58 - 6, y + 42]], CR, 3.4, INK, null); },
  fill(g, b, K) {
    const { x0, y0, x1, y1, w, h } = b, m = b.plates[0], X = m.x, hy = m.y - m.h / 2, by = m.y + m.h / 2; g.fillStyle = BLUE; g.fillRect(x0, y0, w, h); K.halftone(g, x0, y0, w, h, (x, y) => K.clamp(.9 - (x - x0) / 90, 0, .55) + K.clamp((y - by + 20) / 160, 0, .3), { step: 8, color: NAVY, angle: .4 }); K.halftone(g, x1 - 60, y0, 60, h, x => K.clamp((x - x1 + 56) / 80, 0, .5), { step: 8, color: PALE, angle: .4 });
    // 车顶
    g.fillStyle = INK; g.fillRect(x0, hy - 24, w, 6); g.fillStyle = NAVY; g.fillRect(x0, y0 - 20, w, hy - y0 - 4); g.fillStyle = PALE; g.fillRect(x0, hy - 17, w, 5);
    // 两边车窗
    for (const d of [-1, 1]) { const cx = X + d * 120; g.fillStyle = INK; g.fillRect(cx - 17, hy + 6, 34, 128); g.fillStyle = '#e8c876'; g.fillRect(cx - 12, hy + 11, 24, 118); K.halftone(g, cx - 12, hy + 11, 24, 118, (x, y) => K.clamp((y - hy - 30) / 140, 0, .6), { step: 6, color: '#b07a35' }); g.fillStyle = INK; g.fillRect(cx - 12, hy + 64, 24, 5); }
    // 腰线、铆钉
    g.fillStyle = INK; g.fillRect(x0, hy + 152, w, 28); g.fillStyle = CR; g.fillRect(x0, hy + 156, w, 7); g.fillStyle = '#58aed6'; g.fillRect(x0, hy + 163, w, 13); for (const x of [x0 + 18, x1 - 18]) for (let y = hy + 196; y < y1 - 60; y += 22) { dot(g, x + 1, y + 2, 5, INK); dot(g, x, y, 3.6, PALE); } g.fillStyle = INK; g.fillRect(x0, by + 4, w, 60); g.fillStyle = NAVY; g.fillRect(x0, by + 8, w, 60); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#e0ae38' : INK; g.beginPath(); const a = X - 66 + i * 16; g.moveTo(a, by + 24); g.lineTo(a + 14, by + 24); g.lineTo(a + 4, y1 + 4); g.lineTo(a - 10, y1 + 4); g.fill(); }
  },
  over(g, b, K) {
    const { x0, x1, y0, y1 } = b, m = b.plates[0], X = m.x, by = m.y + m.h / 2; // 大灯
    for (const d of [-1, 1]) { const x = X + d * 102, y = by + 10; dot(g, x + 6, y + 9, 27, 'rgba(0,0,0,.5)'); dot(g, x, y, 27, INK); dot(g, x, y, 23, CR); dot(g, x, y, 18.500, INK); dot(g, x, y, 15.500, LIT); dot(g, x - 5, y - 5, 5, '#fff'); } shp(g, K, [[X - 26, y1 - 16], [X + 26, y1 - 16], [X + 21, y1 + 10], [X - 21, y1 + 10]], '#54606a', 4, INK, [5, 7]); dot(g, X, y1 - 3, 8, INK);
    // 右侧车窗探出来的小帮手，和顶着枕头打盹的那只
    helper(g, K, x1 + 4, m.y - 72, .92, .16, 0);
    const px = x1 + 4, py = m.y + 86; g.save(); g.translate(px, py); g.rotate(.1); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.save(); g.translate(u * 41, v * 27); g.rotate(Math.atan2(v * .8, u)); shp(g, K, [[-8, -5], [14, -9], [11, 0], [14, 9], [-8, 5]], CR, 3.4, INK, null); g.restore(); } shp(g, K, roughPts([[-44, -29], [-18, -25], [18, -25], [44, -29], [40, -8], [40, 10], [44, 29], [18, 25], [-18, 25], [-44, 29], [-40, 8], [-40, -10]], 5, 1, 24), '#5a6fd0', 4, INK, [7, 10]); g.lineWidth = 3.6; g.strokeStyle = CR; K.path(g, [[-32, -18], [32, -18], [30, 0], [32, 18], [-32, 18], [-30, 0]]); g.stroke(); star(g, 0, 0, 16, CR); g.restore(); helper(g, K, px - 2, py - 42, .8, -.14, 1);
  },
};
