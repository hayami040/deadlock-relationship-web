// 奇能：名牌钉在哥伦比亚学院的黑板前，绿领结、没批完的卷子、教授的挎包（官方模型）。
// 指上去：胸口那圈铁环张开成黑洞，粉笔、试卷、星屑绕着他往里掉，四周的名牌一格一格被拽歪；撑到顶，啵地全弹回去。
import { STRIP } from '../plate.js';
import { INK, CREAM, clamp, lerp, ease, seg, hash, noise, poly, roughPts, TAU } from '../kit/draw.js';
const F = 'fx/dynamo/', T = 7.4, IN = .3, POP = 4.1, HX = 100, HY = 143, TILT = -.2, SQ = .46;
const GOLD = '#E3A92B', AMBER = '#F6D36B', RUST = '#B4581F', BLUE = '#3E6FA3', NIGHT = '#16314f';
const CHALK = '#EDE9DC';
/* —— 粉笔、试卷、星屑 —— */
const star4 = (r, k = .24) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
const ITEMS = Array.from({ length: 34 }, (_, i) => ({ i, k: ['paper', 'star', 'chalk', 'star', 'form', 'star', 'paper', 'chip'][i % 8], a: hash(i, 1) * TAU, r: 150 + 150 * hash(i, 2), d: hash(i, 3) * 1.5, s: .75 + .55 * hash(i, 4), w: 3.4 + 2.6 * hash(i, 5) }));
const FORM = ['E=Mc²', 'r=2GM/c²', '8', 'F=GMm/r²', '?', 'E=Mc²'];
let formCv; function forms() { if (formCv) return formCv; if (!document.fonts?.check('20px "Zh Hand"')) return null; formCv = FORM.map(t => { const c = document.createElement('canvas'); c.width = 220; c.height = 64; const g = c.getContext('2d'); g.fillStyle = CHALK; let x = 6; for (const ch of t) { const sup = ch === '²'; g.font = `${sup ? 24 : 44}px "Zh Hand"`; g.fillText(sup ? '2' : ch, x, sup ? 26 : 46); x += g.measureText(sup ? '2' : ch).width; } c._w = x + 6; return c; }); return formCv; }
function item(g, it, x, y, s, rot, al) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = al;
  if (it.k === 'paper') { const f = .35 + .65 * Math.abs(Math.cos(rot * 1.7 + it.i)); g.scale(1, f); poly(g, [[-13, -17], [14, -18], [15, 16], [-12, 18]]); g.save(); g.translate(3, 5); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.restore(); g.fillStyle = it.i % 16 ? '#F1E6CE' : '#DCE3E2'; g.fill(); g.strokeStyle = '#8b8577'; g.lineWidth = 1.2; g.beginPath(); for (let l = 0; l < 6; l++) { g.moveTo(-9, -8 + l * 4); g.lineTo(l % 3 === 2 ? 3 : 10, -8.5 + l * 4); } g.stroke(); g.strokeStyle = '#C22D1E'; g.lineWidth = 2.2; g.beginPath(); if (it.i % 3) { g.moveTo(2, -13); g.lineTo(6, -6); g.lineTo(13, -18); } else { g.moveTo(4, -16); g.lineTo(12, -7); g.moveTo(12, -16); g.lineTo(4, -7); } g.stroke(); }
  else if (it.k === 'chalk') { poly(g, [[-10, -2.6], [8, -3], [10, 0], [8, 3], [-10, 2.6]]); g.fillStyle = CHALK; g.fill(); poly(g, [[-10, 0], [9, .6], [8, 3], [-10, 2.6]]); g.fillStyle = '#A9A79C'; g.fill(); }
  else if (it.k === 'star') { poly(g, star4(8)); g.fillStyle = it.i % 3 ? AMBER : '#FFF6DC'; g.fill(); }
  else if (it.k === 'chip') { poly(g, [[-8, -5], [7, -8], [4, 7], [-6, 6]]); g.fillStyle = it.i % 3 ? BLUE : RUST; g.fill(); }
  else { const c = forms()?.[it.i % FORM.length]; if (c) g.drawImage(c, -c._w * .22, -14, 220 * .44, 64 * .44); }
  g.restore();
}
/* 每件东西的位置只由时间算出，随时进出都接得上。half：1 画前半圈，-1 画后半圈 */
function debris(g, c, t, k, half) {
  for (const it of ITEMS) {
    let r, a, al, s = it.s; const p = seg(c, IN + it.d, IN + it.d + 2.1), spin = it.w * (.32 * t);
    if (c < POP) { const e = Math.pow(p, 1.7); r = lerp(it.r, 12, e); a = it.a + .5 * t * .6 + it.w * e * 1.5; al = Math.min(1, seg(c, 0, .35) * 1.4) * (1 - seg(p, .93, 1)); s *= lerp(1, .34, seg(p, .55, 1)); if (p >= 1) { // 后来的星屑补位，别空着
        if (it.k !== 'star' && it.k !== 'chip') continue; const q = ((c - IN - it.d - 2.1) * .9 + hash(it.i, 9)) % 1; r = lerp(120, 12, q * q); a += q * 5; al = Math.sin(q * Math.PI); s = it.s * lerp(.8, .3, q); } }
    else { const q = seg(c, POP, POP + 1.3), z = seg(c, T - .9, T); r = lerp(16, it.r * 1.12, ease.out(q)) + 5 * Math.sin(t * 1.3 + it.i); a = it.a + it.w * 1.5 * (1 - z) + .5 * t * .6 + ease.out(q) * .7 * (1 - z); al = seg(c, POP, POP + .08); s *= lerp(.4, 1, ease.out(q)); }
    const sn = Math.sin(a); if (Math.sign(sn) !== half) continue; const x0 = Math.cos(a) * r, y0 = sn * r * SQ, x = HX + x0 * Math.cos(TILT) - y0 * Math.sin(TILT), y = HY + x0 * Math.sin(TILT) + y0 * Math.cos(TILT) - (half < 0 ? r * .12 : 0); if (half > 0) al *= seg(Math.min(x + 170, 370 - x, y + 170, 430 - y), 12, 52); // 贴着画布边先淡掉，免得被切出直线
    if (al > .01) item(g, it, x, y, s * (half > 0 ? 1.12 : .95), spin + it.a * 3, al * k);
  }
}
const ring = (r, n, sd, j, t) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + t, q = r * (1 + (hash(sd, i) - .5) * j); return [Math.cos(a) * q, Math.sin(a) * q]; });
/* 旋臂：剪成镰刀形的色纸 */
function arm(g, r0, r1, a0, sweep, w, col) { const o = [], q = []; for (let i = 0; i <= 14; i++) { const f = i / 14, a = a0 + sweep * f, r = lerp(r0, r1, f), W = w * Math.sin(Math.PI * Math.min(1, f * 1.04)) ** .8 * (1 + .2 * (hash(a0 | 0, i) - .5)); o.push([Math.cos(a) * r, Math.sin(a) * r]); q.unshift([Math.cos(a) * (r + W), Math.sin(a) * (r + W)]); } poly(g, [...o, ...q]); g.fillStyle = col; g.fill(); }
const size = c => c < IN ? 0 : c < POP - .3 ? ease.elastic(seg(c, IN, IN + .9)) * lerp(1, 1.34, seg(c, IN, POP - .3)) : c < POP ? lerp(1.34, .16, ease.in(seg(c, POP - .3, POP))) : 0;
/* —— 拽名牌：分格往里拉，松手时先弹过头再回来 —— */
const pushed = new Set(); let idx = -1; const PULL = [0, .3, .5, .72, 1, 1.15, -.42, 0];
const stage = c => c < .45 ? 0 : c < 1.2 ? 1 : c < 2 ? 2 : c < 2.8 ? 3 : c < 3.6 ? 4 : c < POP ? 5 : c < POP + .17 ? 6 : 7;
const free = w => { for (const o of pushed) w?.nudge?.(o, { x: 0, y: 0, r: 0 }); pushed.clear(); idx = -1; };
function tug(w, c) { const n = stage(c); if (n === idx) return; idx = n; const ids = w?.ids?.() ?? Object.keys(STRIP); for (const o of ids) { if (o === 'dynamo') continue; const p = w?.at?.(o); if (!p) continue; const dx = HX - p.x, dy = HY - 20 - p.y, d = Math.hypot(dx, dy); if (d > 900 || d < 1) continue; const f = PULL[n] * 46 * (1 - d / 900) ** .8; if (!f && !pushed.has(o)) continue; pushed.add(o); w.nudge(o, { x: +(dx / d * f).toFixed(1), y: +(dy / d * f).toFixed(1), r: +(dx / d * f * .2).toFixed(2) }); } if (n === 7) pushed.clear(); }

