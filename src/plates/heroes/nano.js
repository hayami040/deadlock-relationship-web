// 卡厉可：边框被艾娃整整齐齐抓了四道，一枚弹壳卡在爪痕里，压着她那枚紫骷髅胸针。指到她：艾娃化成影子踱过名牌顶，停下看你一眼，影子拉成一道利刃横划过去；远处口袋胸口浮出瞄准圈，晃一下，放过了
import { sprite, poly, hash, noise, ease, seg, clamp, lerp, TAU, INK } from '../kit/draw.js';
const F = 'fx/nano/', CW = 152, GY = .855; // 猫贴图：0-7 走路，8 回头看，9 伏低，10 跃起，11 落下
const cat = (g, im, f, x, y, dir, o = {}) => sprite(g, im, 12, f, x - dir * CW * .16, y, CW, { flip: dir < 0, anchor: GY, ...o });
let dk; const dark = im => { if (dk || !im.width) return dk || im; dk = document.createElement('canvas'); dk.width = im.width; dk.height = im.height; const c = dk.getContext('2d'); c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#0a0612'; c.fillRect(0, 0, dk.width, dk.height); return dk; }; // 影子用的纯黑剪影
const GY0 = [118, 135, 152, 169]; // 四道爪痕切进右边框的高度
const slit = (y, i) => { const x1 = 140 + i * 7, y1 = y + 25 - i * 3; return [[205, y - 5], [186, y + .5], [165, y + 9 - i], [x1, y1], [167, y + 15 - i], [188, y + 7], [205, y + 3.5]]; };
const PASS = 4.8; // 踱一趟的时间；下一趟反着走回来
// 一趟里猫在哪：a 从影子里跃上来，b 走，c 停下回头，d 走完，e 伏低跳下，f 化进影子
const beat = u => u < .32 ? ['up', u / .32] : u < 1.25 ? ['walk', (u - .32) / .93, 0] : u < 2.05 ? ['look', (u - 1.25) / .8] : u < 2.85 ? ['walk', (u - 2.05) / .8, 1] : u < 3.05 ? ['crouch', (u - 2.85) / .2] : u < 3.5 ? ['down', (u - 3.05) / .45] : u < 3.95 ? ['melt', (u - 3.5) / .45] : ['gone', 0];
const X0 = 22, X1 = 112, X2 = 186, TOP = 7;
const pool = (g, x, y, k, a) => { if (k <= 0) return; g.globalAlpha = a; g.fillStyle = '#6d3fc0'; g.beginPath(); g.ellipse(x, y, 46 * k, 9.5 * k, 0, 0, TAU); g.fill(); g.fillStyle = '#120c1f'; g.beginPath(); g.ellipse(x, y + .6, 43 * k, 7.8 * k, 0, 0, TAU); g.fill(); };
const SCOPE = `<svg width="220" height="220" viewBox="-110 -110 220 220"><circle r="86" fill="none" stroke="#15100f" stroke-width="11"/><circle r="86" fill="none" stroke="#C9A2FF" stroke-width="5"/><g stroke="#15100f" stroke-width="7"><path d="M-104 0H-30M104 0H30M0 -104V-30M0 104V30"/></g><g stroke="#C9A2FF" stroke-width="3"><path d="M-102 0H-31M102 0H31M0 -102V-31M0 102V31"/><path d="M-62 -7V7M-46 -5V5M62 -7V7M46 -5V5M-7 -62H7M-5 -46H5M-7 62H7M-5 46H5" stroke-width="2.4"/></g><circle class="nn-dot" r="4.5" fill="#ff3b3b" stroke="#15100f" stroke-width="1.5"/></svg><b>命真好</b>`;
const popOf = e => parseFloat(e?.style.getPropertyValue('--pop')) || 1; // 名牌被地图放大时的倍数；挂件挂在没放大的外层上，坐标要乘回去
const aim = (api, s) => { // 瞄准圈直接挂在自己的名牌上，坐标对到口袋胸口那块补丁
  const o = api.world?.at?.('synth'), S = s.st; let el = api.el._scope; if (!o) { if (el) el.style.opacity = 0; return; }
  if (!el) { el = api.el._scope = document.createElement('span'); el.className = 'nn-scope'; el.innerHTML = SCOPE; api.el.append(el); }
  const k0 = popOf(api.el), k1 = popOf(document.getElementById('n-synth')), px = 100 + (o.x - 100) * k0 - 40 * k1, py = 143 + (o.y - 143) * k0 + 42 * k1, u = s.reduced ? 1.9 : (s.t - .55) % 9; let a = 0, sc = 1, dx = 0, dy = 0, r = 0, say = 0;
  if (u > 0 && u < 4) { a = seg(u, 0, .12) * (1 - seg(u, 3.5, 3.9)); const w = 1 - ease.io(seg(u, .5, 1.5)); dx = w * (noise(u * 1.9, 3) - .5) * 230 + Math.sin(u * 2.6) * 2.2; dy = w * (noise(u * 1.7, 9) - .5) * 190 + Math.cos(u * 3.3) * 2; sc = lerp(1.5, .62, ease.io(seg(u, .3, 1.6))); say = seg(u, 2.05, 2.15); const off = ease.back(seg(u, 2.05, 2.3)); dx += off * 46; dy -= off * 26; sc += .3 * off + .5 * ease.in(seg(u, 3.4, 3.9)); r = off * 9; }
  if (s.on && !s.reduced && u > 1.6 && u < 2.05) { api.world.nudge('synth', { x: Math.sin(s.t * 70) * 1.6, y: 2, r: -.8 }); S.n = 1; } else if (S.n) { S.n = 0; api.world.nudge('synth', { x: 0, y: 0, r: 0 }); }
  el.style.opacity = (a * s.k).toFixed(2); el.style.transform = `translate(${(px + dx * k1).toFixed(1)}px,${(py + dy * k1).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${(sc * k1).toFixed(3)})`; el.style.setProperty('--say', say); el.dataset.lock = u > 1.5 && u < 2.05 ? 1 : 0;
};
if (typeof Image !== 'undefined') new Image().src = (window.__ASSETS || 'assets/') + F + 'cat.webp'; // 先热好，第一次指上去猫就在
export default {
  id: 'nano', tilt: -1.3,
  cut: [[6, 8], [195, 4], ...GY0.flatMap((y, i) => [[197, y - 5], [187, y + 2 + i % 2], [197, y + 6]]), [196, 254], [4, 257]], box: [[6, 8], [195, 4], [196, 254], [4, 257]],
  front: ({ svgEl, pathStr }) => svgEl(GY0.map((y, i) => { const p = slit(y, i); return `<path d="${pathStr(p.map(([a, b], j) => [a + (j === 3 ? 6 : .8), b + (j > 3 ? 2.2 : 0)]))}" fill="#F3E7CF"/><path d="${pathStr(p)}" fill="#0d0912"/><path d="${pathStr([p[0], p[1], p[2], p[3], [p[2][0] + 1, p[2][1] + 2.2], [p[1][0], p[1][1] + 2.2]])}" fill="#7A35B8"/>`; }).join('')
    + `<g transform="translate(183 188) rotate(-27)"><path d="M-17 -1L15 -1L15 13L-17 13Z" fill="#000" opacity=".5"/><path d="M-20 -5.5L10 -5.5L13 -4L13 4L10 5.5L-20 5.5Z" fill="#c98f3a" stroke="#15100f" stroke-width="1.8"/><path d="M-20 -5.5L10 -5.5L13 -4L13 -2.4L-20 -2.4Z" fill="#f3cf7e"/><path d="M-20 2.4H13V4L10 5.5H-20Z" fill="#8a5a1e"/><path d="M13 -6.4H17V6.4H13Z" fill="#dba94f" stroke="#15100f" stroke-width="1.6"/><ellipse cx="-20" cy="0" rx="2.6" ry="5.5" fill="#1b120c" stroke="#8a5a1e" stroke-width="1.3"/></g>`
    + `<g transform="translate(22 190) rotate(-8)"><path d="M2 5L20 1L18 20L8 29L-5 27L-12 15Z" fill="#000" opacity=".5"/><path d="M-13 -11L-6 -18L6 -18L14 -11L14 1L8 13L3 19L-4 19L-9 13L-14 1Z" fill="#4a3f86" stroke="#15100f" stroke-width="2"/><path d="M-13 -11L-6 -18L6 -18L14 -11L4 -13L-5 -12Z" fill="#8577cf"/><path d="M-11 -6L-4 -7L-2 0L-6 4L-11 1ZM3 -7L10 -6L11 1L6 4L2 0ZM-2 6L1 3L3 6L1 9ZM-8 8L-4 10L-4 15L-7 12ZM9 8L5 10L4 15L7 12Z" fill="#F3E7CF"/></g>`, { x: -10, y: 0, w: 230, h: 260 }),
  css: `.p-nano.live,.p-nano.nn-up{z-index:40}.p-nano .nn-scope{position:absolute;left:0;top:0;width:0;height:0;opacity:0;pointer-events:none;z-index:9}.p-nano .nn-scope svg{position:absolute;left:-110px;top:-110px;overflow:visible}.p-nano .nn-scope b{position:absolute;left:64px;top:52px;transform-origin:0 50%;transform:rotate(-13deg) scale(var(--say,0));background:#7A35B8;color:#F3E7CF;font:900 26px/1 "Zh Black","PingFang SC",sans-serif;padding:7px 12px 8px;white-space:nowrap;box-shadow:4px 5px 0 rgb(0 0 0/.5)}.p-nano .nn-scope[data-lock="1"] .nn-dot{r:8px}`,
  tick(api, s) { aim(api, s); api.el.classList.toggle('nn-up', s.on || s.k > .03); },
  leave(api) { api.world?.nudge?.('synth', { x: 0, y: 0, r: 0 }); api.world?.nudge?.('nano', { x: 0, y: 0, r: 0 }); },
  fx(g, s, api) {
    const im = api.image(F + 'cat.webp'), S = s.st; if (s.reduced) { cat(g, im, 8, 112, TOP, 1, { alpha: s.k }); return; }
    const n = Math.floor(s.t / PASS), u = s.t % PASS, dir = n % 2 ? -1 : 1, mx = x => dir > 0 ? x : 208 - x; const [m, p, h] = beat(u); let x = 0, y = TOP, f = 0, rot = 0, al = 1, vis = true;
    if (m === 'up') { const e = ease.out(p); x = lerp(-50, X0, e); y = lerp(96, TOP, e) - Math.sin(p * Math.PI) * 26; f = p < .75 ? 10 : 9; rot = -.5 * (1 - e) * dir; pool(g, mx(-58), 98, 1 - p * .8, s.k); }
    else if (m === 'walk') { x = h ? lerp(X1, X2, p) : lerp(X0, X1, p); f = (x - X0) / 86 * 8; f = ((f % 8) + 8) % 8; }
    else if (m === 'look') { x = X1; f = p < .1 || p > .9 ? 0 : 8; }
    else if (m === 'crouch') { x = X2 + 2 * p; f = 9; }
    else if (m === 'down') { x = lerp(X2, 268, p); y = TOP - Math.sin(p * Math.PI * .8) * 34 + 96 * p * p; f = p < .55 ? 10 : 11; rot = .25 * p * dir; }
    else if (m === 'melt') { x = 270; y = 104; f = 11; al = 1 - ease.out(seg(p, 0, .35)); const k = Math.sin(Math.PI * clamp(p * .9 + .1, 0, 1)); pool(g, mx(272), 106, k, s.k); }
    else vis = false;
    // 名牌上的影子：走着时是一只斜拉长的猫影，回头那一刻抽成刀刃横划过去
    if (vis && (m === 'walk' || m === 'look')) { const q = m === 'look' ? 1 - seg(p, .28, .4) + seg(p, .86, 1) : 1; if (q > 0) { g.save(); poly(g, [[11, 13], [190, 9], [191, 249], [9, 251]]); g.clip(); g.globalAlpha = 1; g.translate(mx(x), TOP + 3); g.transform(1, 0, .55 * dir, -1.15, 0, 0); cat(g, dark(im), f, 0, 0, dir, { alpha: .42 * s.k * q }); g.restore(); } }
    if (m === 'look') { const c = seg(p, .38, .6), d = 1 - seg(p, .7, 1); // 刀刃
      if (c > 0 && d > 0) { const hd = lerp(-90, 300, ease.io(c)), tl = lerp(-90, 270, ease.in(seg(p, .52, .92))), th = 19 * Math.sqrt(d), Y = q => 168 - (q - 100) * .1 - 20 * Math.sin(Math.PI * clamp((q + 90) / 390, 0, 1)) + 10; if (hd - tl > 3) {
        const edge = (k0, k1) => { const N = 9, A = [], B = []; for (let i = 0; i <= N; i++) { const v = i / N, q = lerp(tl, hd, v), w = th * Math.sin(Math.PI * v ** 1.7); A.push([mx(q), Y(q) - w * k0]); B.unshift([mx(q), Y(q) + w * k1]); } return [...A, ...B]; };
        g.globalAlpha = s.k * .45; g.save(); g.translate(4, 7); poly(g, edge(1, .5)); g.fillStyle = '#000'; g.fill(); g.restore(); g.globalAlpha = s.k; poly(g, edge(1.15, .62)); g.fillStyle = '#B27BFF'; g.fill(); poly(g, edge(.86, .5)); g.fillStyle = '#150e24'; g.fill(); poly(g, edge(.86, -.62)); g.fillStyle = '#F3E7CF'; g.fill(); } }
      if (!S['z' + n] && c > .45) { S['z' + n] = 1; S.hit = s.t; } }
    if (s.on && S.hit !== undefined) { const a = s.t - S.hit; if (a < .3) { const k = 1 - a / .3; api.world?.nudge?.('nano', { x: 7 * dir * k * Math.cos(a * 40), y: 0, r: 1.4 * dir * k * Math.cos(a * 34) }); } else { S.hit = undefined; api.world?.nudge?.('nano', { x: 0, y: 0, r: 0 }); } }
    if (vis && al > 0) cat(g, im, f, mx(x), y, dir, { rot, alpha: al * s.k * (m === 'up' ? seg(p, 0, .2) : 1) });
  },
};
