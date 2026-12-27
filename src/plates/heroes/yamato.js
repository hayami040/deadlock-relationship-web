// 大和（本名香织）：第七月的首领，顶着亡兄的名字。头顶一弧七枚月相，家传刀横在牌子下沿。
// 指上去：七枚月一枚枚染红，停一拍，一刀斜斩，名牌沿刀口错开；樱瓣落下（她的本名写作“花桜梨”），哥哥的影子在背后浮起一瞬；刀归鞘，“锵”，名牌合上
import { hash, ease, seg, lerp, clamp, TAU, INK, CREAM, poly, halftone } from '../kit/draw.js';
const F = 'fx/yamato/', RED = '#C8383A', HOT = '#F04A3C', SAYA = '#1d1626';
const MOON = Array.from({ length: 7 }, (_, i) => { const a = (-158 + i * 21.5) * Math.PI / 180, r = i === 6 ? 16 : 10.5; return { x: 100 + Math.cos(a) * 146, y: 104 + Math.sin(a) * 146, r, f: (i + 1) / 7 }; });
const phase = (m, f) => { const k = 1 - 2 * f, r = m.r * .84; if (f >= .99) return `M${m.x - r} ${m.y}A${r} ${r} 0 1 1 ${m.x + r} ${m.y}A${r} ${r} 0 1 1 ${m.x - r} ${m.y}Z`; return `M${m.x} ${m.y - r}A${r} ${r} 0 0 1 ${m.x} ${m.y + r}A${Math.abs(k) * r} ${r} 0 0 ${k > 0 ? 0 : 1} ${m.x} ${m.y - r}Z`; };
const C1 = [236, 34], C2 = [-36, 196], DL = Math.hypot(C2[0] - C1[0], C2[1] - C1[1]), DIR = [(C2[0] - C1[0]) / DL, (C2[1] - C1[1]) / DL]; // 刀口：右上到左下
const lineAt = x => C1[1] + (x - C1[0]) * (C2[1] - C1[1]) / (C2[0] - C1[0]);
const HALF = [[[-80, -160], [300, -160], [300, lineAt(300)], [-80, lineAt(-80)]], [[-80, lineAt(-80)], [300, lineAt(300)], [300, 330], [-80, 330]]].map(p => 'polygon(' + p.map(q => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',') + ')');
const CYC = 6.4, T = { cut: .5, open: .56, close: 2.75 };
const BRO = [[86, -62], [77, -76], [71, -98], [64, -112], [60, -132], [66, -152], [80, -168], [97, -174], [104, -192], [122, -204], [118, -190], [138, -196], [126, -180], [142, -178], [132, -168], [144, -154], [148, -134], [141, -118], [139, -96], [131, -76], [121, -61], [123, -42], [150, -30], [206, -16], [258, 10], [284, 58], [302, 150], [306, 240], [250, 262], [-50, 262], [-106, 240], [-102, 150], [-84, 58], [-58, 10], [-6, -16], [54, -30], [84, -42]];
const petal = (g, x, y, r, a, fl, c) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(1, fl); g.beginPath(); g.moveTo(0, -r); g.lineTo(r * .34, -r * .72); g.quadraticCurveTo(r * .95, 0, 0, r); g.quadraticCurveTo(-r * .95, 0, -r * .34, -r * .72); g.closePath(); g.fillStyle = c; g.fill(); g.restore(); };
export default {
  id: 'yamato', tilt: -1, rough: .8, border: '#E9DCC5', borderW: 5,
  cut: [[4, 8], [152, 2], [197, 30], [196, 252], [30, 257], [3, 240]], box: [[4, 8], [197, 4], [196, 254], [3, 255]],
  logo: { y: 203, maxW: 168, maxH: 58 }, strip: { y: 246, size: 17, rot: -1.5 },
  back: ({ A, svgEl }) => svgEl(`<path d="M${MOON.map(m => m.x.toFixed(1) + ' ' + m.y.toFixed(1)).join('L')}" fill="none" stroke="#C99A55" stroke-width="1.600"/>${MOON.map((m, i) => `<circle cx="${m.x + 3}" cy="${m.y + 4}" r="${m.r + 1}" fill="#000" opacity=".5"/><circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="#191018" stroke="${i === 6 ? RED : '#C99A55'}" stroke-width="1.800"/><path d="${phase(m, m.f)}" fill="${i === 6 ? RED : '#E9DCC5'}"/>`).join('')}`, { x: -80, y: -70, w: 360, h: 200 })
    + `<img class="y-sword" src="${A}${F}katana.webp" alt="" style="left:-38px;top:256px;width:282px">`
    + svgEl(`<g class="y-saya"><path d="M-48 273L-44 262L20 258L142 258.500L143 280L20 281L-40 283Z" transform="translate(4 7)" fill="#000" opacity=".5"/><path d="M-48 273L-44 262L20 258L142 258.500L143 280L20 281L-40 283Z" fill="${SAYA}" stroke="${INK}" stroke-width="2.500"/><path d="M-43 265L20 261L141 261.500V265L20 265.500L-45 269Z" fill="#4a3a63"/><path d="M118 257.500H127V281H118ZM-24 260L-17 259.500V281.500L-24 282Z" fill="#C99A55" stroke="${INK}" stroke-width="1.500"/><path d="M96 256L106 256L104 283L94 283ZM108 256L114 256L112 283L106 283Z" fill="${RED}" stroke="${INK}" stroke-width="1.500"/><path d="M99 281L92 300L97 299L95 309L104 297L106 282Z" fill="${RED}" stroke="${INK}" stroke-width="1.500"/></g>`, { x: -60, y: 240, w: 230, h: 80 }),
  inside: ({ svgEl }) => svgEl(`<path d="M0 232L200 206V260H0Z" fill="#15100f" opacity=".35"/>`),
  front: ({ svgEl }) => svgEl(`<path d="M164 -1L205 25" stroke="${INK}" stroke-width="7"/><path d="M160 -7L209 -3L211 24Z" transform="translate(4 6)" fill="#000" opacity=".5"/><path d="M160 -7L209 -3L211 24Z" fill="#E9DCC5"/><path d="M172 -2.500L205 1L206.500 16.500Z" fill="${RED}"/>`),
  css: `.p-yamato .y-half{display:none;pointer-events:none}.p-yamato .y-half>*{position:absolute;left:0;top:0;display:block}.p-yamato .y-half>span{width:200px;height:260px}.p-yamato.cut .y-half{display:block}.p-yamato.cut .pl-body>*:not(.y-half):not(.pl-back):not(.pl-fx){visibility:hidden}`,
  tick(api, s) {
    const S = s.st, B = api.body; if (!B._h) { const kids = [...B.children].filter(c => !c.matches('.pl-back,.pl-fx,.y-half')); B._h = HALF.map(c => { const h = document.createElement('span'); h.className = 'y-half'; h.style.clipPath = c; kids.forEach(k => { const n = k.cloneNode(true); h.append(n); }); B.append(h); return h; }); }
    const u = s.reduced ? 5 : s.t % CYC, sw = api.$('.y-sword'); const open = ease.out(seg(u, T.open, T.open + .3)) * (1 - ease.in(seg(u, T.close, T.close + .1))), k = open * (s.on ? 1 : ease.in(s.k)), cut = k > .001 && u < CYC;
    if (S.c !== cut) { S.c = cut; api.el.classList.toggle('cut', cut); } const j = u > T.close + .1 ? Math.max(0, 1 - (u - T.close - .1) * 5) * Math.sin(u * 90) * 1.5 : 0;
    if (cut) { const d = 15 * k; B._h[0].style.transform = `translate(${DIR[0] * d}px,${DIR[1] * d}px)`; B._h[1].style.transform = `translate(${-DIR[0] * d * .45 + 1.5 * k}px,${-DIR[1] * d * .45 + 2 * k}px)`; }
    // 刀：先顶出半寸，出鞘（看不见），再归鞘
    const thumb = ease.back(seg(u, 0, .16)) * 9, out = u > T.cut - .05 && u < T.close - .22, back = ease.in(seg(u, T.close - .22, T.close + .06)), x = u < T.cut ? thumb : u < T.close + .06 ? lerp(150, 0, back) : j; sw.style.transform = `translateX(${(x * s.k).toFixed(1)}px)`; sw.style.opacity = out && s.on ? 0 : 1;
  },
  world(g, s) { // 哥哥的影子
    const u = s.reduced ? 5 : s.t % CYC, a = Math.min(ease.out(seg(u, .72, .98)), 1 - ease.io(seg(u, 1.7, 2.6))) * s.k; if (a <= 0) return; const y = lerp(46, 0, ease.out(seg(u, .72, 1.2))) - 6 * seg(u, 1.2, 2.6); g.save(); g.translate(0, y);
    g.globalAlpha = a; g.fillStyle = '#7E1518'; g.beginPath(); g.arc(104, -66, 156, 0, TAU); g.fill(); halftone(g, -60, -224, 330, 190, (X, Y) => { const d = Math.hypot(X - 104, Y + 66); return d < 152 ? clamp((-Y - 40) / 190, 0, 1) * .55 : 0; }, { step: 9, color: '#C8383A' });
    g.save(); g.translate(-7, -4); poly(g, BRO); g.fillStyle = HOT; g.fill(); g.restore(); poly(g, BRO); g.fillStyle = '#130b12'; g.fill(); // 衣襟、肩线，只留几刀
    g.fillStyle = '#4a1218'; poly(g, [[76, -44], [100, 10], [124, -44], [134, -38], [102, 30], [66, -38]]); g.fill(); poly(g, [[206, -14], [240, 4], [262, 60], [246, 40], [226, 8]]); g.fill(); poly(g, [[-6, -14], [-40, 4], [-62, 60], [-46, 40], [-26, 8]]); g.fill();
    g.fillStyle = '#130b12'; poly(g, [[262, -176], [270, -180], [274, 60], [262, 60]]); g.fill(); g.fillStyle = HOT; poly(g, [[262, -176], [264, -177], [265, 20], [262, 20]]); g.fill(); g.fillStyle = '#C99A55'; poly(g, [[250, 18], [286, 14], [287, 21], [251, 25]]); g.fill(); g.restore(); g.globalAlpha = 1;
  },
  fx(g, s) {
    const u = s.reduced ? 5 : s.t % CYC, A = s.k; g.globalAlpha = A;
    // 七月依次染红
    const fade = 1 - seg(u, 5.6, 6.2); MOON.forEach((m, i) => { const p = s.reduced ? 1 : ease.back(seg(u, i * .058, i * .058 + .13)) * fade; if (p <= 0) return; g.globalAlpha = A * Math.min(1, p); g.beginPath(); g.arc(m.x, m.y, m.r * Math.max(0, p), 0, TAU); g.fillStyle = i === 6 ? HOT : RED; g.fill(); g.lineWidth = 1.600; g.strokeStyle = INK; g.stroke(); });
    if (!s.reduced) {
      // 刀口两侧的亮边
      const op = seg(u, T.open, T.open + .1) * (1 - seg(u, T.close, T.close + .1)); 
      // 一刀
      const q = u - T.cut; if (q > -.02 && q < .34) { const X0 = [360, C1[1] - (360 - C1[0]) * .5956], X1 = [-160, C2[1] + (C2[0] + 160) * .5956], h = seg(q, -.02, .05), tl = ease.out(seg(q, .05, .34)), a = [lerp(X0[0], X1[0], tl), lerp(X0[1], X1[1], tl)], b = [lerp(X0[0], X1[0], h), lerp(X0[1], X1[1], h)], w = 13 * (1 - tl) + 1, n = [-DIR[1], DIR[0]], M = [lerp(a[0], b[0], .55), lerp(a[1], b[1], .55)]; g.globalAlpha = A; for (const [k, c] of [[1.9, INK], [1.25, HOT], [.6, '#FFF6EC']]) { poly(g, [a, [M[0] + n[0] * w * k, M[1] + n[1] * w * k], b, [M[0] - n[0] * w * k * .5, M[1] - n[1] * w * k * .5]]); g.fillStyle = c; g.fill(); } }
      // 合上：刀口闪一下，留一道细疤慢慢淡
      const c = u - T.close - .08; if (c > 0 && c < 1.6) { g.globalAlpha = A * (1 - c / 1.6); g.strokeStyle = c < .12 ? '#FFF6EC' : HOT; g.lineWidth = c < .12 ? 5 : 1.800; g.beginPath(); g.moveTo(198, lineAt(198)); g.lineTo(2, lineAt(2)); g.stroke(); if (c < .3) { const r = ease.out(c / .3); g.globalAlpha = A * (1 - c / .3); g.fillStyle = '#FFF6EC'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, r0 = 10 + 34 * r, r1 = r0 + 20 * (1 - r) + 4; poly(g, [[142 + Math.cos(a - .05) * r0, 269 + Math.sin(a - .05) * r0], [142 + Math.cos(a) * r1, 269 + Math.sin(a) * r1], [142 + Math.cos(a + .05) * r0, 269 + Math.sin(a + .05) * r0]]); g.fill(); } } }
      // 拇指顶刀的冷光
      const gl = seg(u, .04, .3); if (gl > 0 && gl < 1) { g.globalAlpha = A * (1 - gl); g.fillStyle = '#fff'; const r = 20 * (1 - gl) + 4; poly(g, Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, R = i % 2 ? r * .16 : r * (i % 4 ? .7 : 1.4); return [147 + Math.cos(a) * R, 268 + Math.sin(a) * R]; })); g.fill(); }
    }
    // 樱瓣：从刀口迸出来，再慢慢飘；之后一直有零星几片
    const P = (sd, x0, y0, v, w, a, big) => { if (w < 0) return; const L = 3.4, D = 1 - Math.exp(-w * 2.6), x = x0 + Math.cos(a) * v * D * .5 - 26 * w + Math.sin(w * 2.2 + sd) * 16, y = y0 + Math.sin(a) * v * D * .4 + 34 * w + 9 * w * w, al = Math.min(1, w * 12, (L - w) * 1.6); if (al <= 0) return; const face = clamp((Math.hypot((x - 108) / 48, (y - 88) / 58) - .8) * 5, 0, 1); g.globalAlpha = A * al * (w < .4 ? 1 : face); petal(g, x, y, big, sd + w * (1.4 + hash(sd) * 2), .3 + .7 * Math.abs(Math.cos(w * (2 + 2 * hash(sd, 5)) + sd)), hash(sd, 9) > .72 ? RED : hash(sd, 9) > .35 ? '#F2B8B5' : '#F9E3DC'); };
    if (!s.reduced) for (let i = 0; i < 46; i++) { const f = hash(i, 1); P(i, lerp(C1[0] - 20, C2[0] + 20, f), lerp(C1[1] + 12, C2[1] - 12, f), 90 + 270 * hash(i, 2), u - T.cut - f * .06, (i % 2 ? -.6 : 2.5) + (hash(i, 3) - .5) * 1.8, 4.500 + 4.500 * hash(i, 4)); }
    for (let i = 0; i < 12; i++) { const w = ((s.reduced ? 2 : s.t) + hash(i, 6) * 3.4) % 3.4; if (!s.reduced && s.t < w) continue; P(i + 60, -40 + 330 * hash(i, 7), -80 + 90 * hash(i, 8), 0, w, 0, 4 + 3 * hash(i, 4)); }
    g.globalAlpha = 1;
  },
};
