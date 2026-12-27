// 孤猎：砸烂的黑木框，官方宣传画里那只红手从框外伸进来。指到他：先听见口哨，然后周围的光被一圈锯齿黑暗吃掉，
// 黑里睁开一双双红眼（终极技能“永恒之夜”），四道爪痕划过名牌（“撕裂”），血脚印一步步走近（“血腥追踪”），再转身退走。
import { rng, poly, hash, noise, ease, seg, clamp, lerp, TAU } from '../kit/draw.js';
const F = 'fx/drifter/', W1 = '#4a332a', W2 = '#2b1c18', W3 = '#7c5a45', RED = '#a8150f';
const S = p => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');
// 一根旧木条：两头可以是劈开的茬口
function plank(x0, y0, x1, y1, w, sd, { a = 1, b = 1, col = W1 } = {}) {
  const r = rng('dr' + sd), L = Math.hypot(x1 - x0, y1 - y0), an = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, h = w / 2;
  const top = [], bot = []; const n = Math.max(3, Math.round(L / 24)); for (let i = 0; i <= n; i++) { top.push([L * i / n, -h + (r() - .5) * 2.4]); bot.push([L * i / n, h + (r() - .5) * 2.4]); }
  const jag = (x, d) => Array.from({ length: 5 }, (_, i) => [x + d * (i % 2 ? 3 + r() * 5 : 9 + r() * 15), lerp(-h, h, (i + .5) / 5)]);
  const out = [...top, ...(b ? [] : jag(L, 1)), ...bot.reverse(), ...(a ? [] : jag(0, -1).reverse())]; let s = `<g transform="translate(${x0} ${y0}) rotate(${an.toFixed(2)})"><path d="${S(out)}Z" fill="#000" opacity=".5" transform="translate(3 5)"/><path d="${S(out)}Z" fill="${col}" stroke="#120b09" stroke-width="2.2" stroke-linejoin="round"/>`;
  s += `<path d="M${a ? 1 : -4} ${h - 1.5}L${L * .3} ${h - w * .34}L${L * .62} ${h - w * .2}L${b ? L - 1 : L + 3} ${h - w * .36}L${L - 1} ${h - 1.5}Z" fill="${W2}"/><path d="M2 ${-h + 2.4}L${L * .4} ${-h + 1.6}L${L - 3} ${-h + 2.6}" stroke="${W3}" stroke-width="1.6" fill="none"/>`;
  for (let i = 0; i < L / 26; i++) { const x = r() * L * .85, y = (r() - .5) * w * .55, l = 12 + r() * 26; s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(l * .5).toFixed(1)} ${(r() - .5) * 2}l${(l * .5).toFixed(1)} ${(r() - .5) * 3}" stroke="#160d0a" stroke-width="${(.8 + r()).toFixed(1)}" fill="none"/>`; }
  return s + '</g>';
}
const nail = (x, y) => `<path d="M${x - 3.4} ${y - 2.6}L${x + 2.6} ${y - 3.4}L${x + 3.6} ${y + 2}L${x - 2} ${y + 3.4}Z" fill="#8b8580" stroke="#120b09" stroke-width="1.4"/>`;
// 木头上的抠痕：一头粗一头尖，露出里面的浅色木茬
const gouge = (x, y, l, an, w = 6) => { const c = Math.cos(an), s = Math.sin(an), P = (u, v) => [x + c * u - s * v, y + s * u + c * v]; return `<path d="${S([P(0, 0), P(l * .22, -w * .5), P(l * .6, -w * .42), P(l, 0), P(l * .55, w * .34), P(l * .2, w * .5)])}Z" fill="#0c0605"/><path d="${S([P(l * .1, w * .3), P(l * .22, w * .52), P(l * .56, w * .38), P(l * .96, .6), P(l * .5, w * .1)])}Z" fill="#c08b5c"/>`; };
const drip = (x, y, w, l) => `<path d="M${x - w} ${y}L${x + w} ${y - 1}L${x + w * .5} ${y + l * .3}L${x + w * .42} ${y + l * .8}L${x + w * .1} ${y + l}L${x - w * .45} ${y + l * .82}L${x - w * .4} ${y + l * .34}Z" fill="${RED}"/>`;
const drop = (g, x, y, r) => { poly(g, [[x, y - r * 1.9], [x + r * .8, y - r * .1], [x + r * .5, y + r * .8], [x - r * .5, y + r * .8], [x - r * .8, y - r * .1]]); g.fill(); };

