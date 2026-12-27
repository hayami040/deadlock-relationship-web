// 第七月：左边一列六个月相越来越满，第七个是左上角的血月；右边竖着一把家传刀，上下都顶出地块（组织名、大和的刀）
import { cut, plate, circ, rect, CR, INK } from './t1/cut.js';
const RED = '#D8352E', DK = '#6E1218';
// 月相：k 0..1，亮的一侧朝右
const phase = (r, k) => { const c = (1 - 2 * k) * r; return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(c).toFixed(1)} ${r} 0 0 ${c > 0 ? 0 : 1} 0 ${-r}Z`; };
export default {
  edge: 5.5,
  shape(b, { rough }) { const y = plate(b, 'yamato'), n = plate(b, 'npc:yamato_bro'), x0 = y.x - 182, x1 = y.x + 164, T = b.label.y - 40, B = n.y + 88; return rough([[x0 + 8, T + 4], [x1, T], [x1 + 2, B], [x0, B - 4]], 'mn', 6, 44); },
  under(g, b, K) { const y = plate(b, 'yamato'); // 血月背后的一圈暗晕
    const cx = y.x - 160, cy = b.label.y + 4; K.halftone(g, cx - 120, cy - 120, 240, 240, (X, Y) => K.clamp(1.7 - Math.hypot(X - cx, Y - cy) / 72, 0, .8), { step: 11, color: '#A3201F' }); },
  fill(g, b, K) { // 青海波，从底下漫上来
    const r = 34; let row = 0; for (let y = b.y1 - 215; y < b.y1 + 40; y += r * .52, row++) for (let x = b.x0 - r + (row % 2) * r; x < b.x1 + r; x += r * 2) { for (const [q, c] of [[r, '#7F2428'], [r * .78, '#1a0b0e'], [r * .56, '#7F2428'], [r * .32, '#1a0b0e']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, q, Math.PI, 0); g.fill(); } }
    K.halftone(g, b.x0, b.y0, b.w, b.h, (x, y) => .62 * K.clamp(1.15 - Math.hypot(x - b.x0 - 20, y - b.label.y) / 330, 0, 1), { step: 9, color: '#D8352E' }); },
  over(g, b, K) { const y = plate(b, 'yamato'), n = plate(b, 'npc:yamato_bro'), cx = y.x - 151;
    // 六个月相
    const y1 = n.y + 44, y0 = b.label.y + 118, st = (y1 - y0) / 5; for (let i = 0; i < 6; i++) { const k = [.16, .3, .46, .62, .78, .92][i], r = 21 + i * .9; cut(g, { x: cx, y: y1 - i * st }, [{ d: circ(0, 0, r), f: '#1a0d10' }, { d: phase(r - 3, k), f: i > 4 ? '#F0B58E' : CR, in: 1 }], { edge: 3.4, sh: [5, 7] }); }
    // 第七个：血月
    cut(g, { x: y.x - 160, y: b.label.y + 4 }, [{ d: circ(0, 0, 63), f: RED, t: { b: [-63, -63, 126, 126], dir: [.5, 1], lo: -.2, hi: .85, c: DK, step: 7.5 } }, { d: circ(-20, -18, 13), f: '#B0231F', in: 1 }, { d: circ(18, 20, 18), f: '#B0231F', in: 1 }, { d: circ(24, -26, 8), f: '#B0231F', in: 1 }, { d: 'M-50 -22A54 54 0 0 1 -10 -54', s: '#FF8A62', w: 6, in: 1 }], { edge: 5 });
    // 刀：柄、镡、出鞘的刃、鞘
    const x = y.x + 134, top = b.label.y - 84, bot = n.y + 80, gd = top + 122, open = gd + 118;
    const wrap = []; for (let i = 0; i < 5; i++) wrap.push(`M0 ${top + 18 + i * 20}l8 9l-8 9l-8 -9Z`);
    cut(g, { x, y: 0, r: 0 }, [{ d: rect(-13, top, 26, 122), f: '#8E1B1E' }, { d: rect(-13, top, 26, 9), f: '#C9A04A', in: 1 }, { d: wrap.join(''), f: CR, in: 1 }, { d: `M-9 ${gd}H9V${open + 4}H-9Z`, f: '#E9E4D6' }, { d: `M-9 ${gd}H-1L3 ${gd + 22}L-2 ${gd + 44}L3 ${gd + 68}L-2 ${gd + 92}L2 ${open}H-9Z`, f: '#9DA7A8', in: 1 }, { d: `M-13 ${open}H13L12 ${bot - 14}Q12 ${bot} 0 ${bot}Q-12 ${bot} -12 ${bot - 14}Z`, f: '#1C1214', t: { b: [-13, open, 26, bot - open], dir: [-1, 0], lo: 0, hi: .55, c: '#8E1B1E', step: 5.5 } }, { d: rect(-14, open, 28, 11), f: '#C9A04A' }, { d: rect(-27, gd - 7, 54, 13), f: '#C9A04A' }, { d: rect(-14, open + 58, 28, 9), f: RED }], { edge: 3.6 });
    // 鞘上的下绪
    cut(g, { x, y: open + 64 }, [{ d: 'M0 4C-22 -22 -40 2 -4 6M0 4C22 -22 40 2 4 6', s: RED, w: 7 }, { d: 'M-3 8L-15 62M3 8L13 74', s: RED, w: 7 }, { d: 'M-20 60L-10 62L-12 86L-26 82ZM8 72L18 70L24 94L9 97Z', f: CR }, { d: circ(0, 6, 8), f: '#8E1B1E' }], { edge: 2.4, edgeC: INK, sh: [4, 6] }); },
};