const pl = (p, f, x = '') => `<path d="M${p.map(q => q.join(' ')).join('L')}Z" fill="${f}" ${x}/>`;
const tx = (x, y, s, t, r = 0) => `<text x="${x}" y="${y}" font-size="${s}" transform="rotate(${r} ${x} ${y})">${t.replace(/\^(.)/g, `<tspan dy="${-s * .35}" font-size="${s * .62}">$1</tspan><tspan dy="${s * .35}">\u200b</tspan>`)}</text>`;
export default {
  id: 'dynamo', tilt: -1, rough: 1, cut: [[5, 6], [195, 8], [196, 254], [4, 256]], port: { y: -44 }, logo: { y: 211, maxW: 172 },
  back: ({ A, svgEl, roughPts, pathStr }) => { const fr = pathStr(roughPts([[-47, -58], [246, -66], [250, 122], [-44, 128]], 'db', .9, 30)); return `<img src="${A}${F}satchel.webp" alt="" style="left:150px;top:128px;width:122px;transform:rotate(7deg) scaleX(-1);filter:drop-shadow(5px 7px 0 rgb(0 0 0/.5))">` + svgEl(
    // 期末卷子，从名牌底下露出一沓
    [[-13, '#CFC3A6'], [-7, '#E2D7BC'], [0, '#F4EBD6']].map(([r, f], i) => `<g transform="rotate(${r - 4} 20 240)">${pl([[-42, 158], [40, 154], [42, 266], [-38, 270]], '#000', 'opacity=".4" transform="translate(4 6)"')}${pl([[-42, 158], [40, 154], [42, 266], [-38, 270]], f)}${i === 2 ? `<g stroke="#8b8577" stroke-width="1.3">${Array.from({ length: 11 }, (_, l) => `<path d="M-35 ${190 + l * 6.6}H${l % 4 === 3 ? -16 : 20}"/>`).join('')}</g><text x="-36" y="184" font-family="Pulp" font-weight="700" font-size="25" fill="#C22D1E" transform="rotate(-9 -30 180)">A+</text><path d="M-38 188Q-22 181 -3 183" stroke="#C22D1E" stroke-width="2.4" fill="none"/>` : ''}</g>`).join('')
    + `<path d="${fr}" transform="translate(7 10)" fill="#000" opacity=".5"/><path d="${fr}" fill="#8A5A33"/>` + pl([[-47, -58], [246, -66], [243, -60], [-43, -52]], '#B37B48') + pl([[-45, 121], [250, 115], [250, 122], [-44, 128]], '#5F3A1E') + pl([[-39, -49], [238, -57], [241, 112], [-36, 118]], '#22473F') + pl([[-39, -49], [90, -53], [-10, 118], [-36, 118]], '#2B564B') + pl([[-39, -49], [238, -57], [238, -52], [-39, -44]], '#15302A')
    + `<g class="chk" fill="none" stroke="${CHALK}" stroke-width="1.8" stroke-linecap="round" font-family="Zh Hand"><g fill="${CHALK}" stroke="none">${tx(-31, -24, 19, 'r=2GM/c^2', -2)}${tx(-32, 104, 16, 'E=Mc^2', -8)}${tx(166, -34, 17, 't=t0/', -1)}</g><path d="M199 -36l3 3 3-13h27"/>${tx(206, -35, 11, '1-r/R', 0).replace('<text', `<text fill="${CHALK}" stroke="none"`)}
<circle cx="-18" cy="16" r="15"/><ellipse cx="-18" cy="16" rx="6" ry="15"/><path d="M-33 16H-3M-31 9H-5M-31 23H-5"/><path d="M-33 72L-18 44L-4 70Z"/><circle cx="-18" cy="62" r="8"/><path d="M212 0l20 32h-40zM212 0v32M202 16h20"/><circle cx="212" cy="20" r="23" stroke-dasharray="7 4"/><path d="M214 101c-5 -7 -13 -5 -13 1s8 8 13 -1 13 -7 13 -1 -8 8 -13 1" stroke-width="2.200"/><path d="M200 84q10 -26 32 -28M200 84l2 -8M200 84l7-4"/><path d="M60 -38q14 -9 30 -2t34 -3" stroke-width="1.2"/><g stroke-width="1" opacity=".5"><path d="M-30 86l44 -4M196 60l12 -3M120 -40l28 3"/></g></g>`
    // 板槽里的粉笔和板擦
    + pl([[-52, 119], [254, 112], [256, 121], [-50, 128]], '#A56C3C') + pl([[-52, 126], [256, 119], [256, 123], [-50, 131]], '#5F3A1E') + pl([[-44, 113], [-26, 112], [-26, 117], [-44, 118]], CHALK) + pl([[-24, 114], [-15, 113], [-15, 117], [-24, 118]], '#E8B04A') + pl([[212, 101], [244, 100], [245, 107], [213, 108]], '#6b4a34') + pl([[213, 107], [245, 106], [245, 113], [213, 114]], '#D9D2BF'), { x: -80, y: -90, w: 370, h: 400 }); },
  front: ({ A, svgEl }) => `<img class="dbow" src="${A}${F}bow.webp" alt="" style="left:66px;top:154px;width:68px">` + svgEl([[72, 30, 5, 0], [126, 22, 4, 1], [104, 78, 3.4, 2], [84, 62, 3, 3], [122, 52, 3.4, 1]].map(([x, y, r, d]) => `<path class="dst" style="animation-delay:-${d * .7}s" d="M${star4(r).map(p => (p[0] + x).toFixed(1) + ' ' + (p[1] + y - 8).toFixed(1)).join('L')}Z" fill="#FFF3CF"/>`).join('')),
  css: `@keyframes dst{0%,100%{transform:scale(.25)}50%{transform:scale(1)}}.p-dynamo .dst{transform-box:fill-box;transform-origin:50% 50%;animation:dst 2.8s infinite ease-in-out paused}.p-dynamo.live .dst{animation-play-state:running;animation-duration:.9s}
@keyframes dbow{0%{transform:none}3%{transform:rotate(-24deg)}9%{transform:rotate(200deg) scale(1.12)}12%{transform:rotate(168deg)}14%,50%{transform:rotate(180deg) scale(.96)}54%{transform:rotate(180deg) scale(.6)}57%{transform:rotate(330deg) scale(1.3)}61%{transform:rotate(368deg)}65%,100%{transform:rotate(360deg)}}.p-dynamo .dbow{filter:drop-shadow(3px 4px 0 rgb(0 0 0/.6))}.p-dynamo.live .dbow{animation:dbow ${T}s infinite}
@keyframes chk{0%,6%{opacity:1}30%,55%{opacity:.12}78%,100%{opacity:1}}.p-dynamo.live .chk{animation:chk ${T}s infinite}
@media (prefers-reduced-motion:reduce){.p-dynamo .dst,.p-dynamo .dbow,.p-dynamo .chk{animation:none!important}}`,
  leave(api) { free(api.world); },
  world(g, s, api) {
    const c = s.reduced ? 2.2 : s.t % T, t = s.reduced ? 2.2 : s.t, z = size(c); if (s.on && !s.reduced) tug(api.world, c);
    g.save(); g.translate(HX, HY); g.rotate(TILT); g.scale(1, .74);
    if (z > .02) { const R = [[60, 214, 0, 2.5, 66, NIGHT], [58, 200, 2.1, 2.6, 60, BLUE], [58, 190, 4.2, 2.4, 54, NIGHT], [56, 196, 1, 2.2, 34, GOLD], [56, 172, 3.2, 2.3, 30, RUST], [52, 208, 5.2, 2.2, 20, AMBER]]; for (const [a, b, o, sw, w, col] of R) { g.globalAlpha = s.k * .92; arm(g, a * Math.min(1.1, z), b * Math.min(1.1, z), o - t * (2.1 - b / 260), -sw, w * Math.min(1, z), col); } g.globalAlpha = s.k * .8; for (let i = 0; i < 5; i++) arm(g, 90 + i * 14, 206 + i * 13, i * 1.33 - t * 2, -1.5, 3.4, i % 2 ? CREAM : AMBER); }
    if (c >= POP && c < POP + .5) { const q = seg(c, POP, POP + .5); g.globalAlpha = s.k * (1 - q); g.lineWidth = 26 * (1 - q); g.strokeStyle = CREAM; g.beginPath(); g.arc(0, 0, 60 + 290 * ease.out(q), 0, TAU); g.stroke(); g.lineWidth = 9 * (1 - q); g.strokeStyle = GOLD; g.beginPath(); g.arc(0, 0, 30 + 250 * ease.out(q), 0, TAU); g.stroke(); }
    g.restore(); g.globalAlpha = 1; debris(g, c, t, s.k, -1);
  },
  fx(g, s) {
    const c = s.reduced ? 2.2 : s.t % T, t = s.reduced ? 2.2 : s.t, z = size(c) * (s.on ? 1 : s.k), pulse = 1 + .035 * Math.sin(t * 9);
    if (z > .02) { g.save(); g.translate(HX, HY); g.rotate(TILT); g.scale(z * pulse, z * pulse * .8); g.globalAlpha = Math.min(1, s.k * 1.5);
      g.save(); g.translate(4, 7); poly(g, ring(49, 22, 1, .16, -t * 1.6)); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill(); g.restore();
      poly(g, ring(49, 22, 1, .16, -t * 1.6)); g.fillStyle = NIGHT; g.fill(); poly(g, ring(44, 19, 2, .14, -t * 2.2)); g.fillStyle = GOLD; g.fill();
      for (let i = 0; i < 5; i++) arm(g, 30, 47, i * TAU / 5 - t * 3.1, -1, 5, i % 2 ? RUST : '#FFF1C4');
      poly(g, ring(34, 20, 4, .1, t * 1.1)); g.fillStyle = CREAM; g.fill(); g.beginPath(); g.arc(0, 0, 31, 0, TAU); g.fillStyle = '#0b0809'; g.fill();
      g.fillStyle = '#FFF6DC'; for (let i = 0; i < 6; i++) { const q = (t * .55 + i / 6) % 1, a = i * 2.4 + q * 5, r = 27 * (1 - q); g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); poly(g, star4(4.6 * (1 - q) + .6)); g.fill(); g.restore(); } g.restore(); }
    if (c >= POP && c < POP + .22) { const q = seg(c, POP, POP + .22); g.save(); g.translate(HX, HY); g.rotate(TILT); g.globalAlpha = s.k * (1 - q * q); poly(g, Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, r = (i % 2 ? 30 : 62 + 40 * hash(i, 3)) * (.5 + ease.out(q)); return [Math.cos(a) * r, Math.sin(a) * r * .8]; })); g.fillStyle = '#FFF6DC'; g.fill(); g.restore(); }
    debris(g, c, t, s.k, 1);
  },
};
