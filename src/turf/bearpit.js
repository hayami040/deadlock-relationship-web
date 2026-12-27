// 熊坑和牌局：整块地就是一个拳台，四角软垫、三道围绳；左下挂拳套（劳什），右下是灵魅的牌局：牌、筹码、吊灯
import { cut, plate, circ, rect, at, SPADE, CR, INK } from './t1/cut.js';
const RED = '#C4452A', DK = '#5E1C10', PU = '#7A55C4';
export function glove(c = RED, d = DK) { return [{ d: 'M-30 26C-46 2 -44 -44 -8 -52C26 -58 46 -36 43 -8C42 10 34 20 30 30Z', f: c, t: { b: [-46, -56, 92, 88], dir: [.7, .6], lo: -.25, hi: .85, c: d, step: 6.5 } }, { d: 'M-30 14C-52 10 -58 -16 -46 -28C-34 -36 -24 -24 -20 -10C-18 0 -22 10 -30 14Z', f: c, s: d, w: 4 }, { d: 'M-34 26L32 28L30 58L-32 56Z', f: CR }, { d: 'M-12 32L10 40M10 32L-12 40M-12 44L10 52M10 44L-12 52', s: d, w: 3.4, in: 1 }, { d: 'M-12 -38C2 -46 20 -42 28 -30', s: '#F0A27E', w: 6, in: 1 }]; }
const card = (suit, c) => [{ d: 'M-27 -40H27V40H-27Z', f: '#EDE2C8' }, ...(suit ? [{ d: suit, f: c, in: 1 }] : [{ d: rect(-20, -33, 40, 66), f: PU, in: 1 }, { d: 'M0 -26L14 0L0 26L-14 0Z', f: '#EDE2C8', in: 1 }])];
const chips = (n, c) => { const p = []; for (let i = 0; i < n; i++) p.push({ d: `M-25 ${-i * 11}v-9c0 -11 50 -11 50 0v9c0 11 -50 11 -50 0Z`, f: i % 2 ? CR : c, s: INK, w: 2.4 }); const y = -(n - 1) * 11 - 9; p.push({ d: `M-25 ${y}c0 -11 50 -11 50 0c0 11 -50 11 -50 0Z`, f: n % 2 ? c : CR, s: INK, w: 2.4 }, { d: `M-12 ${y}c0 -5 24 -5 24 0c0 5 -24 5 -24 0Z`, f: n % 2 ? CR : c, in: 1 }); return p; };
export default {
  edge: 5.5,
  shape(b, { rough }) { const l = plate(b, 'lash'), w = plate(b, 'wraith'), n = plate(b, 'npc:dealer'), x0 = l.x - 146, x1 = w.x + 144, T = b.label.y - 42, B = n.y + 88; return rough([[x0, T], [x1, T + 3], [x1 - 2, B - 2], [x0 + 3, B]], 'bp', 5, 60); },
  fill(g, b, K) { const l = plate(b, 'lash'), w = plate(b, 'wraith'), mx = (l.x + w.x) / 2; // 右半边是牌桌的绿呢，灯光照下来
    g.fillStyle = 'rgba(38,24,66,.72)'; g.beginPath(); g.moveTo(mx + 26, b.y0); g.lineTo(b.x1, b.y0); g.lineTo(b.x1, b.y1); g.lineTo(mx - 26, b.y1); g.fill(); K.halftone(g, mx - 30, b.y0, b.x1 - mx + 30, b.h, (x, y) => x < mx + 26 - 52 * (y - b.y0) / b.h ? 0 : .55 * K.clamp(1.1 - Math.abs(x - w.x - 74) / 120, 0, 1), { step: 9, color: '#8A68D0' });
    K.halftone(g, b.x0, b.y0, mx - b.x0, b.h, (x, y) => .5 * K.clamp((y - b.y0) / b.h, 0, 1), { step: 10, color: '#1a0c08' }); },
  over(g, b, K) { const l = plate(b, 'lash'), w = plate(b, 'wraith'), n = plate(b, 'npc:dealer'), x0 = b.x0 + 16, x1 = b.x1 - 16, y0 = b.y0 + 14, y1 = n.y + 72;
    const rope = (a, c, o, col) => { const mid = [(a[0] + c[0]) / 2 + o[0], (a[1] + c[1]) / 2 + o[1]], d = `M${a}Q${mid} ${c}`; const P = new Path2D(d); g.lineCap = 'round'; g.save(); g.translate(4, 7); g.strokeStyle = 'rgba(8,6,5,.8)'; g.lineWidth = 9; g.stroke(P); g.restore(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(P); g.strokeStyle = col; g.lineWidth = 6.8; g.stroke(P); };
    for (const i of [2, 1, 0]) { const o = i * 15, C = i === 1 ? '#E0683E' : CR; rope([x0 + o, y0 + o], [x1 - o, y0 + o], [0, 5], C); rope([x0 + o, y0 + o], [x0 + o, y1 - o], [3, 0], C); rope([x1 - o, y0 + o], [x1 - o, y1 - o], [-3, 0], C); rope([x0 + o, y1 - o], [x1 - o, y1 - o], [0, -4], C); }
    // 角柱软垫
    const pad = (x, y, c, dk) => cut(g, { x, y }, [{ d: 'M-23 -34Q0 -42 23 -34L21 40Q0 46 -21 40Z', f: c, t: { b: [-23, -40, 46, 84], dir: [1, .2], lo: -.1, hi: .8, c: dk, step: 6 } }, { d: 'M-22 -12H22M-22 14H22', s: CR, w: 6, in: 1 }, { d: circ(0, -46, 11), f: CR }, { d: circ(0, -46, 5), f: INK, in: 1 }]);
    pad(x0 + 8, y0 + 18, RED, DK); pad(x1 - 8, y0 + 18, PU, '#2A1650');
    // 开场铃
    cut(g, { x: x0 + 78, y: y0 - 8, r: .14 }, [{ d: circ(4, 34, 9), f: '#5E3E12' }, { d: 'M-9 -38H9V-28C24 -22 24 0 34 22L38 30H-38L-34 22C-24 0 -24 -22 -9 -28Z', f: '#D3A544', t: { b: [-38, -38, 76, 68], dir: [1, .2], lo: -.2, hi: .85, c: '#5E3E12', step: 5.5 } }, { d: 'M-34 20H34', s: '#5E3E12', w: 4, in: 1 }, { d: 'M-12 -18C-18 -6 -18 2 -22 12', s: '#F9E7B0', w: 5, in: 1 }]);
    // 牌桌吊灯
    cut(g, { x: w.x + 60, y: y0 - 4 }, [{ d: 'M0 -52V-26', s: '#C9A04A', w: 6 }, { d: 'M-12 -30H12L40 12H-40Z', f: '#2E6A4E', t: { b: [-40, -30, 80, 42], dir: [1, 0], lo: 0, hi: .8, c: '#0E2A1E', step: 5.5 } }, { d: 'M-40 12H40L34 20H-34Z', f: '#F6D98A' }]);
    // 拳套一对
    const gx = l.x - 104, gy = n.y - 14; g.save(); g.strokeStyle = CR; g.lineWidth = 5; g.beginPath(); g.moveTo(gx - 24, gy - 60); g.quadraticCurveTo(gx + 10, gy - 90, gx + 40, gy - 40); g.stroke(); g.restore();
    cut(g, { x: gx + 72, y: gy + 26, r: 2.75, s: .94 }, glove('#A33620')); cut(g, { x: gx + 4, y: gy + 16, r: -2.95, flip: 1, s: 1.1 }, glove());
    // 扇开的牌和筹码
    const cx = w.x + 80, cy = n.y + 58; const D = 'M0 -17L13 0L0 17L-13 0Z'; [[0, -.72], [D, -.4], [0, -.08], [SPADE, .26]].forEach(([s, r]) => at(g, { x: cx, y: cy, r }, g => cut(g, { x: 0, y: -62, s: 1.1 }, card(s, s === SPADE ? INK : RED), { edge: 2.6, edgeC: INK, sh: [4, 5] })));
    cut(g, { x: cx + 42, y: cy + 10 }, chips(4, PU), { edge: 3 }); cut(g, { x: cx - 26, y: cy + 14, s: .92 }, chips(2, RED), { edge: 3 }); },
};
