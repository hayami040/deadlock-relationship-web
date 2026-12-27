// 唐人街和包厘街：上沿一道起翘的瓦檐，左边挂官方素材里的红灯笼和“暗黑料理”霓虹牌；右半边归比利，黄漆五芒星、带钉球棒；右下角立着巫政厅的灵瓮
import { cut, plate, circ, rect, pg, at, CR, INK } from './t1/cut.js';
const RED = '#D8402E', NG = '#74D9A4', YE = '#E8C23A', CY = '#3FB9C4';
export default {
  images: ['chinatown_lantern.webp'], edge: 5.5,
  shape(b, { rough }) { const a = plate(b, 'artist'), p = plate(b, 'punkgoat'), u = plate(b, 'npc:urn'), v = plate(b, 'npc:violet_parents'), x0 = a.x - 168, x1 = p.x + 160, T = b.label.y - 42, B = u.y + 90; return rough([[x0, T], [x1 - 6, T], [x1, B - 40], [x1 - 20, B], [x0 + 6, B - 4]], 'ct', 6, 46); },
  fill(g, b, K) { const a = plate(b, 'artist'), p = plate(b, 'punkgoat'), mx = (a.x + p.x) / 2; // 右边包厘街：煤黑的砖墙，黄漆
    g.fillStyle = 'rgba(22,17,16,.7)'; g.beginPath(); g.moveTo(mx + 34, b.y0); g.lineTo(b.x1, b.y0); g.lineTo(b.x1, b.y1); g.lineTo(mx - 34, b.y1); g.fill(); g.fillStyle = 'rgba(200,150,110,.2)'; for (let y = b.y0, j = 0; y < b.y1; y += 19, j++) for (let x = mx + 40 - (j % 2) * 21; x < b.x1; x += 42) if (K.hash(x, y) > .28) g.fillRect(x, y, 37, 14.5);
    const cx = p.x + 112, cy = p.y - 128; for (const [c, w] of [['#6E5A10', 17], [YE, 11]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(cx, cy, 47, .3, 6.4); g.stroke(); g.beginPath(); for (let i = 0; i <= 5; i++) { const t = -Math.PI / 2 + i * 2 * K.TAU / 5; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(t) * 49, cy + Math.sin(t) * 49); } g.stroke(); } g.lineWidth = 6; g.beginPath(); for (const [x, l] of [[-34, 46], [8, 74], [31, 40]]) { g.moveTo(cx + x, cy + 34); g.lineTo(cx + x, cy + 34 + l); } g.stroke(); },
  over(g, b, K) { const a = plate(b, 'artist'), p = plate(b, 'punkgoat'), u = plate(b, 'npc:urn'), v = plate(b, 'npc:violet_parents');
    // 瓦檐：两头起翘，灯笼挂在檐角上
    const x0 = b.x0 - 34, x1 = b.x1 + 4, T = b.y0 + 24, N = 26, top = [], bot = []; for (let i = 0; i <= N; i++) { const q = i / N, x = x0 + (x1 - x0) * q, l = Math.pow(Math.abs(q * 2 - 1), 3.4); top.push([x, T - 13 - l * 27]); bot.unshift([x, T + 24 - l * 20]); }
    cut(g, { x: 0, y: 0 }, [{ d: pg(top.concat(bot)), f: '#3C7A62', t: { b: [x0, T - 50, x1 - x0, 76], dir: [0, 1], lo: -.1, hi: .75, c: '#0E211A', step: 6.5 } }]);
    g.lineWidth = 4.4; g.strokeStyle = INK; g.beginPath(); for (let i = 1; i < N; i++) { const t = top[i], q = bot[N - i]; g.moveTo(t[0], t[1] + 7); g.lineTo(q[0], q[1]); } g.stroke(); g.lineWidth = 9; g.strokeStyle = '#D3A544'; g.lineCap = g.lineJoin = 'round'; g.beginPath(); top.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke();
    // 灯笼
    const im = b.img('chinatown_lantern.webp'); if (im) { const w = 112, h = w * im.height / im.width; g.drawImage(im, a.x - 152 - w / 2, b.y0 + 26, w, h); }
    // 霓虹牌（官方街景里的“暗黑料理”）
    const nx = a.x - 146, ny = a.y + 122, H = 178, W = 50; cut(g, { x: nx, y: ny }, [{ d: `M${-W / 2} -78H-31Q-30 -92 -18 -90L-8 -92L0 -106L8 -92L18 -90Q30 -92 31 -78H${W / 2}V${H - 88}H12V${H - 78}H-12V${H - 88}H${-W / 2}Z`, f: '#1B1213' }, { d: rect(-19, -72, 38, H - 24), s: NG, w: 4, in: 1 }, { d: 'M-26 -80Q-14 -84 0 -98Q14 -84 26 -80', s: NG, w: 4, in: 1 }]);
    g.save(); g.fillStyle = '#FF6A4E'; g.font = '900 31px "Zh Serif","Songti SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'暗黑料理'].forEach((c, i) => g.fillText(c, nx, ny - 53 + i * 36)); g.restore();
    // 带钉球棒
    const sp = []; for (const [y, s] of [[-150, 1], [-128, -1], [-112, 1], [-92, -1], [-74, 1], [-56, -1]]) sp.push(`M${s * 13} ${y - 5}L${s * 31} ${y - 9}L${s * 13} ${y + 6}Z`);
    cut(g, { x: p.x + 121, y: p.y + 128, r: .02 }, [{ d: sp.join(''), f: '#E4E2D6' }, { d: 'M-17 -156Q-16 -172 0 -172Q16 -172 17 -156C18 -100 9 -60 7 0H-7C-9 -60 -18 -100 -17 -156Z', f: '#A8703A', t: { b: [-18, -172, 36, 172], dir: [1, .2], lo: -.1, hi: .8, c: '#4A2812', step: 5.5 } }, { d: 'M-8 -52L8 -46M-8 -38L8 -32M-7 -24L7 -18M-7 -10L7 -4', s: INK, w: 5, in: 1 }, { d: rect(-11, -4, 22, 10), f: '#5E2F16' }, { d: 'M-10 -160V-104', s: '#E2B070', w: 4, in: 1 }], { edge: 3.4 });
    // 灵瓮
    cut(g, { x: u.x + 133, y: u.y + 40, s: .98 }, [{ d: 'M-14 -2L-20 12M14 -2L20 12', s: INK, w: 7 }, { d: 'M-17 -68H17L15 -60C36 -50 34 -24 18 0H-18C-34 -24 -36 -50 -15 -60Z', f: CY, t: { b: [-34, -68, 68, 68], dir: [1, .2], lo: -.1, hi: .8, c: '#0F4650', step: 5.5 } }, { d: 'M-21 -68Q-20 -80 0 -82Q20 -80 21 -68Z', f: '#8FE3E4' }, { d: 'M-27 -46Q0 -38 27 -46M-22 -10Q0 -4 22 -10', s: '#0F4650', w: 4.5, in: 1 }, { d: 'M0 -40L4 -30L14 -29L6 -22L9 -12L0 -18L-9 -12L-6 -22L-14 -29L-4 -30Z', f: '#D8F6F0', in: 1 }], { edge: 3.4 }); },
};
