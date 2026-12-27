// 诛邪者：背后一扇尖拱彩玻璃窗，他那把点着蜡烛的榴弹枪挂着念珠，右下吊着香炉（都取自官方立绘）。
// 指到他：彩玻璃一块块亮起，圣光一道道射出来，木桩当当当钉进牌框，每一下都炸开一个十字；雪茄冒烟圈。孤猎的名牌在附近会往后一缩。
import { rng, poly, hash, noise, ease, seg, flame, glow, TAU } from '../kit/draw.js';
const F = 'fx/priest/', CX = 100, CY = 34, f1 = n => n.toFixed(1);
const S = p => 'M' + p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z';
// 尖拱外形：两段圆弧，起拱线 y=44，两脚 x=-6 和 206
const SP = 44, RA = 134, inArch = (x, y) => x > -6 && x < 206 && (y > SP || (Math.hypot(x - (-6 + RA), y - SP) < RA && Math.hypot(x - (206 - RA), y - SP) < RA));
const edge = a => { let r = 40; while (r < 240 && inArch(CX + Math.cos(a) * r, CY + Math.sin(a) * r)) r += 1; return r; };
const COL = [['#4a2260', '#b04fd6'], ['#7a2430', '#f0483a'], ['#8a5a1c', '#ffc23c'], ['#1f4a56', '#3fb6c0'], ['#5a2a78', '#8f5cf0'], ['#8f8060', '#fff0bd']];
const PANES = (() => { const o = [], N = 14, a0 = Math.PI * .98, a1 = Math.PI * 2.02, r = rng('priest-glass'); const cuts = Array.from({ length: N + 1 }, (_, i) => a0 + (a1 - a0) * i / N); const P = (a, d) => [CX + Math.cos(a) * d, CY + Math.sin(a) * d];
  for (let i = 0; i < N; i++) { const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2, E = [edge(a), edge(m), edge(b)], k = .7 + .1 * (i % 2); const mid = [Math.max(72, E[0] * k), Math.max(72, E[2] * k)]; o.push({ p: [P(a, 58), P(m, 60), P(b, 58), P(b, mid[1]), P(a, mid[0])], c: [0, 3, 0, 4][i % 4] }, { p: [P(a, mid[0]), P(b, mid[1]), P(b, E[2]), P(m, E[1]), P(a, E[0])], c: [2, 1, 5, 1, 2, 4][(i + (r() * 2 | 0)) % 6] }); } return o; })();
