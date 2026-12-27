// 耶洗别：旧教堂改的台球厅。整块地剪成尖拱花窗，外圈是官方场景里那种火焰纹彩玻璃；左边竖着球杆，右边一杯点着的边车和台球
import { cut, plate, circ, rect, pg, CR, INK } from './t1/cut.js';
export default {
  edge: 6,
  shape(b, { rough }) { const p = plate(b, 'inferno'), n = plate(b, 'npc:hank'), w = 162, T = p.y, B = n.y + 88; const arch = [[-w, -70], [-w + 4, -118], [-w + 17, -160], [-w + 38, -194], [-w + 68, -222], [-w + 108, -246], [0, -272]]; const L = arch.map(q => [p.x + q[0], T + q[1]]), R = arch.slice(0, -1).reverse().map(q => [p.x - q[0], T + q[1]]); return rough([[p.x - w - 4, B], ...L, ...R, [p.x + w + 4, B]], 'jz', 2.2, 60); },
  fill(g, b, K) { const p = plate(b, 'inferno'), cx = p.x, r = K.rng('glass'); g.fillStyle = '#2A1030'; g.fillRect(b.x0, b.y0, b.w, b.h); g.lineJoin = 'round'; g.strokeStyle = '#140a14';
    // 一层层往上窜的火焰形玻璃，下面的压着上面的；越往上越亮
    const F = ['M0 6C-30 -4 -34 -40 -12 -78C-8 -58 0 -54 4 -60C10 -70 8 -82 2 -96C34 -66 34 -14 0 6Z', 'M0 6C-32 -10 -28 -50 6 -96C4 -70 30 -58 24 -28C22 -10 12 2 0 6Z'], I = 'M0 -2C-15 -12 -13 -34 0 -54C3 -40 14 -34 12 -20C11 -10 6 -4 0 -2Z', H = b.y1 - b.y0; let row = 0;
    for (let y = b.y0 + 34; y < b.y1 + 60; y += 47, row++) for (let i = -5; i <= 5; i++) { const x = cx + (i + (row % 2) * .5) * 45, u = K.clamp((y - b.y0) / H + (r() - .5) * .3, 0, .999), c = u < .3 ? ['#E9B44C', '#F0DDA0', '#E0702E'] : u < .66 ? ['#E0702E', '#C8343B', '#E9B44C', '#D9482F'] : ['#C8343B', '#8E2F5A', '#5B2A6E', '#E0702E']; const j = Math.floor(r() * c.length), P = new Path2D(F[Math.floor(r() * 2)]), Q = new Path2D(I); g.save(); g.translate(x, y); g.scale(r() < .5 ? -1.02 : 1.02, 1); g.fillStyle = r() < .1 ? '#3F7F86' : c[j]; g.fill(P); g.lineWidth = 5.4; g.stroke(P); g.fillStyle = c[(j + 1) % c.length]; g.fill(Q); g.lineWidth = 4; g.stroke(Q); g.restore(); }
    // 花窗的石头窗框：里面一道细拱
    g.strokeStyle = '#140a14'; g.lineWidth = 9; g.beginPath(); b.pts.forEach((q, i) => { const X = cx + (q[0] - cx) * .955, Y = b.label.y + 40 + (q[1] - b.label.y - 40) * .965; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.stroke();
    K.halftone(g, b.x0, b.y1 - 220, b.w, 220, (x, y) => .6 * K.clamp((y - b.y1 + 220) / 220, 0, 1), { step: 9, color: '#1a0a1e' }); },
  over(g, b, K) { const p = plate(b, 'inferno'), n = plate(b, 'npc:hank'), xL = p.x - 134, xR = p.x + 150;
    // 两根球杆
    const cue = (x, y, L, r, wrap) => cut(g, { x, y, r }, [{ d: `M-3.6 ${-L}H3.6L8.5 0H-8.5Z`, f: '#D9A25A', t: { b: [-9, -L, 18, L], dir: [1, 0], lo: 0, hi: .7, c: '#7A431C', step: 5 } }, { d: `M-7.4 ${-L * .3}H7.4L8.5 0H-8.5Z`, f: wrap }, { d: `M-7.6 ${-L * .3}H7.6V${-L * .3 + 7}H-7.6ZM-8 -20H8V-13H-8Z`, f: CR, in: 1 }, { d: rect(-4, -L - 6, 8, 9), f: '#3F7F86' }], { edge: 3, sh: [6, 8] });
    cue(xL - 14, n.y + 58, 420, .055, '#2A1233'); cue(xL + 2, n.y + 62, 392, -.04, '#8E2130');
    // 点着的边车
    cut(g, { x: xR + 2, y: p.y + 48, s: 1.12 }, [{ d: 'M-22 -74C-34 -98 -14 -108 -16 -132C0 -120 -2 -108 4 -102C6 -116 14 -122 12 -140C32 -118 34 -96 22 -74Z', f: '#E0702E' }, { d: 'M-12 -74C-18 -88 -4 -94 -6 -108C6 -100 4 -92 10 -88C14 -94 14 -98 14 -102C22 -92 20 -82 14 -74Z', f: '#F6D06A', in: 1 }, { d: 'M-42 -78H42C40 -46 20 -36 5 -34V-6L26 4V9H-26V4L-5 -6V-34C-20 -36 -40 -46 -42 -78Z', f: '#D8D2C2', t: { b: [-42, -78, 84, 88], dir: [1, .2], lo: -.1, hi: .75, c: '#5B4A6E', step: 5.5 } }, { d: 'M-36 -70H36C32 -50 16 -42 0 -42C-16 -42 -32 -50 -36 -70Z', f: '#E07A2E', in: 1 }, { d: 'M22 -86A15 15 0 0 1 52 -82L37 -74Z', f: '#E9B44C' }]);
    // 三颗球，八号在前
    const ball = (x, y, r, c, stripe, eight) => cut(g, { x, y }, [{ d: circ(0, 0, r), f: stripe ? '#EDE2C8' : c }, ...(stripe ? [{ d: `M${-r} -9Q0 -16 ${r} -9V11Q0 18 ${-r} 11Z`, f: c, in: 1 }] : []), { d: circ(0, 0, r), f: 'rgba(0,0,0,0)', t: { b: [-r, -r, 2 * r, 2 * r], dir: [.6, 1], lo: -.5, hi: .75, c: INK, step: 5.5 }, in: 1 }, { d: circ(eight ? -2 : 3, -1, r * .44), f: '#EDE2C8', in: 1 }, ...(eight ? [{ d: circ(-2, -6.4, 4) + circ(-2, 3.6, 5), s: INK, w: 3.4, in: 1 }] : [])], { edge: 3.6 });
    ball(xR + 14, n.y - 60, 26, '#C8343B', false); ball(xR - 14, n.y - 14, 29, '#E9B44C', true); ball(xR + 14, n.y - 2, 32, '#17121a', false, true); },
};
