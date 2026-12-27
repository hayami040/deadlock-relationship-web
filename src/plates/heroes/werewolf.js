// 西尔芙：一张钉在墙上的 WANTED 悬赏单，底下压着房租和车贷的催缴单，她那把刻满爪痕的杠杆步枪插在背后，角上挂着月牙狗牌，纸上有酒杯印。
// 指到她：血月从背后升起，利爪从里面把照片撕开三道，狼头（官方立绘）顶出来，仰头长嚎，声波一圈圈推出去，再缩回去变成人。
import { poly, hash, noise, ease, seg, clamp, lerp, roughPts, halftone, TAU } from '../kit/draw.js';
const F = 'fx/werewolf/', PAPER = '#D9C49B', INKB = '#2a1712', MOON = '#EE4B22', LOOP = 6.4;
const S = p => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
const T = (s, x, y, size, o = '') => `<text x="${x}" y="${y}" font-family="Pulp" font-weight="700" font-size="${size}" text-anchor="middle" ${o}>${s}</text>`;
const slip = (x, y, w, h, r, col, inner, sd) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="${S(roughPts([[0, 0], [w, 0], [w, h], [0, h]], sd, 1.5, 14))}" fill="#000" opacity=".45" transform="translate(3 5)"/><path d="${S(roughPts([[0, 0], [w, 0], [w, h], [0, h]], sd, 1.5, 14))}" fill="${col}" stroke="${INKB}" stroke-width="1.6"/>${inner}</g>`;
const SHEET = roughPts([[-13, -76], [40, -79], [120, -74], [214, -80], [216, 40], [213, 118], [205, 124], [214, 131], [212, 150], [201, 157], [213, 166], [215, 262], [198, 281], [96, 277], [-8, 282], [-12, 200], [-5, 193], [-13, 186]], 'silver-sheet', 1.7, 15);
// 酒杯印：两圈断断续续的渍
const ring = (x, y, r) => { const P = (k, sd, d) => S(Array.from({ length: 26 }, (_, i) => { const a = d * i / 26 * TAU, R = r * (k + .035 * Math.sin(i * 1.9 + sd) + .03 * hash(i, sd)); return [x + Math.cos(a) * R, y + Math.sin(a) * R]; })); return `<path d="${P(1, 1, 1)}${P(.88, 2, -1)}" fill="#6e3410" opacity=".5"/><path d="${P(.83, 3, 1)}${P(.79, 4, -1)}" fill="#6e3410" opacity=".35"/><path d="${P(.79, 4, 1)}" fill="#8a4a1a" opacity=".13"/><path d="M${x + r * 1.2} ${y - r * .5}l3 1l0 3l-3.6 0zM${x + r * 1.36} ${y - r * .1}l2 0l0 2l-2 0z" fill="#6e3410" opacity=".5"/>`; };
const MPT = roughPts(Array.from({ length: 30 }, (_, i) => [Math.cos(i / 30 * TAU) * 176, Math.sin(i / 30 * TAU) * 176]), 'blood-moon', 2.4, 40);
const CRAT = [[-70, -92, 30], [66, -110, 19], [112, -34, 27], [-126, 18, 22], [92, 78, 34], [-60, 116, 24], [16, -146, 12], [-108, -48, 11], [40, 138, 13]].map(([x, y, r], i) => ({ x, y, p: Array.from({ length: 9 }, (_, j) => { const a = j / 9 * TAU, k = r * (.8 + .34 * hash(i, j)); return [x + Math.cos(a) * k, y + Math.sin(a) * k * .8]; }), r }));
// 一轮的时间表：0 月升 → .42 撕 → .66 狼出 → 1.0–3.3 嚎 → 3.7 缩回去
const wolfAt = t => { const u = t % LOOP; return u < 3.7 ? ease.back(seg(u, .6, .84)) : 1 - ease.in(seg(u, 3.7, 3.98)); };
const howl = t => { const u = t % LOOP; return ease.io(seg(u, .98, 1.4)) * (1 - ease.io(seg(u, 3.15, 3.6))); };
const RIPS = [[28, -4, 122, 176, .40], [70, -10, 164, 168, .46], [114, -8, 196, 140, .52]];
const lens = (g, [x0, y0, x1, y1], u, w, sd, dx = 0) => { const X = lerp(x0, x1, u), Y = lerp(y0, y1, u), L = Math.hypot(X - x0, Y - y0) || 1, nx = -(Y - y0) / L, ny = (X - x0) / L, n = 9, A = [], B = []; for (let i = 0; i <= n; i++) { const v = i / n, k = w * Math.sin(Math.PI * clamp(v, .001, .999)) ** .7; A.push([x0 + (X - x0) * v + nx * k * (.8 + .5 * hash(i, sd)) + dx, y0 + (Y - y0) * v + ny * k * (.8 + .5 * hash(i, sd))]); B.push([x0 + (X - x0) * v - nx * k * (.8 + .5 * hash(i, sd, 2)) + dx, y0 + (Y - y0) * v - ny * k * (.8 + .5 * hash(i, sd, 2))]); } poly(g, [...A, ...B.reverse()]); };
export default {
  id: 'werewolf', tilt: 1.6, rough: 1.2, border: INKB, borderW: 3.5,
  cut: [[7, 4], [193, 5], [194, 232], [6, 234]], box: [[7, 4], [193, 5], [194, 232], [6, 234]],
  logo: { y: 202, maxW: 146, maxH: 54 }, strip: { x: 104, y: 246, size: 19 },
  back: ({ A, svgEl }) => `<img src="${A}${F}rifle.webp" alt="" style="left:-126px;top:22px;width:446px;transform:rotate(-34deg);filter:drop-shadow(6px 6px 0 rgb(0 0 0/.5))">` + svgEl(
    slip(-66, 214, 96, 74, -8, '#E8DDC4', T('RENT', 27, 68, 17, `fill="${INKB}"`) + `<path d="M5 9h44M5 17h40M5 25h42" stroke="${INKB}" stroke-width="1.8" opacity=".7"/><g transform="translate(29 41) rotate(-9)"><rect x="-27" y="-9" width="54" height="16" fill="#E8DDC4" stroke="#b3261a" stroke-width="2.2"/>${T('PAST DUE', 0, 2.8, 9.5, 'fill="#b3261a"')}</g>`, 'rent')
    + slip(190, 196, 84, 84, 12, '#C9D3C4', T('CAR', 56, 46, 15, `fill="${INKB}"`) + T('LOAN', 56, 61, 15, `fill="${INKB}"`) + `<path d="M34 14h36M34 22h32M34 30h36M34 69h34" stroke="${INKB}" stroke-width="1.8" opacity=".7"/>`, 'car')
    + `<path d="${S(SHEET)}" fill="#000" opacity=".5" transform="translate(7 11)"/><path d="${S(SHEET)}" fill="${PAPER}" stroke="${INKB}" stroke-width="1.6"/><path d="M-13 -76L20 -78L-12 -30ZM214 262L198 281L168 279Z" fill="#c2a873"/><path d="M-3 -68H205" stroke="${INKB}" stroke-width="3.5"/><path d="M-3 -62.5H205" stroke="${INKB}" stroke-width="1.2"/>`
    + `<text x="101" y="-20" font-family="Pulp" font-weight="700" font-size="44" text-anchor="middle" textLength="196" lengthAdjust="spacingAndGlyphs" fill="${INKB}">WANTED</text>` + ring(176, 254, 25), { x: -110, y: -100, w: 420, h: 420 }),
  front: ({ A, svgEl }) => svgEl(`<path d="M-7 -70L-1 -77L6 -72L4 -65L-4 -64Z" fill="#8f8a86" stroke="#15100f" stroke-width="1.8"/><path d="M-1 -70Q-16 -46 -12 -26" fill="none" stroke="#15100f" stroke-width="5"/><path d="M-1 -70Q-16 -46 -12 -26" fill="none" stroke="#4a3227" stroke-width="2.4"/>`, { x: -40, y: -90, w: 80, h: 80 }) + `<img class="ww-tag" src="${A}${F}tag.webp" alt="" style="left:-36px;top:-34px;width:36px">` + svgEl(ring(24, 236, 17), { x: 0, y: 200, w: 60, h: 80 }),
  css: `.p-werewolf .pl-foot path{fill:${PAPER}}.p-werewolf .pl-logo{filter:brightness(0) sepia(1) saturate(4) hue-rotate(-28deg) brightness(.9)}