// 一双眼睛：往鼻梁压下去的剪纸细眼，竖瞳。o 是睁开多少
function eyes(g, x, y, w, o, sl, look) {
  for (const d of [-1, 1]) { g.save(); g.translate(x + d * w * .74, y); g.scale(d, 1); g.rotate(-sl); const h = w * .34 * o; poly(g, [[-w * .5, h * .42], [-w * .2, -h * .5], [w * .16, -h * .92], [w * .62, -h * 1.05], [w * .42, h * .2], [w * .08, h * .82], [-w * .26, h * .8]]); g.fillStyle = '#e0211a'; g.fill(); if (o > .45) { const q = look * d; poly(g, [[-w * .3, h * .36], [-w * .1, -h * .2], [w * .3, -h * .55], [w * .22, h * .3], [0, h * .5]]); g.fillStyle = '#ff7a4d'; g.fill(); poly(g, [[q - w * .06, 0], [q + w * .05, -h * .8], [q + w * .13, -h * .1], [q + w * .03, h * .66]]); g.fillStyle = '#180303'; g.fill(); } g.restore(); }
}
const EY = [[-52, 28, 15], [246, 60, 19], [-92, 128, 21], [266, 168, 14], [14, -82, 13], [184, -72, 17], [-58, 214, 12], [232, 262, 20], [44, 316, 17], [58, 398, 13], [-104, 300, 12], [298, 96, 11], [100, -128, 11], [-20, 356, 11], [310, 226, 12]];
// 血靴印：前掌加后跟
function boot(g, x, y, an, side, al, k = 1) { g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(an); g.translate(side * 11, 0); g.scale(side * k, k); g.fillStyle = '#b3170f'; poly(g, [[-6, -17], [1, -21], [7, -15], [8, -3], [4, 6], [-4, 6], [-7, -5]]); g.fill(); poly(g, [[-4, 10], [4, 10], [5, 19], [0, 22], [-5, 19]]); g.fill(); g.fillStyle = '#14060599'; g.fillRect(-5, -11, 10, 1.8); g.fillRect(-5, -4, 10, 1.8); g.restore(); }
const PATH = [[318, 470], [262, 432], [214, 388], [168, 366], [128, 334], [106, 300]], OUT = [[92, 300], [40, 330], [-18, 372], [-70, 404], [-122, 452], [-170, 500]];
const along = (P, u) => { const f = clamp(u, 0, .9999) * (P.length - 1), i = Math.floor(f), t = f - i; return [lerp(P[i][0], P[i + 1][0], t), lerp(P[i][1], P[i + 1][1], t), Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]) + Math.PI / 2]; };
export default {
  id: 'drifter', tilt: 2, borderW: 7, border: '#1c110e', rough: 2,
  cut: [[7, 8], [193, 5], [195, 262], [5, 262]],
  back: ({ svgEl }) => svgEl(plank(-12, 6, 92, -3, 19, 3, { b: 0 }) + plank(212, 11, 150, 1, 18, 5, { b: 0 }), { x: -40, y: -40, w: 290, h: 90 }),
  front: ({ A, svgEl }) => svgEl(plank(3, -14, 7, 272, 17, 7, { a: 0, b: 0 }) + plank(197, -20, 192, 268, 17, 11, { a: 0, b: 0, col: '#432e26' }) + plank(-14, 263, 216, 266, 17, 9, { a: 0, b: 0 }) + plank(-14, 8, 50, 1, 17, 13, { b: 0 }) + plank(214, 12, 164, 2, 17, 15, { b: 0, col: '#432e26' })
    + nail(4, 7) + nail(196, 9) + nail(194, 265) + nail(6, 263) + drip(30, 12, 6, 30) + drip(40, 10, 3.4, 17) + drip(190, 20, 4, 24)
    + [0, 1, 2, 3].map(i => gouge(204 - i * 3, 120 + i * 17, 46 - i * 3, 2.5, 7)).join(''), { x: -50, y: -50, w: 300, h: 340 }) + `<img class="dr-hand" src="${A}${F}hand.webp" alt="" style="left:-72px;top:140px;width:108px">`,
  strip: { x: 118, y: 244 }, logo: { x: 116, y: 202, maxW: 142 },
  css: `.p-drifter .pl-frame{clip-path:polygon(-20px -20px,40px -20px,40px 30px,166px 30px,166px -20px,230px -20px,230px 290px,-20px 290px)}
.p-drifter .dr-hand{transform-origin:62% 96%;transform:rotate(-7deg);transition:transform .22s cubic-bezier(.2,.9,.3,1.3);filter:drop-shadow(5px 7px 0 rgb(0 0 0/.5))}
.p-drifter.live .dr-hand{transform:translate(12px,-8px) rotate(3deg) scale(1.2);animation:drh 3.4s .3s infinite cubic-bezier(.4,0,.3,1)}
@keyframes drh{0%,100%{transform:translate(12px,-8px) rotate(3deg) scale(1.2)}18%{transform:translate(4px,2px) rotate(-8deg) scale(1.12)}26%{transform:translate(20px,-16px) rotate(12deg) scale(1.3)}60%{transform:translate(14px,-9px) rotate(5deg) scale(1.22)}}
@media (prefers-reduced-motion:reduce){.p-drifter .dr-hand{animation:none!important;transition:none}}`,
  world(g, s) {
    const t = s.reduced ? 2.6 : s.t, grow = s.on ? ease.back(seg(t, 0, .5)) : Math.pow(s.k, .7), beat = Math.pow(Math.max(0, Math.sin(t * 2.6)), 6) * .035; if (grow <= 0) return;
    // 三层锯齿黑纸，一层压一层往外咬
    [[326, .4, '#200607', 21], [280, .62, '#120405', 17], [234, .95, '#070303', 15]].forEach(([R, a, c, n], j) => { const p = [], N = n * 2, rot = (j % 2 ? -1 : 1) * t * .035 + j; for (let i = 0; i < N; i++) { const an = i / N * TAU + rot + (hash(i, j) - .5) * .12, tooth = i % 2 ? 1 : .74 + .07 * hash(i, j, 2), k = R * (grow + beat * (j + 1) * .6) * tooth * (.9 + .2 * noise(i * 1.3 + j * 9, t * .9)); p.push([100 + Math.cos(an) * k * .94, 132 + Math.sin(an) * k * 1.06]); } poly(g, p); g.globalAlpha = a * Math.min(1, s.k * 1.4); g.fillStyle = c; g.fill(); });
    // 脚印：走近，停住，转身退走，七秒一轮
    const T = t % 7.4; g.globalAlpha = s.k; for (let i = 0; i < 9; i++) { const q = along(PATH, i / 8), b = .55 + i * .26; if (T > b) boot(g, q[0], q[1], q[2], i % 2 ? 1 : -1, clamp((T - b) * 12, 0, 1) * (1 - seg(T, b + 2.2, b + 3)), .92 + .14 * (i / 8)); }
    for (let i = 0; i < 9; i++) { const q = along(OUT, i / 8), b = 4 + i * .24; if (T > b) boot(g, q[0], q[1], q[2], i % 2 ? 1 : -1, clamp((T - b) * 12, 0, 1) * (1 - seg(T, b + .9, b + 1.5)), 1.04 - .14 * (i / 8)); }
    // 红眼：一双接一双睁开，偶尔眨一下
    EY.forEach(([x, y, w], i) => { const b = .24 + i * .085; let o = ease.back(seg(t, b, b + .16)); const c = (t + hash(i, 4) * 5) % (2.6 + hash(i, 5) * 2.4); if (t > 1.8 && c < .16) o *= Math.abs(c - .08) / .08; o *= s.on ? 1 : seg(s.k, .5, .95); if (o < .04) return; g.globalAlpha = 1; w *= 1.25; const m = 3 * noise(t * .6, i * 7) - 1.5; eyes(g, x + m, y + m * .6, w, o, .14 + .2 * hash(i, 8), clamp((100 - x) / 60, -1, 1) * w * .13); });
  },
  fx(g, s) {
    const t = s.reduced ? 0 : s.t, L = (t + .001) % 4.1; if (s.reduced) return; g.globalAlpha = s.k;
    // 口哨声：三个剪纸音符从嘴边飘出去
    for (let i = 0; i < 4; i++) { const u = seg(L, .02 + i * .13, 1.25 + i * .13); if (u <= 0 || u >= 1) continue; const x = 118 + u * 118 + i * 5, y = 96 - u * 78 + Math.sin(u * 9 + i) * 11; g.save(); g.globalAlpha = s.k * Math.min(1, (1 - u) * 3); g.translate(x, y); g.rotate(Math.sin(u * 7 + i) * .3); g.scale(1.15, 1.15); for (const [ox, oy, c] of [[2, 3, '#000000aa'], [0, 0, '#F3E7CF']]) { g.fillStyle = c; poly(g, i % 2 ? [[ox - 9, oy + 6], [ox - 5, oy + 2], [ox - 3, oy + 2], [ox - 3, oy - 14], [ox + 10, oy - 17], [ox + 10, oy + 3], [ox + 6, oy + 7], [ox + 2, oy + 4], [ox + 7, oy], [ox + 7, oy - 10], [ox, oy - 8], [ox, oy + 6], [ox - 5, oy + 10]] : [[ox - 6, oy + 5], [ox - 1, oy + 1], [ox + 1, oy + 1], [ox + 1, oy - 16], [ox + 9, oy - 9], [ox + 8, oy - 4], [ox + 4, oy - 8], [ox + 4, oy + 5], [ox - 1, oy + 10], [ox - 6, oy + 9]]); g.fill(); } g.restore(); }
    // 爪痕：四道从右上撕到左下，露出底下的红
    const c = seg(L, .62, .78), f = 1 - seg(L, 1.5, 2); if (c > 0 && f > 0) for (let i = 0; i < 4; i++) { const u = clamp(c * 1.5 - i * .14, 0, 1); if (u <= 0) continue; const x0 = 214 - i * 34, y0 = -16 + i * 20, x1 = lerp(x0, x0 - 128, u), y1 = lerp(y0, y0 + 212 - i * 10, u), w = 8.5 - Math.abs(i - 1.3) * 1.5, mx = (x0 + x1) / 2 + 12, my = (y0 + y1) / 2, sl = (k, dx) => poly(g, [[x0 + dx, y0], [mx + w * k + dx, my - w * k * .3], [x1 + dx, y1], [mx - w * k * .7 + dx, my + w * k * .6]]); g.globalAlpha = s.k * f; g.fillStyle = '#F3E7CF'; sl(1.45, 0); g.fill(); g.fillStyle = '#0c0405'; sl(1.05, 0); g.fill(); g.fillStyle = '#d3201a'; sl(.5, 1); g.fill(); }
    // 血从爪尖甩出去
    const h = seg(L, .72, 1.35); if (h > 0 && h < 1) for (let i = 0; i < 12; i++) { const a = 1.9 + (hash(i, 3) - .5) * 1.5, v = 70 + 150 * hash(i, 4); g.globalAlpha = s.k * (1 - h * h); g.fillStyle = '#c41c14'; drop(g, 70 + 70 * hash(i, 5) + Math.cos(a) * v * h, 150 + 60 * hash(i, 6) + Math.sin(a) * v * h + 90 * h * h, 2.6 + 3.4 * hash(i, 7)); }
  },
};
