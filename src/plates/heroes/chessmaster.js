// 所罗门：名牌架在他那张官方棋盘桌上。指到他，棋盘从桌下一格格铺到地图上，棋子自己走一盘真能将死的残局：
// 1.马 g4–f6（走日字，看住 g8 和 h7）  兵 e6–e5  2.后 d7–h7，将死。每走一步拍一下钟。棋子都是官方模型
import { strip, Parts, ease, seg, hash, clamp, lerp, TAU } from '../kit/draw.js';
const F = 'fx/chessmaster/', TILT = -1.1;
const TW = 50, TH = 27, X0 = -25, Y0 = 297; // 棋盘右上角那一块：d–h 列，8–4 行
const sq = (f, r) => [X0 + ('defgh'.indexOf(f) + .5) * TW, Y0 + (8 - r + .5) * TH + 5];
const P = { // img、棋盘上的高度、桌上的位置和高度
  q: { img: 'queen', h: 98, t: [-8, 243, 92] }, n: { img: 'knight', h: 78, t: [14, 249, 68] }, k: { img: 'king', h: 86, t: [213, 240, 78] }, p: { img: 'pawn', h: 40, t: [195, 236, 34] },
};
const AR = { queen: .453, knight: .407, king: .373, pawn: .533 };
const LOOP = 7.4, PUSH = [1.0, 1.85, 2.75]; // 拍钟的时刻
const hop = (a, b, u, H) => [lerp(a[0], b[0], ease.io(u)), lerp(a[1], b[1], ease.io(u)) - Math.sin(Math.PI * u) * H];
// 循环里 u 秒时四枚棋子的样子：位置、倾斜、压扁
function scene(u) {
  const g4 = sq('g', 4), f6 = sq('f', 6), d7 = sq('d', 7), h7 = sq('h', 7), h8 = sq('h', 8), e6 = sq('e', 6), e5 = sq('e', 5); const o = {};
  { const c = seg(u, .28, .5), j = seg(u, .5, .92), l = seg(u, .92, 1.2), b = seg(u, 6.0, 6.5); const p = b > 0 ? hop(f6, g4, b, 46) : hop(g4, f6, j, 96); o.n = { p, r: j > 0 && j < 1 ? -.32 * Math.sin(j * TAU * .8) : 0, sy: 1 - .16 * Math.sin(c * Math.PI) * (j ? 0 : 1) - .2 * Math.sin(l * Math.PI) * (l < 1 ? 1 : 0), flip: b < 1 }; }
  { const m = seg(u, 1.55, 1.72), b = seg(u, 6.1, 6.4); o.p = { p: [e6[0], b > 0 ? lerp(e5[1], e6[1], ease.io(b)) : lerp(e6[1], e5[1], ease.back(m))], r: 0, sy: 1 }; }
  { const w = ease.io(seg(u, 2.05, 2.4)), m = seg(u, 2.4, 2.62), e = seg(u, 2.62, 3.05), b = seg(u, 5.8, 6.35); const x = lerp(d7[0] - 13 * w, h7[0], Math.pow(m, 1.6)); o.q = { p: b > 0 ? hop(h7, d7, b, 54) : [x, d7[1]], r: b > 0 ? 0 : -.13 * w * (1 - m) + (m > 0 && m < 1 ? .3 * m : 0) + (m >= 1 ? .3 * Math.cos(e * 11) * (1 - e) : 0), sy: 1, m }; }
  { const sh = seg(u, 2.62, 3.1), f = seg(u, 3.1, 3.62), bn = u - 3.62, up = ease.back(seg(u, 5.6, 5.95)); const wob = Math.sin(sh * 22) * .11 * sh * (f > 0 ? 0 : 1); const a = f < 1 ? 1.5 * f * f * f : 1.5 - Math.abs(Math.sin(clamp(bn, 0, .5) / .5 * Math.PI * 2)) * .2 * (1 - clamp(bn, 0, .5) / .5); o.k = { p: h8, r: (f > 0 ? a : wob) * (1 - up), sy: 1, fell: f }; }
  return o;
}
function piece(g, api, key, x, y, h, r = 0, sy = 1, flip = false, a = 1) {
  const d = P[key], im = api.image(F + d.img + '.webp'); if (!im.width) return; const w = h * AR[d.img]; g.save(); g.globalAlpha = a; g.translate(x, y);
  g.fillStyle = 'rgba(8,10,10,.5)'; g.beginPath(); g.ellipse(4 + Math.sin(Math.abs(r)) * h * .45, 1, w * .52 + Math.sin(Math.abs(r)) * h * .4, 5, 0, 0, TAU); g.fill();
  if (r) { const e = Math.sign(r) * w * .42; g.translate(e, 0); g.rotate(r); g.translate(-e, 0); } g.scale(flip ? -1 : 1, sy); g.drawImage(im, -w / 2, -h + 4, w, h); g.restore();
}
const dial = (cx, id) => `<circle cx="${cx}" cy="21" r="8.6" fill="#F0E4C8" stroke="#1b1512" stroke-width="1.6"/>${[0, 90, 180, 270].map(a => `<path d="M${cx} 14.4V16.4" stroke="#1b1512" stroke-width="1.4" transform="rotate(${a} ${cx} 21)"/>`).join('')}<path class="ck-${id}" d="M${cx - .9} 22L${cx} 14.6L${cx + .9} 22Z" fill="#a5392a" style="transform-origin:${cx}px 21px"/><path d="M${cx - .8} 21.6L${cx + 4.4} 24" stroke="#1b1512" stroke-width="1.6"/>`;
export default {
  id: 'chessmaster', tilt: TILT, cut: [[7, 9], [195, 3], [197, 250], [3, 251]],
  logo: { x: 103, y: 198, maxW: 148, maxH: 62 }, strip: { x: 100, y: 280, rot: -.6, bg: '#23584b', size: 17 },
  front: ({ A, svgEl }) => `<img class="cm-pc cm-k" src="${A}${F}king.webp" alt="" style="left:198px;top:165px;height:78px"><img class="cm-pc cm-p" src="${A}${F}pawn.webp" alt="" style="left:186px;top:204px;height:34px"><img class="cm-tb" src="${A}${F}table.webp" alt="" style="left:-24px;top:218px;width:248px;height:82px"><img class="cm-pc" src="${A}${F}queen.webp" alt="" style="left:-29px;top:154px;height:92px"><img class="cm-pc" src="${A}${F}knight.webp" alt="" style="left:0px;top:185px;height:68px">`
    + svgEl(`<path d="M4 10L46 8L50 37L1 38Z" fill="rgba(0,0,0,.5)" transform="translate(3 4)"/><path class="ck-pl" d="M9 4H19V12H9Z" fill="#d8b45a" stroke="#1b1512" stroke-width="1.6"/><path class="ck-pr" d="M31 4H41V12H31Z" fill="#d8b45a" stroke="#1b1512" stroke-width="1.6"/><path d="M4 10L46 8L50 37L1 38Z" fill="#7a4526" stroke="#1b1512" stroke-width="2" stroke-linejoin="round"/><path d="M4 10L46 8L46.8 13L3.6 15Z" fill="#a8663a"/><path d="M25 9V37" stroke="#1b1512" stroke-width="1.2"/>${dial(14.5, 'l')}${dial(36, 'r')}`, { x: 0, y: 0, w: 52, h: 42, cls: 'cm-ck' }).replace('left:0px;top:0px', 'left:140px;top:211px'),
  css: `.p-chessmaster .cm-tb{filter:drop-shadow(5px 8px 0 rgb(0 0 0/.5))}.p-chessmaster .cm-pc{filter:drop-shadow(3px 3px 0 rgb(0 0 0/.45));transition:opacity .2s .1s}.p-chessmaster.live .cm-pc{opacity:0;transition:none}.p-chessmaster .cm-ck{overflow:visible}.p-chessmaster .pl-strip{z-index:2}`,
  tick(api, s) {
    const u = s.reduced ? 0 : (s.t - .55) % LOOP, near = i => { const d = u - PUSH[i]; return d > -.1 && d < .16 ? 1 - Math.abs(d / .16) : 0; }; const c = s.on && !s.reduced; const l = c ? Math.max(near(0), near(2)) : 0, r = c ? near(1) : 0; const whiteTurn = u < PUSH[0] || (u > PUSH[1] && u < PUSH[2]);
    const st = s.st; if (c) { st.a = (st.a || 0) + (whiteTurn ? s.dt * 60 : 0); st.b = (st.b || 0) + (!whiteTurn && u < PUSH[1] ? s.dt * 60 : 0); } const set = (q, v) => { const e = api.$(q); if (e) e.style.transform = v; }; set('.ck-pl', `translateY(${(5 * (l || (whiteTurn ? 0 : .5))).toFixed(1)}px)`); set('.ck-pr', `translateY(${(5 * (r || (whiteTurn ? .5 : 0))).toFixed(1)}px)`); set('.ck-l', `rotate(${st.a || 0}deg)`); set('.ck-r', `rotate(${st.b || 0}deg)`); set('.cm-ck', `translateY(${((l + r) * 2).toFixed(1)}px)`);
  },
  world(g, s) { // 棋盘：先是桌下这一角真棋盘，再往四周淡开
    g.translate(100, 143); g.rotate(TILT * Math.PI / 180); g.translate(-100, -143); const u = s.reduced ? 3.9 : (s.t - .55) % LOOP, t = s.reduced ? 9 : s.t, K = s.on ? 1 : s.k;
    const hot = u > .92 && u < 5.6 ? { '2,2': .8 } : {}; if (u > .28 && u < 1.1) { hot['3,4'] = hot['3,3'] = hot['3,2'] = .55; hot['2,2'] = 1; } if (u > 2.4 && u < 5.6) for (let i = 0; i < 5; i++) hot[`${i},1`] = seg(u, 2.4 + i * .05, 2.46 + i * .05) * (i === 4 ? 1 : .55); if (u > 3.1 && u < 5.6) hot['4,0'] = 2;
    for (let r = -7; r < 9; r++) for (let c = -5; c < 10; c++) {
      const cx = X0 + (c + .5) * TW, cy = Y0 + (r + .5) * TH, inn = c >= 0 && c < 5 && r >= 0 && r < 5, d = Math.hypot(cx - 100, (cy - 280) * 1.5); if (d > 400) continue; const q = ease.back(clamp((t - .06 - d / 950) / .26, 0, 1)) * K; if (q <= .02) continue; const lt = (r + c + 10) % 2 === 1; if (!inn && lt) continue;
      const fade = inn ? 1 : .62 * (1 - d / 400), w = TW / 2 * q - .4, h = TH / 2 * q - .4, j = i => (hash(r * 7 + c, i) - .5) * 1.8; const y = cy + (1 - q) * 14; g.globalAlpha = fade * K;
      const pt = [[cx - w + j(1), y - h + j(2)], [cx + w + j(3), y - h + j(4)], [cx + w + j(5), y + h + j(6)], [cx - w + j(7), y + h + j(8)]]; const path = (dx, dy) => { g.beginPath(); pt.forEach((p, i) => i ? g.lineTo(p[0] + dx, p[1] + dy) : g.moveTo(p[0] + dx, p[1] + dy)); g.closePath(); g.fill(); };
      if (inn) { g.fillStyle = '#0b1312'; path(3, 7); } g.fillStyle = inn ? (lt ? '#CDC4A2' : '#2C6052') : '#2C6052'; path(0, 0); const H = inn && hot[`${c},${r}`]; if (H) { g.globalAlpha = Math.min(.8, .62 * H) * K; g.fillStyle = H === 2 ? '#B23A2A' : '#E2B24A'; path(0, 0); }
    }
    const e = seg(t, .45, .8) * K; if (e > 0) { g.globalAlpha = e; g.strokeStyle = '#E9DCC5'; g.lineWidth = 3; g.beginPath(); const R = X0 + TW * 5 + 3, T = Y0 - 3; g.moveTo(lerp(R, X0, e), T); g.lineTo(R, T); g.lineTo(R, lerp(T, Y0 + TH * 5 + 14, e)); g.stroke(); g.fillStyle = '#E9DCC5'; g.font = '700 12px Pulp'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'defgh'].forEach((c, i) => g.fillText(c.toUpperCase(), X0 + (i + .5) * TW, Y0 + TH * 5 + 13)); [8, 7, 6, 5, 4].forEach((n, i) => g.fillText(n, R + 11, Y0 + (i + .5) * TH)); }
  },
  fx(g, s, api) {
    const S = s.st, D = S.d ||= new Parts(40), K = s.on ? 1 : s.k, t = s.t, u = s.reduced ? 3.9 : (t - .55) % LOOP, o = scene(Math.max(0, u)); const ent = i => s.reduced ? 1 : seg(t, .02 + i * .06, .42 + i * .06);
    const list = ['q', 'n', 'k', 'p'].map((key, i) => { const d = P[key], q = o[key], e = ent(i); if (e >= 1) return { key, x: q.p[0], y: q.p[1], h: d.h, r: q.r, sy: q.sy, flip: q.flip, base: key === 'q' ? sq('d', 7)[1] : key === 'k' ? sq('h', 8)[1] : key === 'p' ? q.p[1] : u > .5 && u < 6.4 ? sq('f', 6)[1] : sq('g', 4)[1] }; const p = hop(d.t, q.p, e, 40 + i * 6); return { key, x: p[0], y: p[1], h: lerp(d.t[2], d.h, e), r: Math.sin(e * Math.PI) * (i % 2 ? .3 : -.3), sy: 1, flip: q.flip && e > .5, base: q.p[1] }; }).sort((a, b) => a.base - b.base);
    if (o.q.m > 0 && u < 2.8) { const a = 1 - seg(u, 2.6, 2.8), x0 = sq('d', 7)[0], x1 = o.q.p[0], y = sq('d', 7)[1]; g.globalAlpha = a * K; [['#E9DCC5', -72, 5], ['#E2B24A', -46, 9], ['#E9DCC5', -24, 4], ['#2C6052', -58, 7]].forEach(([c, dy, h], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(lerp(x0, x1, .15 * i) - 10, y + dy); g.lineTo(x1, y + dy - h / 2); g.lineTo(x1, y + dy + h / 2); g.fill(); }); }
    const hit = (n, at, x, y, c) => { if (!s.reduced && u >= at && (S.h ||= {})[n] !== Math.floor((t - .55) / LOOP)) { S.h[n] = Math.floor((t - .55) / LOOP); for (let i = 0; i < c; i++) { const a = -Math.PI * (i + .5) / c; D.add({ x, y, vx: Math.cos(a) * (70 + 60 * hash(i, at)), vy: Math.sin(a) * 60 * hash(i, 3) - 20, g: 240, life: .5, s: 3 + 3 * hash(i, 5) }); } } }; const f6 = sq('f', 6), h8 = sq('h', 8), h7 = sq('h', 7); hit('n', .92, f6[0], f6[1], 9); hit('q', 2.62, h7[0], h7[1], 8); hit('k', 3.62, h8[0] + 46, h8[1], 10);
    for (const q of list) piece(g, api, q.key, q.x, q.y, q.h, q.r, q.sy, q.flip, K);
    D.step(s.dt); D.draw((p, q) => { g.globalAlpha = (1 - q) * K; g.fillStyle = '#CDC4A2'; g.fillRect(p.x, p.y, p.s, p.s * .7); });
    const z = s.reduced ? 1 : ease.back(seg(u, 3.62, 3.82)) * (1 - seg(u, 5.4, 5.6)); if (z > .02) { g.save(); g.globalAlpha = 1; g.translate(100, 392); g.scale(2 - Math.min(z, 1), 2 - Math.min(z, 1)); strip(g, '将死', 0, -18, { bg: '#B23A2A', font: 'zh', size: 25, rot: -.06, pad: 12, alpha: Math.min(1, z) * K }); g.restore(); }
  },
};