.p-werewolf .ww-tag{transform-origin:66% 4%;transform:rotate(4deg);filter:drop-shadow(3px 4px 0 rgb(0 0 0/.45))}.p-werewolf.live .ww-tag{animation:wwt 1.6s infinite ease-in-out}@keyframes wwt{0%,100%{transform:rotate(4deg)}25%{transform:rotate(-22deg)}70%{transform:rotate(24deg)}}
@media (prefers-reduced-motion:reduce){.p-werewolf .ww-tag{animation:none!important}}`,
  leave(api) { api.body.style.translate = ''; },
  tick(api, s) {
    const t = s.reduced ? 2 : s.t, w = clamp(wolfAt(t), 0, 1) * (s.on ? 1 : s.k), P = api.$('.pl-port'), C = api.$('.pl-bg'); if (s.k <= 0) { P.style.opacity = ''; C.style.filter = ''; api.body.style.translate = ''; return; } P.style.opacity = (1 - w).toFixed(2); C.style.filter = w > .5 ? 'brightness(.75) saturate(1.7)' : '';
    if (s.reduced) return; const u = t % LOOP; let q = 0; for (const r of RIPS) q = Math.max(q, 1 - Math.abs(u - r[4] - .05) / .07); if (u > .6 && u < .9) q = Math.max(q, 1.5 * (1 - seg(u, .6, .9))); q += howl(t) * .28 + (u > 3.7 && u < 3.95 ? .8 : 0); api.body.style.translate = s.on && q > 0 ? `${(Math.sin(t * 71) * 4.5 * q).toFixed(1)}px ${(Math.cos(t * 83) * 3.5 * q).toFixed(1)}px` : '';
  },
  world(g, s) {
    const t = s.reduced ? 2 : s.t, up = s.on ? ease.back(seg(t, 0, .52)) : 1, y = lerp(420, 78, up) + (s.on ? 0 : (1 - s.k) * 90), h = howl(t); g.save(); g.translate(100, y); g.globalAlpha = s.k * Math.min(1, t * 8); const pulse = 1 + .018 * Math.sin(t * 9) * h; g.scale(pulse, pulse);
    g.save(); g.translate(8, 12); poly(g, MPT); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill(); g.restore(); poly(g, MPT); g.fillStyle = MOON; g.fill(); g.lineWidth = 5; g.strokeStyle = '#F0D9B0'; g.stroke(); g.save(); poly(g, MPT); g.clip(); g.fillStyle = '#c4572f'; poly(g, [[-190, -120], [-60, -190], [30, 190], [-190, 190]]); g.fill(); halftone(g, -176, -40, 352, 220, (X, Y) => clamp((Y + 10) / 260, 0, .5), { step: 13, color: '#8f2413' }); for (const c of CRAT) { g.save(); g.translate(2.5, 3.5); poly(g, c.p); g.fillStyle = '#ff8a55'; g.fill(); g.restore(); poly(g, c.p); g.fillStyle = '#a93218'; g.fill(); } g.restore(); g.restore();
    // 嚎叫：锯齿声波从嘴里一圈圈推出去
    if (h > .05) for (let i = 0; i < 6; i++) { const v = ((t * .85 + i / 6) % 1), R = 60 + v * 330, a0 = -2.1, sp = .62, n = 22, A = [], B = []; for (let j = 0; j <= n; j++) { const a = a0 - sp + 2 * sp * j / n, z = j % 2 ? 9 + 9 * v : -3, w = (10 + 8 * v) * Math.sin(Math.PI * j / n); A.push([20 + Math.cos(a) * (R + z), 60 + Math.sin(a) * (R + z)]); B.push([20 + Math.cos(a) * (R + z - w), 60 + Math.sin(a) * (R + z - w)]); } g.globalAlpha = h * s.k * Math.min(1, v * 6) * (1 - v * v); poly(g, [...A, ...B.reverse()]); g.fillStyle = i % 2 ? '#F3E7CF' : '#FF9A5C'; g.fill(); }
  },
  fx(g, s, api) {
    const t = s.reduced ? 2 : s.t, u = t % LOOP, w = wolfAt(t) * (s.on ? 1 : s.k), h = howl(t), heal = seg(u, 3.85, 4.15);
    // 三道口子
    if (heal < 1) for (let i = 0; i < 3; i++) { const r = RIPS[i], c = seg(u, r[4], r[4] + .09); if (c <= 0) continue; const W = (6 + 9 * ease.out(seg(u, r[4], r[4] + .22)) + (w > .1 ? 5 : 0)) * (1 - heal); g.globalAlpha = s.k; g.fillStyle = 'rgba(0,0,0,.45)'; lens(g, r, c, W + 3, i, 4); g.fill(); g.fillStyle = '#F0E2C0'; lens(g, r, c, W + 3.4, i); g.fill(); g.fillStyle = i === 1 ? '#7d1b0e' : '#160805'; lens(g, r, c, W, i + 5); g.fill(); }
    const m = api.image(F + 'wolf.webp'); if (w > .02 && m.width) { const W = 262 * w, H = W * m.height / m.width, j = Math.sin(t * 38) * .012 * h; g.save(); g.globalAlpha = s.k * Math.min(1, w * 2.2); g.translate(116 + 10 * h, 144 + 8 * h); g.rotate(-.1 + .98 * h + j); g.scale(1, 1 + .03 * Math.sin(t * 11) * h); g.drawImage(m, -W * .66, -H * .68, W, H); g.restore(); }
    // 纸屑
    const v = seg(u, .6, 1.5); if (v > 0 && v < 1) for (let i = 0; i < 20; i++) { const a = hash(i, 3) * TAU, d = 40 + 170 * hash(i, 4) * ease.out(v), x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d + 120 * v * v, z = 4 + 7 * hash(i, 5); g.save(); g.globalAlpha = s.k * (1 - v * v); g.translate(x, y); g.rotate(i + v * 8 * (hash(i, 6) - .5)); g.scale(1, Math.cos(v * 12 + i)); poly(g, [[-z, -z * .6], [z * .7, -z], [z, z * .5], [-z * .5, z * .8]]); g.fillStyle = i % 3 ? PAPER : MOON; g.fill(); g.restore(); }
    // 官方感谢卡上的 RAWR!
    const R = api.image(F + 'rawr.webp'), q = ease.back(seg(u, .7, .88)) * (1 - ease.in(seg(u, 1.5, 1.72))); if (q > .02 && R.width && !s.reduced) { g.save(); g.globalAlpha = s.k; g.translate(196, 128); g.rotate(.05 + Math.sin(t * 40) * .03); g.scale(q, q); g.drawImage(R, -74, -46, 148, 148 * R.height / R.width); g.restore(); }
  },
};
