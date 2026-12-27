// 菲尔法克斯老工厂：锯齿形厂房屋顶当上沿，砖烟囱冒烟，锈水塔；底下是橙色菲尔法克斯货箱和待发的炮弹（官方场景图、FAIRFAX 货箱、“Artillery bought and sold” 招牌）
import { cut, plate, circ, rect, pg, CR, INK, BOLT } from './t1/cut.js';
const A = '#E0902F', B = '#B5631F', D = '#2A1C10', R = '#8C3A22';
const crate = (w, h, name) => { const m = w * .5, n = h * .5, e = w * .11; const p = [{ d: rect(-m, -n, w, h), f: A, t: { b: [-m, -n, w, h], dir: [.4, 1], lo: 0, hi: .55, c: B, step: 6 } }, { d: `M${-m} ${-n + h * .36}H${m}M${-m} ${-n + h * .7}H${m}`, s: '#7A3E14', w: 3, in: 1 }, { d: rect(-m, -n, e, h) + rect(m - e, -n, e, h) + rect(-m, -n, w, e * .8) + rect(-m, n - e * .8, w, e * .8), f: '#C97725', in: 1 }, { d: rect(-m + e, -n + e * .8, 2.6, h - e * 1.6) + rect(m - e - 2.6, -n + e * .8, 2.6, h - e * 1.6), f: '#5E2F10', in: 1 }]; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.push({ d: circ(x * (m - e / 2), y * (n - e * .4), 2.2), f: '#5E2F10', in: 1 }); return p; };
const shell = h => [{ d: `M-17 0V${-h * .56}H17V0Z`, f: '#C98C32', t: { b: [-17, -h * .56, 34, h * .56], dir: [1, 0], lo: 0, hi: .75, c: '#6B3F14', step: 5.5 } }, { d: `M-17 ${-h * .56}C-17 ${-h * .8} -7 ${-h * .95} 0 ${-h}C7 ${-h * .95} 17 ${-h * .8} 17 ${-h * .56}Z`, f: R, t: { b: [0, -h, 17, h * .46], dir: [1, 0], lo: .1, hi: .7, c: '#3E140C', step: 5 } }, { d: rect(-17, -h * .6, 34, 8), f: CR, in: 1 }, { d: rect(-19, -9, 38, 9), f: '#8A5A1E' }, { d: `M-9 ${-h * .2}V${-h * .48}`, s: '#F3D28A', w: 4, in: 1 }];
export default {
  edge: 5.5,
  shape(b, { rough }) { const f = plate(b, 'forge'), d = plate(b, 'deadpack'), m = plate(b, 'npc:maximilian'), x0 = f.x - 146, x1 = d.x + 142, T = b.label.y - 40, B0 = m.y + 88, c = b.label.x, W = 60; const p = [[x0, T + 82], [c - 178, T + 80], [c - 178, T]]; for (const x of [c - 178, c - 178 + W]) p.push([x + 2, T - 36], [x + W, T + 2]); p.push([c + 54, T + 2]); for (const x of [c + 54, c + 54 + W]) p.push([x + 2, T - 36], [x + W, T + 2]); p.push([x1, T + 2], [x1 + 4, B0 - 6], [x0 - 4, B0]); return rough(p, 'fx', 3, 64); },
  fill(g, b, K) { const T = b.label.y - 40, c = b.label.x, W = 60; g.fillStyle = '#F2B64A'; for (const x of [c - 178, c - 118, c + 54, c + 114]) for (let i = 0; i < 2; i++) { const a = x + 12 + i * 17; g.beginPath(); g.moveTo(a, T - 20 + i * 11); g.lineTo(a + 12, T - 12.5 + i * 11); g.lineTo(a + 12, T + 10); g.lineTo(a, T + 10); g.fill(); }
    K.halftone(g, b.x0, b.y1 - 190, b.w, 190, (x, y) => K.clamp((y - b.y1 + 190) / 190 * .7, 0, 1), { step: 10, color: '#120c08' }); },
  over(g, b, K) { const f = plate(b, 'forge'), d = plate(b, 'deadpack'), m = plate(b, 'npc:maximilian'), T = b.label.y - 40, c = b.label.x, x0 = f.x - 146, sx = x0 + 22;
    // 烟
    cut(g, { x: sx - 6, y: T - 52 }, [[-2, -4, 12], [16, -20, 19], [48, -24, 25], [84, -18, 27], [118, -26, 21], [144, -20, 14]].map(q => ({ d: circ(...q), f: '#8D7450' })).concat([{ d: 'M30 -14C36 -30 56 -34 62 -20M72 -8C74 -30 100 -30 98 -12M112 -18C116 -30 132 -30 132 -20', s: '#4A3820', w: 4, in: 1 }]), { edge: 3.5 });
    // 两根砖烟囱
    const st = (h, w) => [{ d: `M${-w * .42} ${-h}L${w * .42} ${-h}L${w * .54} 0L${-w * .54} 0Z`, f: R, t: { b: [-w * .54, -h, w * 1.08, h], dir: [1, 0], lo: 0, hi: .85, c: '#2E100A', step: 6 } }, { d: rect(-w * .52, -h - 4, w * 1.04, 13), f: '#5A2415' }, { d: rect(-w * .46, -h * .72, w * .92, 9), f: CR, in: 1 }, { d: rect(-w * .47, -h * .58, w * .94, 9), f: CR, in: 1 }];
    cut(g, { x: sx + 32, y: T + 84 }, st(112, 32)); cut(g, { x: sx - 10, y: T + 92 }, st(146, 42));
    // 锈水塔
    cut(g, { x: d.x + 96, y: T + 74 }, [{ d: 'M-34 0L-24 -62M34 0L24 -62M-32 -8L28 -40M32 -8L-28 -40', s: '#3A2A1A', w: 7 }, { d: rect(-40, -132, 80, 74), f: '#A65A2A', t: { b: [-40, -132, 80, 74], dir: [1, .3], lo: 0, hi: .85, c: '#4A2110', step: 6.5 } }, { d: 'M-46 -130L0 -160L46 -130Z', f: '#4A2A18' }, { d: rect(-46, -66, 92, 9), f: '#4A2A18' }, { d: 'M0 -126L34 -96L0 -66L-34 -96Z', f: INK, in: 1 }, { d: 'M0 -119L25 -96L0 -73L-25 -96Z', f: CR, in: 1 }, { d: 'M3 -116L-9 -94L-2 -94L-5 -76L9 -99L1 -99Z', f: INK, in: 1 }]);
    // 齿轮从侧边探出来
    const gear = []; for (let i = 0; i < 12; i++) for (const [a, r] of [[-.17, 50], [-.11, 64], [.11, 64], [.17, 50]]) { const t = i / 12 * K.TAU + a; gear.push([Math.cos(t) * r, Math.sin(t) * r]); }
    cut(g, { x: x0 + 14, y: f.y - 8 }, [{ d: pg(gear), f: '#9A6A2A', t: { b: [-64, -64, 128, 128], dir: [.2, 1], lo: 0, hi: .7, c: '#3A2410', step: 7 } }, { d: circ(0, 0, 38), f: D, in: 1 }, { d: 'M-42 0H42M-21 -36L21 36M21 -36L-21 36', s: '#C98C32', w: 11, in: 1 }, { d: circ(0, 0, 16), f: '#C98C32', in: 1 }, { d: circ(0, 0, 7), f: D, in: 1 }]);
    // 货箱
    const y = m.y + 50; cut(g, { x: x0 + 8, y: y - 124, r: -.05 }, crate(76, 62)); cut(g, { x: x0 + 98, y: y - 28, r: .07 }, crate(58, 56));
    cut(g, { x: x0 + 14, y: y - 46 }, crate(112, 92)); g.save(); g.translate(x0 + 14, y - 42); g.fillStyle = '#5E2408'; g.font = '700 23px Pulp, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.scale(.84, 1); g.fillText('FAIRFAX', 0, 0); g.restore();
    // 炮弹
    const q = m.x + 115; cut(g, { x: q + 112, y: y - 2, r: .05 }, shell(108)); cut(g, { x: q + 24, y, r: -.05 }, shell(100)); cut(g, { x: q + 69, y: y + 3 }, shell(124)); },
};
