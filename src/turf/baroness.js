// 巴隆妮斯酒店：整块地就是官方广告画里那栋红楼。屋顶是尖塔和官方街景里那块青色霓虹招牌，底层是亮着灯的大堂，客人和侍者的剪影直接取自官方广告画。
import { roughPts } from '../plates/kit/draw.js';
const INK = '#160c0c', CR = '#E9DEC4', RED = '#9c3529', DEEP = '#6d231d', GOLD = '#e2a550', TEAL = '#49d6c6';
const shp = (g, K, p, fill, edge = 4, ec = INK, sh = [7, 10]) => { if (sh) { g.save(); g.translate(...sh); K.path(g, p); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill(); g.restore(); } K.path(g, p); if (edge) { g.lineWidth = edge * 2; g.strokeStyle = ec; g.stroke(); } g.fillStyle = fill; g.fill(); };
const spire = (cx, y, w, h) => [[cx - w, y], [cx - w * .72, y - h * .2], [cx - w * .34, y - h * .34], [cx - w * .2, y - h * .62], [cx - 2.4, y - h], [cx + 2.4, y - h], [cx + w * .2, y - h * .62], [cx + w * .34, y - h * .34], [cx + w * .72, y - h * .2], [cx + w, y]];
// 窗：亮的、暗的，还有一扇里面有东西在看
function win(g, x, y, w, h, k) { g.fillStyle = INK; g.fillRect(x - w / 2 - 4, y - 4, w + 8, h + 8); g.fillStyle = k === 2 ? '#3b2a7a' : k ? CR : '#451b19'; g.fillRect(x - w / 2, y, w, h); g.fillStyle = INK; g.fillRect(x - w / 2, y + h * .46, w, 3.4); g.fillStyle = CR; g.fillRect(x - w / 2 - 7, y + h + 4, w + 14, 5); if (k === 1) { g.fillStyle = GOLD; g.fillRect(x - w / 2, y, w, h * .2); } if (k === 2) { g.fillStyle = '#120a24'; g.beginPath(); g.arc(x, y + h * .42, w * .36, Math.PI, 0); g.lineTo(x + w * .46, y + h); g.lineTo(x - w * .46, y + h); g.fill(); g.fillStyle = TEAL; g.fillRect(x - 6.5, y + h * .36, 4.6, 5); g.fillRect(x + 2, y + h * .36, 4.6, 5); } }
export default {
  images: ['baroness_couple.webp', 'baroness_guests.webp', 'baroness_waiter.webp'], edge: 5, photo: false, base: RED,
  shape(b, { }) { const { x0, y0, x1, y1 } = b, X = b.label.x, L = x0 + 3, R = x1 - 3, y = y0 + 10; const low = Math.min(y1, b.plates[0].y + b.plates[0].h / 2 + 120); return roughPts([[L, low], [L, y + 22], [L - 6, y + 20], [L - 6, y + 8], ...spire(L + 23, y + 6, 27, 52), [L + 52, y + 8], [L + 52, y - 4], [X - 154, y - 4], [X + 156, y - 4], [R - 156, y - 6], ...spire(R - 112, y - 2, 36, 52), [R - 66, y - 4], [R - 52, y + 8], ...spire(R - 23, y + 6, 27, 52), [R + 6, y + 8], [R + 6, y + 20], [R, y + 22], [R, y1 - 6], [X + 90, y1 - 8], [X + 40, low]], 5, 1.5, 44); },
  fill(g, b, K) {
    const { x0, y0, x1, y1, w, h, plates: P } = b, H = P.filter(p => p.h > 150), T = b.label.y - 38, B = Math.max(...H.slice(0, 2).map(p => p.y + p.h / 2)) + 9; g.fillStyle = RED; g.fillRect(x0, y0, w, h);
    K.halftone(g, x0, y0, w, h, (x, y) => K.clamp(.15 + (y - T) / 900 + .5 * K.fbm(x * .006, y * .006) - .22, 0, .6), { step: 8, color: DEEP, angle: .4 });
    // 檐口
    for (const [y, t] of [[T + 16, 9], [T + 30, 4]]) { g.fillStyle = INK; g.fillRect(x0, y - 3, w, t + 6); g.fillStyle = CR; g.fillRect(x0, y, w, t); }
    const cols = [x0 + 23, (H[0].x + H[1].x) / 2, (H[1].x + H[2].x) / 2, x1 - 26], ghost = [[1, 2], [3, 1]]; for (const [c, x] of cols.entries()) for (let r = 0; r < (c > 1 ? 7 : 5); r++) win(g, x, T + 58 + r * 60, 21, 36, ghost.some(q => q[0] === c && q[1] === r) ? 2 : (c * 3 + r * 5) % 4 ? 1 : 0);
    // 大堂：一排亮着的拱窗
    const xe = P.find(p => p.h < 150).x - 132; g.fillStyle = INK; g.fillRect(x0, B - 4, w, 200); g.fillStyle = CR; g.fillRect(x0, B, w, 8); g.fillStyle = DEEP; g.fillRect(x0, B + 12, w, 190); const n = 5, s = (xe - x0 - 14) / n; for (let i = 0; i < n; i++) { const X = x0 + 14 + i * s, W = s - 14; g.fillStyle = INK; g.beginPath(); g.moveTo(X - 4, B + 130); g.lineTo(X - 4, B + 34); g.quadraticCurveTo(X + W / 2, B + 4, X + W + 4, B + 34); g.lineTo(X + W + 4, B + 130); g.fill(); g.fillStyle = i === 2 ? GOLD : '#ead9ae'; g.beginPath(); g.moveTo(X, B + 130); g.lineTo(X, B + 37); g.quadraticCurveTo(X + W / 2, B + 11, X + W, B + 37); g.lineTo(X + W, B + 130); g.fill(); }
    K.halftone(g, x0, B + 14, xe - x0, 100, (x, y) => K.clamp((B + 62 - y) / 90, 0, .4), { step: 6.5, color: 'rgba(208,139,70,.75)', angle: .5 }); g.fillStyle = '#b8322b'; g.fillRect(x0, B + 83, w, 60); g.fillStyle = GOLD; g.fillRect(x0, B + 81, w, 4);
  },
  over(g, b, K) {
    const { x0, x1, plates: P } = b, X = b.label.x, T = b.label.y - 38, H = P.filter(p => p.h > 150), B = Math.max(...H.slice(0, 2).map(p => p.y + p.h / 2)) + 9, xe = P.find(p => p.h < 150).x - 132, fl = B + 86;
    // 屋顶霓虹招牌，带铁架
    const sx = (x0 + 56 + X - 152) / 2, W = 160; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); for (const d of [-60, -20, 20, 60]) { g.moveTo(sx + d, T + 14); g.lineTo(sx + d, T - 40); g.moveTo(sx + d - 20, T + 14); g.lineTo(sx + d + 20, T - 30); } g.stroke();
    const bd = roughPts([[sx - W / 2, T - 45], [sx + W / 2, T - 42], [sx + W / 2 - 1, T + 24], [sx - W / 2 + 1, T + 22]], 9, 1.3, 30); shp(g, K, bd, '#10201f', 4, '#2f8f86', [8, 11]); g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [t, y, s, m] of [['BARONESS', T - 24, 33, 146], ['HOTEL', T + 7, 30, 104]]) { g.font = `700 ${s}px Pulp, sans-serif`; g.lineWidth = 8; g.strokeStyle = '#14605a'; g.strokeText(t, sx, y, m); g.fillStyle = TEAL; g.fillText(t, sx, y, m); }
    // 塔尖的金球和窗
    g.fillStyle = INK; for (const [x, y] of [[x0 + 26, T - 38], [x1 - 26, T - 38], [x1 - 115, T - 46]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x, y, 4, 0, 7); g.fillStyle = GOLD; g.fill(); }
    // 大堂里的人
    const put = (n, x, h, flip) => { const im = b.img(n); if (!im) return; const w = h * im.width / im.height; g.save(); g.translate(x, fl); if (flip) g.scale(-1, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); }; const L = xe - x0, wt = 'baroness_waiter.webp'; put(wt, x0 + L * .075, 68, true); put('baroness_couple.webp', x0 + L * .3, 68); put('baroness_guests.webp', x0 + L * .67, 68); put(wt, x0 + L * .92, 68);
  },
};
