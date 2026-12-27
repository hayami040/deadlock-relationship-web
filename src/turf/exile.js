// 赶出城的黑帮：整块地是一只被扔出来的旧皮箱，衬衫袖子和钞票从缝里露着，青藤的葛藤已经缠上来了（青藤花 18 年拆掉门多萨集团，把他赶出东哈勒姆）
import { cut, plate, circ, rect, pg, CR, INK } from './t1/cut.js';
const L = '#9A5E3C', D = '#4A2418', GR = '#6FA04E', GD = '#2C4A22', BR = '#C9A04A';
export default {
  edge: 5.5, photo: true,
  shape(b, { rough }) { const m = plate(b, 'npc:mendoza'), w = 192, T = b.label.y - 48, B = m.y + 112, c = 22; return rough([[m.x - w + c, T], [m.x + w - c, T], [m.x + w, T + c], [m.x + w, B - c], [m.x + w - c, B], [m.x - w + c, B], [m.x - w, B - c], [m.x - w, T + c]], 'ex', 2, 90); },
  under(g, b, K) { const m = plate(b, 'npc:mendoza'), T = b.y0; cut(g, { x: m.x, y: T + 8 }, [{ d: 'M-92 6V-22Q-90 -40 -70 -40H70Q90 -40 92 -22V6', s: '#6E3A24', w: 17 }, { d: rect(-106, -14, 28, 18) + rect(78, -14, 28, 18), f: BR }]);
    // 没塞进去的钞票和袖子
    const bill = (x, y, r) => cut(g, { x, y, r }, [{ d: rect(-22, -44, 44, 88), f: '#8FA873', t: { b: [-22, -44, 44, 88], dir: [0, -1], lo: 0, hi: .5, c: '#3E5A34', step: 5.5 } }, { d: circ(0, -10, 11), f: '#3E5A34', in: 1 }, { d: rect(-16, -38, 32, 4), f: '#3E5A34', in: 1 }], { edge: 3 });
    bill(m.x + 38, b.y1 + 2, 2.8); bill(m.x + 76, b.y1 - 2, 3.2); bill(m.x + 112, b.y1 - 6, 3.5);
    cut(g, { x: m.x - 60, y: b.y1 - 10 }, [{ d: 'M-26 0L-34 34L6 46L18 0Z', f: '#D8D0BC', t: { b: [-34, 0, 52, 46], dir: [1, 0], lo: 0, hi: .6, c: '#7A6E5A', step: 6 } }, { d: 'M-35 32L7 44L4 56L-39 43Z', f: '#F0E8D4' }, { d: circ(-6, 47, 4), f: BR, in: 1 }]); },
  fill(g, b, K) { const m = plate(b, 'npc:mendoza'); g.fillStyle = 'rgba(154,94,60,.74)'; g.fillRect(b.x0, b.y0, b.w, b.h); K.halftone(g, b.x0, b.y0, b.w, b.h, (x, y) => K.clamp(.75 * (y - b.y0) / b.h + .5 * (K.fbm(x * .02, y * .02) - .5), 0, .8), { step: 8, color: D });
    g.strokeStyle = CR; g.lineWidth = 3; g.setLineDash([11, 8]); g.strokeRect(b.x0 + 17, b.y0 + 17, b.w - 34, b.h - 34); g.setLineDash([]); },
  over(g, b, K) { const m = plate(b, 'npc:mendoza'), x0 = b.x0, x1 = b.x1, y0 = b.y0, y1 = b.y1;
    // 皮带
    for (const x of [m.x - 142, m.x + 142]) cut(g, { x, y: 0 }, [{ d: `M-14 ${y0 - 4}H14V${y1 + 5}H-14Z`, f: '#5E3020', t: { b: [-14, y0, 28, y1 - y0], dir: [1, 0], lo: 0, hi: .6, c: '#23100A', step: 5.5 } }, { d: rect(-20, y1 - 52, 40, 32), f: BR }, { d: rect(-11, y1 - 44, 22, 16), f: '#3A1E14', in: 1 }, { d: `M0 ${y1 - 50}V${y1 - 30}`, s: '#F0D48A', w: 4.4, in: 1 }], { edge: 2.4, edgeC: INK, sh: [5, 6] });
    // 包角
    const k = 40; for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) cut(g, { x: x + sx * 3, y: y + sy * 3 }, [{ d: pg([[sx * 20, 0], [sx * k, 0], [0, sy * k], [0, sy * 20]]), f: BR }, { d: circ(sx * 18, sy * 18, 3.6), f: '#5E3E12', in: 1 }], { edge: 2, edgeC: INK, sh: null });
    // 葛藤
    const leaf = (x, y, r, s) => cut(g, { x, y, r, s }, [{ d: 'M0 6C-10 10 -30 8 -34 -8C-26 -14 -16 -14 -11 -12C-20 -26 -10 -44 0 -52C10 -44 20 -26 11 -12C16 -14 26 -14 34 -8C30 8 10 10 0 6Z', f: GR, t: { b: [-34, -52, 68, 60], dir: [.6, .8], lo: -.2, hi: .85, c: GD, step: 5.5 } }, { d: 'M0 4V-38M0 0L-22 -6M0 0L22 -6', s: GD, w: 3.4, in: 1 }], { edge: 3, sh: [5, 7] });
    const vine = d => cut(g, { x: 0, y: 0 }, [{ d, s: '#4E7A38', w: 9 }], { edge: 2.6, sh: [5, 7] });
    vine(`M${x0 - 34} ${y1 + 30}C${x0 + 10} ${y1 + 6} ${x0 - 26} ${y1 - 50} ${x0 + 14} ${y1 - 84}S${x0 + 4} ${y0 + 66} ${x0 + 30} ${y0 + 34}`); vine(`M${x0 - 10} ${y1 + 26}C${x0 + 60} ${y1 + 34} ${x0 + 70} ${y1 - 22} ${m.x - 90} ${y1 - 16}S${m.x - 30} ${y1 + 2} ${m.x - 6} ${y1 - 18}`);
    vine(`M${x1 + 30} ${y1 + 22}C${x1 - 20} ${y1 + 10} ${x1 + 22} ${y1 - 60} ${x1 - 8} ${y1 - 96}`);
    for (const q of [[x0 + 30, y0 + 40, .5, .62], [x0 - 6, y1 - 104, -.9, .86], [x0 + 24, y1 - 52, 1, .8], [x0 - 14, y1 + 4, -.6, 1.04], [x0 + 62, y1 + 18, 2.4, .8], [m.x - 92, y1 - 12, .3, .72], [m.x - 6, y1 - 14, 1.1, .7], [x1 - 6, y1 - 92, .2, .76], [x1 + 12, y1 - 40, 1.1, .8], [x1 - 2, y1 + 12, -.7, .96]]) leaf(...q); },
};