const ARCH = (() => { const p = [[-6, 74]]; for (let a = Math.PI * .99; a <= Math.PI * 2.011; a += .06) { const e = edge(a); p.push([CX + Math.cos(a) * e, CY + Math.sin(a) * e]); } p.push([206, 74]); return p; })();
const glass = lit => PANES.map((q, i) => `<path ${lit ? `class="pg" style="animation-delay:${(i * .027).toFixed(3)}s;--d:${(2.4 + hash(i, 3) * 2).toFixed(2)}s"` : ''} d="${S(q.p)}" fill="${COL[q.c][lit ? 1 : 0]}"/>`).join('') + PANES.map(q => `<path d="${S(q.p)}" fill="none" stroke="#120d12" stroke-width="3" stroke-linejoin="round"/>`).join('') + (lit ? '' : PANES.filter((_, i) => i % 3 === 0).map(q => `<path d="${S([q.p[0], q.p[1], q.p[2]].map((z, j) => j < 2 ? z : [(z[0] + q.p[3][0]) / 2, (z[1] + q.p[3][1]) / 2]))}" fill="#fff" opacity=".1"/>`).join(''));
const cross = (g, x, y, r, rot, c) => { g.save(); g.translate(x, y); g.rotate(rot); const w = r * .16; poly(g, [[-w, -r], [w, -r], [w * .8, -w * 1.9], [r * .72, -w * 2.2], [r * .72, 0], [w * .8, -w * .1], [w * 1.1, r * 1.5], [-w * 1.1, r * 1.5], [-w * .8, -w * .1], [-r * .72, 0], [-r * .72, -w * 2.2], [-w * .8, -w * 1.9]]); g.fillStyle = c; g.fill(); g.restore(); };
// 木桩落点：[尖端 x, y, 角度(桩身朝外的方向), 时刻]
const HITS = [[186, 46, -.62, .42], [14, 92, 3.62, .62], [192, 142, -.18, .82], [30, 236, 2.5, 1.02]], LOOP = 6.6;
const CIG = [167, 101];
export default {
  id: 'priest', tilt: -1.4, borderW: 6, rough: 1.1,
  cut: [[4, 30], [22, 5], [178, 4], [197, 28], [196, 255], [4, 256]], box: [[4, 6], [197, 4], [196, 255], [4, 256]],
  back: ({ A, svgEl }) => svgEl(`<path d="${S(ARCH)}" fill="#000" opacity=".5" transform="translate(7 10)"/><path d="${S(ARCH)}" fill="#E9DCC5" stroke="#E9DCC5" stroke-width="13" stroke-linejoin="round"/><path d="${S(ARCH)}" fill="#120d12" stroke="#120d12" stroke-width="5" stroke-linejoin="round"/>${glass(0)}<g class="pglit">${glass(1)}</g><circle cx="${CX}" cy="${CY}" r="58" fill="none" stroke="#120d12" stroke-width="4"/>`, { x: -30, y: -130, w: 260, h: 220 }) + `<img class="pgun" src="${A}${F}gun.webp" alt="" style="left:-94px;top:40px;width:132px">`,
  front: ({ A, svgEl }) => `<span class="pcen" style="left:172px;top:196px;width:48px;height:110px;position:absolute">` + svgEl([0, 1, 2, 3].map(i => i % 2 ? `<path d="M24.5 ${i * 10 - 2}v14" stroke="#120d12" stroke-width="7"/><path d="M24.5 ${i * 10}v10" stroke="#b98465" stroke-width="2.6"/>` : `<ellipse cx="24.5" cy="${i * 10 + 5}" rx="4.6" ry="7.4" fill="none" stroke="#120d12" stroke-width="6"/><ellipse cx="24.5" cy="${i * 10 + 5}" rx="4.6" ry="7.4" fill="none" stroke="#a06f55" stroke-width="2.4"/>`).join(''), { x: 0, y: -4, w: 48, h: 50 }) + `<img src="${A}${F}censer.webp" alt="" style="left:0;top:34px;width:48px"></span>`,
  css: `.p-priest .pglit .pg{opacity:0}.p-priest.live .pglit .pg{animation:pgl .2s both,pgs var(--d,3s) .9s infinite alternate}
@keyframes pgl{0%{opacity:0}55%{opacity:1}100%{opacity:.92}}@keyframes pgs{0%{opacity:.92}60%{opacity:.98}100%{opacity:.62}}
.p-priest .pgun{filter:drop-shadow(5px 7px 0 rgb(0 0 0/.5));transform-origin:80% 80%;transition:transform .24s cubic-bezier(.2,.9,.3,1.5)}.p-priest.live .pgun{transform:translate(-9px,-10px) rotate(-6deg)}
.p-priest .pcen{transform-origin:50% 0;transition:transform .3s;transform:rotate(3deg);filter:drop-shadow(4px 6px 0 rgb(0 0 0/.45))}.p-priest.live .pcen{animation:pcw 2.1s infinite ease-in-out}
@keyframes pcw{0%,100%{transform:rotate(3deg)}25%{transform:rotate(-24deg)}75%{transform:rotate(22deg)}}
@media (prefers-reduced-motion:reduce){.p-priest .pcen,.p-priest.live .pglit .pg{animation:none!important}.p-priest.live .pglit .pg{opacity:.95}.p-priest .pgun{transition:none}}`,
  world(g, s, api) {
    const t = s.reduced ? 3 : s.t; // 圣光：一道一道从背后弹出来
    for (const [w, a, c, L] of [[.115, .5, '#f0c765', 430], [.052, .62, '#fff0c4', 372]]) for (let i = 0; i < 12; i++) { const o = Math.abs(i - 5.5), u = ease.back(seg(t, .06 + o * .045, .24 + o * .045)); if (u <= 0) continue; const an = -Math.PI / 2 + (i - 5.5) * (TAU / 12) + Math.sin(t * .35) * .07, l = L * u * (.86 + .14 * hash(i, 2) + .05 * Math.sin(t * 2 + i * 2)), hw = w * (i % 2 ? .7 : 1); g.globalAlpha = a * s.k * (.8 + .2 * Math.sin(t * 3 + i)); g.fillStyle = c; poly(g, [[CX + Math.cos(an - hw) * 50, 70 + Math.sin(an - hw) * 50], [CX + Math.cos(an - hw) * l, 70 + Math.sin(an - hw) * l], [CX + Math.cos(an) * l * .965, 70 + Math.sin(an) * l * .965], [CX + Math.cos(an + hw) * l, 70 + Math.sin(an + hw) * l], [CX + Math.cos(an + hw) * 50, 70 + Math.sin(an + hw) * 50]]); g.fill(); }
    // 孤猎在附近的话，被照得往后一缩，还直哆嗦（离开时在 leave 里归零）
    const D = s.on && api.world?.at?.('drifter'), d = D ? Math.hypot(D.x - 100, D.y - 130) : 1e9; if (d < 1100) { const q = s.reduced ? 1 : ease.back(seg(t, .16, .42)), sh = s.reduced ? 0 : t < 1.5 ? Math.sin(t * 46) * 2.2 : Math.sin(t * 7) * .5; api.world.nudge('drifter', { x: (D.x - 100) / d * 30 * q + sh, y: (D.y - 130) / d * 30 * q, r: (D.x > 100 ? 9 : -9) * q }); }
  },
  leave(api) { api.world?.nudge?.('drifter', { x: 0, y: 0, r: 0 }); api.body.style.translate = ''; },
  tick(api, s) { // 每根木桩钉下去，整块牌震一下
    if (s.reduced) return; const T = s.t % LOOP; let q = 0, dir = 0; for (const h of HITS) { const d = T - h[3]; if (d > 0 && d < .22) { q = (1 - d / .22) * 6 * Math.cos(d * 50); dir = h[2]; } } api.body.style.translate = s.on && q ? `${f1(-Math.cos(dir) * q)}px ${f1(-Math.sin(dir) * q)}px` : '';
  },
  fx(g, s, api) {
    const t = s.reduced ? 3 : s.t, T = t % LOOP, im = api.image(F + 'stake.webp'); g.globalAlpha = s.k;
    // 蜡烛火苗
    const e = s.reduced ? 1 : ease.back(seg(t, 0, .25)); glow(g, -106, 66, 58, 'rgba(255,170,60,.6)', s.k * (.8 + .2 * noise(t * 7))); g.save(); g.translate(-97, 86); g.rotate(-.42); flame(g, 0, 0, 20, 54 * e, t * 1.3, 3, ['#e0611f', '#ffb33a', '#fff0b0']); g.restore();
    // 木桩
    const gone = seg(T, LOOP - .5, LOOP - .1); for (const [x, y, a, b] of HITS) { const u = seg(T, b - .16, b), d = T - b; if (u <= 0 || gone >= 1) continue; const c = Math.cos(a), n = Math.sin(a), off = (1 - ease.in(u)) * 210, wob = d > 0 ? Math.sin(d * 58) * .16 * Math.exp(-d * 9) : 0;
      if (d > 0 && d < .5) { const v = d / .5; g.globalAlpha = s.k * (1 - v * v); cross(g, x, y, 26 + 50 * ease.out(Math.min(1, v * 1.7)), 0, '#ffd86b'); cross(g, x, y, 15 + 34 * ease.out(Math.min(1, v * 1.7)), 0, '#fffbe6'); g.fillStyle = '#e2c19a'; for (let i = 0; i < 7; i++) { const q = a + (hash(b, i) - .5) * 2.6, r = 16 + 80 * v * (.4 + hash(i, b * 9)); g.save(); g.translate(x + Math.cos(q) * r, y + Math.sin(q) * r + 60 * v * v); g.rotate(i + v * 9); g.fillRect(-5, -1.4, 10, 2.8); g.restore(); } }
      if (!im.width) continue; g.save(); g.globalAlpha = s.k * (1 - gone) * Math.min(1, u * 3); g.translate(x + c * off, y + n * off); g.rotate(a + wob + 1.938); // 贴图里桩尖在右下，桩身朝左上
      const w = 50, h = w * im.height / im.width; g.drawImage(im, -w * .955, -h * .985, w, h); g.restore(); if (d > 0) { g.globalAlpha = s.k * (1 - gone); g.fillStyle = '#15100f'; poly(g, [[x - 7, y - 3], [x - 1, y - 6], [x + 7, y - 2], [x + 5, y + 5], [x - 4, y + 5]]); g.fill(); } }
    // 雪茄烟圈
    for (let i = 0; i < 3; i++) { const P = 2.7, q = t - .35 - i * .9; if (q < 0) continue; const u = (q % P) / P, x = CIG[0] + 6 + u * 74 + Math.sin(u * 5 + i) * 6, y = CIG[1] - 8 - u * 150, r = 7 + 31 * ease.out(u), n = 13, A = [], B = []; for (let j = 0; j < n; j++) { const a = j / n * TAU, k = 1 + .16 * (hash(j, i) - .5) + .1 * Math.sin(t * 3 + j * 2); A.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * .5 * k]); const z = .56 + .1 * u + .12 * hash(j, i + 5); B.push([x + Math.cos(-a) * r * z, y + Math.sin(-a) * r * .5 * z]); } g.globalAlpha = s.k * Math.min(1, u * 8) * (1 - ease.in(u)) * .92; g.beginPath(); A.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); B.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = '#e6dcc8'; g.fill('evenodd'); g.strokeStyle = '#4a4048'; g.lineWidth = 1.3; g.stroke(); }
    glow(g, CIG[0], CIG[1], 15, 'rgba(255,120,40,.9)', s.k * (.55 + .45 * Math.sin(t * 3.2)));
  },
};
