// 地狱厨房：最便宜的旅馆——红砖楼、出檐、两侧之字形防火梯、亮着灯的窗；檐口站着吟游杀手化成的乌鸦，左下角是警局门口的绿灯
import { cut, plate, circ, rect, pg, CR, INK } from './t1/cut.js';
const BK = '#8A4636', AM = '#F0B84E', GN = '#4FB27A';
export function crow(extra = []) { return [{ d: 'M-6 24L-10 40M8 24L8 40', s: INK, w: 5 }, { d: 'M-50 24L-24 2C-18 -18 -4 -26 8 -30C10 -44 28 -48 36 -38L56 -31L37 -26C36 -8 30 14 10 24C-4 30 -20 26 -30 18L-48 34Z', f: '#1A171C', t: { b: [-50, -48, 100, 80], dir: [.2, -1], lo: -.2, hi: .55, c: '#4A4658', step: 5.5 } }, { d: 'M-26 14C-10 14 6 4 12 -14', s: '#5E5A70', w: 4, in: 1 }, { d: circ(27, -35, 4), f: '#E8483A', in: 1 }, ...extra]; }
export default {
  edge: 5.5,
  shape(b, { rough }) { const a = plate(b, 'astro'), n = plate(b, 'npc:murphy'), x0 = a.x - 158, x1 = a.x + 134, T = b.label.y - 56, B = n.y + 88; return rough([[x0, T], [x1, T + 2], [x1, B], [x0 + 2, B - 3]], 'hk', 2.6, 60); },
  fill(g, b, K) { g.fillStyle = 'rgba(58,28,26,.55)'; g.fillRect(b.x0, b.y0, b.w, b.h); for (let y = b.y0, j = 0; y < b.y1; y += 17, j++) for (let x = b.x0 - (j % 2) * 20; x < b.x1; x += 40) { const h = K.hash(x * .3, j); if (h < .12) continue; g.fillStyle = h > .8 ? 'rgba(196,116,88,.75)' : 'rgba(138,70,54,.62)'; g.fillRect(x, y, 36, 13); }
    K.halftone(g, b.x0, b.y0, b.w, b.h, (x, y) => .75 * K.clamp((y - b.y0) / b.h, 0, 1), { step: 9, color: '#130f10' }); },
  over(g, b, K) { const a = plate(b, 'astro'), n = plate(b, 'npc:murphy'), T = b.y0, x0 = b.x0, x1 = b.x1;
    // 出檐
    const cw = x1 - x0; const br = []; for (let i = 0; i < 12; i++) br.push(rect(4 + i * (cw - 4) / 11.6, 17, 11, 17)); cut(g, { x: x0, y: T }, [{ d: br.join(''), f: '#5E2E26' }, { d: `M-10 -8H${cw + 8}L${cw + 2} 18H-4Z`, f: BK, t: { b: [-10, -8, cw + 20, 26], dir: [0, 1], lo: 0, hi: .7, c: '#2A1412', step: 6 } }, { d: rect(-10, -8, cw + 18, 7), f: '#C98468', in: 1 }], { edge: 3.4 });
    // 窗和防火梯
    const esc = (cx, w, ys, dir) => { for (const y of ys) { cut(g, { x: cx, y: y - 62 }, [{ d: rect(-w * .3, 0, w * .6, 48), f: AM }, { d: `M0 0V48M${-w * .3} 24H${w * .3}`, s: '#5E2E26', w: 4, in: 1 }], { edge: 2.4, edgeC: '#2A1412', sh: null }); }
      const p = []; ys.forEach((y, i) => { p.push({ d: `M${-w / 2} ${y}H${w / 2}`, s: INK, w: 8 }, { d: `M${-w / 2} ${y - 26}H${w / 2}M${-w / 2} ${y - 26}V${y}M${w / 2} ${y - 26}V${y}M${-w / 6} ${y - 26}V${y}M${w / 6} ${y - 26}V${y}`, s: INK, w: 4 }); if (i < ys.length - 1) { const s = (i % 2 ? -1 : 1) * dir, y2 = ys[i + 1]; p.push({ d: `M${-s * w * .42} ${y + 2}L${s * w * .42} ${y2 - 4}`, s: INK, w: 9 }); } }); cut(g, { x: cx, y: 0 }, p, { edge: 2.4, sh: [6, 8] }); };
    const top = a.y - 78, st = 92; esc(x0 + 22, 62, [top, top + st, top + st * 2], 1); esc(x1 - 16, 40, [top, top + st, top + st * 2, top + st * 3], -1);
    // 乌鸦
    cut(g, { x: x0 + 28, y: T - 28, s: .92 }, crow(), { edge: 3.4 }); cut(g, { x: x1 - 30, y: T - 26, s: .86, flip: 1 }, crow(), { edge: 3.4 }); cut(g, { x: x0 + 80, y: T - 20, s: .62, flip: 1 }, crow(), { edge: 3.6 });
    // 警局绿灯
    cut(g, { x: x0 + 23, y: n.y + 58, s: .86 }, [{ d: 'M0 0V-62', s: '#2A2A2E', w: 10 }, { d: 'M-18 0H18V-9H-18Z', f: '#2A2A2E' }, { d: 'M-15 -64H15L22 -106H-22Z', f: GN, t: { b: [-22, -106, 44, 42], dir: [1, .4], lo: -.2, hi: .7, c: '#14503A', step: 5.5 } }, { d: 'M-27 -104L0 -128L27 -104Z', f: '#2A2A2E' }, { d: circ(0, -130, 6), f: '#2A2A2E' }, { d: 'M-10 -98L-7 -74', s: '#D6F6DA', w: 5, in: 1 }]); },
};
