// 希弗：名牌边上扎着五把锯齿猎刀，油头里插着把梳子。
// 指上去：飞刀一把接一把甩出去钉在四周，跟着一刀把名牌斜着劈成两半，淌着血再拍回去；放倒一个，理理头发，再把刀收回来
import { ease, seg, hash, lerp, splat, poly, strip, INK, CREAM, TAU } from '../kit/draw.js';
import { D, at, svgShapes, drawShapes, shards, burst } from '../kit/p05_bits.js';
const RED = '#C4261F', DK = '#7d1512', DD = '#4d0c0c';
// 照“锯齿飞刀”技能图标：宽刃、刀背锯齿、刃上一道长孔。刀尖朝 +x
const saw = []; for (let i = 0; i < 6; i++) saw.push([6 + i * 5, -6.6], [8.6 + i * 5, -4.2], [9.4 + i * 5, -6.6]);
const handle = [['#241a1a', [[-37, -5], [-3, -5.5], [-3, 5.5], [-37, 5.5], [-39, 0]]], ['#5a2a24', [[-36, -4], [-4, -4.4], [-4, -.5], [-36, -.5]]], ...[-31, -23, -15].map(x => ['#15100f', [[x, -5], [x + 3, -5], [x + 1, 5.4], [x - 2, 5.4]]]), ['#a9a096', [[-4, -10], [1, -10], [2, 10], [-3, 10]]]];
const blade = [['#dfe3e0', [[1, -6.8], ...saw, [40, -6.6], [56, 1], [48, 6], [36, 7], [1, 7]]], ['#8f9896', [[1, -6.8], ...saw, [40, -6.6], [50, -1.8], [1, -1]]], ['#241a1a', [[13, -1], [30, -1], [32, 1], [30, 2.4], [13, 2.4]]], [CREAM, [[1, 5], [36, 5], [48, 4.6], [56, 1], [48, 6], [36, 7], [1, 7]]]];
const knife = [...blade, ...handle], clipX = (p, X) => { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (a[0] <= X) o.push(a); if ((a[0] - X) * (b[0] - X) < 0) o.push([X, a[1] + (b[1] - a[1]) * (X - a[0]) / (b[0] - a[0])]); }); return o; }, STUCK = knife.map(([c, p]) => [c, clipX(p, 37)]);
const slit = [[27, -10], [34, -3], [42, -12], [38, -1], [46, 3], [37, 4], [40, 12], [32, 6], [26, 10], [30, 1]];
const S0 = .74, HOME = [[166, -9, 104], [222, 58, 171], [226, 128, 190], [218, 190, 160], [-15, 148, 14]];                 // 刀柄根部、朝向
const PIN = [[92, -84, 78], [226, -52, 128], [252, 118, 176], [234, 206, 196], [-26, -46, 48]];                        // 甩出去后钉在哪
const knifeSvg = ([x, y, r], i) => `<g class="sk">${svgShapes([['#2a0b0b', slit], ...STUCK], { x, y, r, s: S0, line: 2.2 })}</g>`;
const drip = (x, y, l, w = 4) => `<path d="M${x - w} ${y}L${x + w} ${y - 1}L${x + w * .6} ${y + l * .55}L${x + w * .7} ${y + l * .85}L${x} ${y + l}L${x - w * .7} ${y + l * .82}L${x - w * .5} ${y + l * .5}Z" fill="${DK}"/><path d="M${x - w} ${y}L${x} ${y}L${x - w * .1} ${y + l * .6}L${x - w * .5} ${y + l * .5}Z" fill="${RED}"/>`;
// 梳子：黑胶木，齿朝下
const comb = [['#2b2323', [[-27, -7], [27, -8], [29, -2], [-28, -1]]], ['#6b5a55', [[-26, -6], [26, -7], [26, -5.4], [-26, -4.4]]], ...Array.from({ length: 13 }, (_, i) => ['#2b2323', [[-27 + i * 4.3, -2], [-24.6 + i * 4.3, -2], [-25 + i * 4.3, 8], [-26.6 + i * 4.3, 8]]])];
const CUT = [[-60, 216], [260, 56]], cl = Math.hypot(320, 160), U = [320 / cl, -160 / cl], N = [U[1], -U[0]]; // N 指向左上那半
const half = k => k ? `polygon(-60px 216px,260px 56px,260px 460px,-60px 460px)` : `polygon(-60px 216px,260px 56px,260px -260px,-60px -260px)`;
const C = 5.2, T = { throw: .04, gap: .085, slash: .82, close: 1.92, comb: 2.35, back: 3.95 };
const state = p => { const op = p < T.slash + .05 ? 0 : p < T.close ? ease.out(seg(p, T.slash + .05, T.slash + .24)) * (1 + .12 * seg(p, T.slash + .24, T.close - .16)) * (1 - ease.in(seg(p, T.close - .15, T.close))) : 0; return { op }; };
const edgeX = [[0, 186], [200, 86]]; // 裂口露在名牌里的那一段
export default {
  id: 'shiv', tilt: -1.6, cut: [[5, 6], [195, 3], [197, 254], [3, 257]], logo: { y: 206 },
  back: ({ svgEl }) => svgEl(`<g transform="translate(116 -10) rotate(58)" class="cb">${svgShapes(comb, { line: 2 })}</g>`, { x: -40, y: -80, w: 280, h: 160 }),
  front: ({ svgEl }) => svgEl(`<g class="sk">${drip(194, 72, 34)}${drip(196, 138, 22, 3)}${drip(3, 158, 28)}${drip(159, 22, 20, 3)}</g>` + HOME.map(knifeSvg).join(''), { x: -80, y: -90, w: 360, h: 420 }),
  css: `.p-shiv .sk,.p-shiv .cb{transition:opacity .16s .12s}.p-shiv.live .sk{opacity:0;transition:none}.p-shiv.combing .cb{opacity:0;transition:none}.p-shiv.cut .pl-body>*:not(.sv-h):not(.pl-fx){visibility:hidden}.p-shiv .sv-h{z-index:2;visibility:visible}.p-shiv .sv-h>*{position:absolute;left:0;top:0;display:block}.p-shiv .sv-h>span{width:200px;height:260px}`,
  clean(api, S) { if (S?.h) { S.h.forEach(e => e.remove()); S.h = null; } api.el.classList.remove('cut', 'combing'); api.body.style.translate = ''; },
  leave(api) { api.body.style.translate = ''; api.el.classList.remove('combing'); },
  tick(api, s) {
    const S = s.st, t = s.reduced ? 1.4 : s.t, p = t % C, { op } = state(p), d = op * (s.on ? 1 : s.k); if (!s.on && s.k === 0) return this.clean(api, S);
    // 劈开：把名牌本体照样复制两份，各留一半，再往两边错开
    if (d > .001 && !S.h && s.on) { const src = [...api.body.children].filter(e => !e.classList.contains('pl-fx')); S.h = [0, 1].map(k => { const w = document.createElement('span'); w.className = 'sv-h'; w.style.clipPath = half(k); w.append(...src.map(e => e.cloneNode(true))); api.body.insertBefore(w, api.body.querySelector('.pl-fx')); return w; }); api.el.classList.add('cut'); }
    if (S.h) { if (d <= .001) { S.h.forEach(e => e.remove()); S.h = null; api.el.classList.remove('cut'); } else S.h.forEach((e, k) => { const g = k ? -1 : 1; e.style.transform = `translate(${(N[0] * 12 * d * g - U[0] * 7 * d * g).toFixed(2)}px,${(N[1] * 12 * d * g - U[1] * 7 * d * g).toFixed(2)}px) rotate(${(-1.6 * d * g).toFixed(2)}deg)`; }); }
    if (s.on && !s.reduced) { api.el.classList.toggle('combing', p > T.comb - .1 && p < T.comb + 1.15); let kx = 0, ky = 0; for (let i = 0; i < 5; i++) { const a = p - T.throw - i * T.gap, b = p - T.back - .22 - i * .09; if (a > 0 && a < .12) { kx -= Math.cos(HOME[i][2] * D) * -5 * (1 - a / .12); } if (b > 0 && b < .14) { kx += Math.cos(HOME[i][2] * D) * 5 * (1 - b / .14); ky += Math.sin(HOME[i][2] * D) * 5 * (1 - b / .14); } } const c = p - T.close; if (c > 0 && c < .3) { const q = Math.exp(-c * 14) * Math.cos(c * 60) * 5; kx += q * N[0]; ky += q * N[1]; } api.body.style.translate = `${kx.toFixed(1)}px ${ky.toFixed(1)}px`; }
  },
  // 飞出去的刀钉在地图上，画在名牌后面
  world(g, s) {
    const t = s.reduced ? 1.4 : s.t, p = t % C; g.globalAlpha = s.k;
    for (let i = 0; i < 5; i++) { const t0 = T.throw + i * T.gap, q = (p - t0) / .17, r = (p - T.back - i * .09) / .22, H = HOME[i], P = PIN[i]; if (q < 1 && !s.reduced || r > 0) continue; const w = p - t0 - .17, wob = Math.sin(w * 60) * 9 * Math.exp(-w * 9);
      g.fillStyle = 'rgba(0,0,0,.45)'; at(g, P[0] + 6, P[1] + 9, (P[2] + wob) * D, S0 * 1.06, () => { poly(g, [[-38, -5], [34, -6], [34, 7], [-38, 6]]); g.fill(); });
      at(g, P[0], P[1], (P[2] + wob) * D, S0 * 1.06, () => { g.fillStyle = '#0b0707'; poly(g, slit); g.fill(); drawShapes(g, STUCK, { line: 2.2 }); });
      if (w < .3) shards(g, P[0] + Math.cos(P[2] * D) * 26, P[1] + Math.sin(P[2] * D) * 26, w, { n: 7, r: 26, spread: 6, seed: i + 2, cols: ['#8c8073', '#4b433d'], life: .3, size: 4 }); }
  },
  fx(g, s) {
    const t = s.reduced ? 1.4 : s.t, p = t % C, k = s.k; g.globalAlpha = k;
    // 还插在边上的、正在飞的
    for (let i = 0; i < 5 && !s.reduced; i++) { const t0 = T.throw + i * T.gap, q = (p - t0) / .17, rt = T.back + i * .09, r = (p - rt) / .22, H = HOME[i], P = PIN[i];
      if (q <= 0 || r >= 1) { const w = p - rt - .22, wob = r >= 1 ? Math.sin(w * 60) * 8 * Math.exp(-w * 9) : q > -.6 ? -10 * seg(q, -.6, 0) : 0; at(g, H[0], H[1], (H[2] + wob) * D, S0, () => { g.fillStyle = '#2a0b0b'; poly(g, slit); g.fill(); drawShapes(g, STUCK, { line: 2.2 }); }); continue; }
      const fl = q < 1 ? [H, P, q, 1] : r > 0 ? [P, H, ease.in(r) * .5 + r * .5, -1] : null; if (!fl) continue; const [A, B, u, sg] = fl, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u) - Math.sin(u * Math.PI) * 14, a = lerp(A[2], B[2] + 360 * sg, u) * D; for (let m = 2; m; m--) at(g, lerp(x, A[0], m * .13), lerp(y, A[1], m * .13), a - m * .5 * sg, S0, () => { g.globalAlpha = k * .22; g.fillStyle = CREAM; poly(g, blade[0][1]); g.fill(); g.globalAlpha = k; }); at(g, x, y, a, S0 * (1 + .25 * Math.sin(u * Math.PI)), () => drawShapes(g, knife, { line: 2.2 })); }
    // 一刀：先一线白光，再裂开见血
    const c = p - T.slash, { op } = state(p), d = op * (s.on ? 1 : k);
    if (d > .001) { const w = 12.4 * d, pt = (x, sg, o = 0) => { const y = 186 - .5 * x; return [x + N[0] * (w * sg + o) - U[0] * 7 * d * sg, y + N[1] * (w * sg + o) - U[1] * 7 * d * sg]; };
      for (const sg of [1, -1]) { const o = [], q = []; for (let i = 0; i <= 26; i++) { const x = 2 + i * 7.55; o.push(pt(x, sg, -sg * (1 + 2.6 * hash(i, sg + 4)))); q.push(pt(x, sg, sg * (1.5 + (i % 2 ? 4.5 : 1) * hash(i, sg + 7)))); } poly(g, [...o, ...q.reverse()]); g.fillStyle = sg > 0 ? DK : RED; g.fill(); }
      // 两半之间拉着的血丝，拉到一定程度就断
      for (const i of [0, 1, 2, 3]) { const x = [30, 84, 104, 171][i], a = pt(x, 1), b = pt(x + [9, -8, 5, -10][i], -1), th = (1 - seg(p, T.slash + .24 + i * .13, T.slash + .5 + i * .16)) * (2 + 2.4 * hash(i, 3)); if (s.reduced || th < .2) continue; const m = [(a[0] + b[0]) / 2 + 1, (a[1] + b[1]) / 2 + 2]; g.fillStyle = DK; poly(g, [[a[0] - 5, a[1]], [a[0] + 5, a[1] - 2], [m[0] + th * .4, m[1]], [b[0] + 5, b[1] - 2], [b[0] - 5, b[1]], [m[0] - th * .4, m[1]]]); g.fill(); } }
    // 裂缝合上以后还渗着血
    const bl = seg(p, T.slash + .2, T.slash + .7), fade = s.reduced ? 1 : 1 - seg(p, T.back - .5, T.back); if (bl > 0 && fade > 0) { g.globalAlpha = k * fade; if (p > T.close - .02) { g.beginPath(); for (let i = 0; i <= 12; i++) { const x = 4 + i * 16, h = 1.6 + 1.8 * hash(i, 8); g[i ? 'lineTo' : 'moveTo'](x, 186 - .5 * x - h); } for (let i = 12; i >= 0; i--) { const x = 4 + i * 16, h = 1.4 + 1.6 * hash(i, 9); g.lineTo(x, 186 - .5 * x + h); } g.closePath(); g.fillStyle = DK; g.fill(); }
      for (let i = 0; i < 8; i++) { const x = 14 + i * 24 + hash(i, 5) * 9, y = 186 - .5 * x + N[1] * -12 * d + 1, L = (12 + 40 * hash(i, 6)) * ease.out(seg(p, T.slash + .22 + hash(i, 7) * .3, T.slash + 1.6 + hash(i, 7))), w = 2 + 1.8 * hash(i, 11), X = x - N[0] * 12 * d + U[0] * 7 * d; if (L < 1) continue; g.fillStyle = DK; poly(g, [[X - w * 1.6, y - 1], [X + w * 1.6, y - 2], [X + w * .8, y + L * .4], [X + w, y + L * .86], [X, y + L], [X - w, y + L * .84], [X - w * .7, y + L * .4]]); g.fill(); g.fillStyle = RED; poly(g, [[X - w * 1.4, y - 1], [X, y - 1], [X - w * .1, y + L * .8], [X - w * .7, y + L * .7]]); g.fill(); } g.globalAlpha = k; }
    if (c > -.02 && c < .26 && !s.reduced) { const u = seg(c, 0, .07), v = seg(c, .07, .26), a = [-70, 221], b = [272, 50], hd = lerp(0, 1, u), tl = ease.out(v), P = q => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)], A = P(tl), B = P(hd), M = P((tl + hd) / 2), w = 11 * (1 - v); g.fillStyle = RED; poly(g, [A, [M[0] + N[0] * w * 1.6, M[1] + N[1] * w * 1.6], B, [M[0] - N[0] * w * 1.6, M[1] - N[1] * w * 1.6]]); g.fill(); g.fillStyle = '#fffdf4'; poly(g, [A, [M[0] + N[0] * w, M[1] + N[1] * w], B, [M[0] - N[0] * w, M[1] - N[1] * w]]); g.fill(); }
    if (c > .04 && c < .7) { shards(g, 214, 78, c - .04, { n: 14, r: 62, dir: Math.atan2(U[1], U[0]), spread: 1.7, cols: [RED, DK, RED, CREAM], seed: 7 + Math.floor(t / C), life: .6, size: 6 }); shards(g, 100, 136, c - .04, { n: 9, r: 46, dir: -1.2, spread: 3, cols: [RED, DK], seed: 3, life: .5, size: 4.5 }); }
    const cz = p - T.close; if (cz > 0 && cz < .35) { g.globalAlpha = k * (1 - cz / .35); for (const x of [4, 196]) burst(g, x, 186 - .5 * x, 12 + cz * 70, x, x < 9 ? CREAM : RED, 6); g.globalAlpha = k; shards(g, 100, 136, cz, { n: 12, r: 60, dir: U[1] - .4, spread: 6, cols: [RED, DK], seed: 21, life: .35, size: 5 }); }
    // 放倒一个，理理头发
    const h = p - T.comb; if (h > -.1 && h < 1.2 && !s.reduced) { const e0 = ease.back(seg(h, -.1, .12)), u = ease.io(seg(h, .12, .55)), u2 = ease.io(seg(h, .62, .95)), q = u2 > 0 ? u2 : u, ang = lerp(-168, -28, q) * D, bck = u >= 1 && u2 === 0 ? seg(h, .55, .62) : 0, x = lerp(70 + Math.cos(ang) * 62, 70 + Math.cos(-168 * D) * 62, bck), y = lerp(20 + Math.sin(ang) * 50, 8, bck) - Math.sin(bck * 3) * 20, out = seg(h, 1, 1.2); g.globalAlpha = k * (1 - out); at(g, x, y - 4, ang + Math.PI / 2, e0 * .86, () => { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-24, -3, 54, 12); drawShapes(g, comb, { line: 2 }); }); g.globalAlpha = k;
      const z = h - .98; if (z > 0 && z < .3) { const r = 22 * Math.sin(z / .3 * Math.PI); at(g, 102, -24, z * 1.5, 1, () => { g.fillStyle = '#fffdf4'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, m = i % 2 ? r * .16 : r * (i % 4 ? .7 : 1); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * m, Math.sin(a) * m); } g.closePath(); g.fill(); }); } }
  },
};
