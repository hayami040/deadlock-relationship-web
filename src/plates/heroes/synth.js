// 口袋：整块名牌藏在官方模型那只手提箱里，胸口补着 18 岁生日的弹孔，箱角的菲尔法克斯标被 TA 自己涂掉。指到 TA：缩进箱子、合盖、从缝里偷看，然后砰地弹出来，风衣飞一圈再回来
import { sprite, Parts, Spring, poly, hash, ease, seg, clamp, TAU } from '../kit/draw.js';
const F = 'fx/synth/', BOX = 'left:-49px;top:-61px;width:298px;height:327px';
const PATH = [[100, 214], [214, 150], [292, 34], [226, -78], [92, -104], [-58, -66], [-104, 48], [-34, 150], [70, 212]]; // 风衣的航线：绕开脸
const cr = u => { const n = PATH.length - 1, f = clamp(u, 0, .9999) * n, i = Math.floor(f), t = f - i, p = k => PATH[clamp(k, 0, n)], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); };
const FLY = 2.5, LOOP = 5.4; // 一圈多久；隔多久再飞一次
const coatU = t => { const a = t - .84; if (a < 0) return -1; const m = a % LOOP; return m < FLY ? m / FLY : -1; };
const COL = ['#c9d62f', '#8f9f1c', '#f1f5b4'];
// 一缕箱中灵体：圆头、扭动的尖尾巴，中间一道亮芯（照官方海报里口袋身后那团黄绿烟）
const ghost = (g, x, y, a, len, w, ph, c) => { const c0 = Math.cos(a), s0 = Math.sin(a), n = 7, L = [], R = [], l2 = [], r2 = []; for (let i = 0; i <= n; i++) { const u = i / n, off = Math.sin(ph - u * 5.5) * w * 1.5 * u, r = w * (i ? (1 - u) ** .8 : .62) * (1 + .22 * Math.sin(ph * 1.3 + i * 2.1)), px = x - c0 * len * u - s0 * off, py = y - s0 * len * u + c0 * off; L.push([px - s0 * r, py + c0 * r]); R.unshift([px + s0 * r, py - c0 * r]); if (i < 5) { l2.push([px - s0 * r * .4, py + c0 * r * .4]); r2.unshift([px + s0 * r * .4, py - c0 * r * .4]); } } const tip = [x + c0 * w * .75, y + s0 * w * .75]; poly(g, [tip, ...L, ...R]); g.fillStyle = c; g.fill(); poly(g, [...l2, ...r2]); g.fillStyle = COL[2]; g.fill(); if (w > 7) { g.fillStyle = '#2a3008'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(x + c0 * w * .12 - s0 * q * w * .3, y + s0 * w * .12 + c0 * q * w * .3, w * .2, w * .13, a, 0, TAU); g.fill(); } } };
const reset = api => { const b = api.body; ['--qx', '--qy', '--cy', '--cs'].forEach(v => b.style.removeProperty(v)); const o = api.$('.pk-open'), a = api.$('.pk-anim'); if (o) o.style.opacity = ''; if (a) a.style.opacity = ''; };
export default {
  id: 'synth', tilt: 1.6, cut: [[5, 8], [195, 4], [193, 246], [6, 247]], logo: { y: 231, maxH: 52, maxW: 118 }, strip: { y: 268, x: 100, rot: -1.4 },
  back: ({ A }) => `<img class="pk-case" src="${A}${F}base.webp" alt="" style="${BOX}"><img class="pk-case pk-open" src="${A}${F}lid.webp" alt="" style="${BOX};margin-top:10px"><i class="pk-anim" style="${BOX};background-image:url(${A}${F}lidanim.webp)"></i>`,
  front: ({ A, svgEl, roughPts, pathStr }) => svgEl(`<g transform="translate(60 172) rotate(-11)"><path d="${pathStr(roughPts([[-18, -16], [17, -18], [19, 15], [-16, 18]], 'pk', 1.1, 8))}" fill="#a9682f" stroke="#15100f" stroke-width="1.6"/><path d="${[[-14, -20, -13, -11], [-5, -21, -5, -12], [5, -22, 4, -13], [13, -22, 12, -13], [23, -9, 14, -9], [24, 1, 15, 1], [24, 10, 15, 9], [13, 20, 13, 12], [3, 21, 4, 12], [-6, 22, -6, 13], [-14, 22, -13, 14], [-22, 9, -13, 9], [-23, -1, -14, 0], [-23, -9, -14, -8]].map(([a, b, c, d]) => `M${a} ${b}L${c} ${d}`).join('')}" stroke="#F3E7CF" stroke-width="1.7"/><path d="M-1 -10L3 -5L9 -7L6 -1L11 4L4 5L3 11L-2 6L-9 8L-6 1L-10 -4L-4 -4Z" fill="#5a3216"/><circle r="4.6" fill="#0c0807"/><path d="M-3.4 -3A4.6 4.6 0 0 1 3 -3.4" stroke="#e8b878" stroke-width="1" fill="none"/></g>`, { cls: 'pk-patch' })
    + `<img class="pk-face" src="${A}${F}front.webp" alt="" style="${BOX}"><span class="pk-tag"><img src="${A}${F}fairfax.webp" alt=""><svg width="74" height="46" viewBox="0 0 80 50"><path d="M12 38L66 9M15 11L68 40M8 25C24 18 32 33 44 23S62 20 73 27" fill="none" stroke="#c9d62f" stroke-width="3" stroke-linecap="square"/></svg></span>`,
  css: `.p-synth .pl-front{z-index:2}.p-synth .pl-logo,.p-synth .pl-strip{z-index:3}.p-synth .pk-case,.p-synth .pk-anim,.p-synth .pk-face{transform-origin:50% 266px;transform:translateY(var(--cy,0px)) scaleY(var(--cs,1))}.p-synth .pl-back .pk-case:first-child{filter:drop-shadow(7px 10px 0 rgb(0 0 0/.5))}
.p-synth .pk-anim{position:absolute;opacity:0;background-size:500% 100%}.p-synth .pk-tag{position:absolute;left:-15px;top:204px;width:74px;height:46px;transform:translateY(var(--cy,0px)) rotate(-8deg)}.p-synth .pk-tag img{width:74px;height:43px;top:2px}
.p-synth :is(.pl-card,.pl-foot,.pl-frame,.pk-patch){transform-origin:100px 226px;transform:scale(var(--qx,1),var(--qy,1))}.p-synth .pl-port{transform-origin:100px 316px;transform:scale(var(--qx,1),var(--qy,1))}.p-synth .pl-shadow{transform-origin:100px 226px;transform:translate(7px,11px) scale(var(--qx,1),var(--qy,1))}`,
  tick(api, s) {
    if (s.reduced) return; const S = s.st, t = s.t, b = api.body; S.q ||= new Spring(1, 420, 17); S.c ||= new Spring(1, 900, 22);
    if (!s.on) { S.q.to = 1; S.q.step(s.dt); S.c.to = 1; S.c.step(s.dt); if (s.k <= .02) { reset(api); return; } }
    let ang = 0; // 0 全开，1..5 对应贴图里从开到合的五帧
    if (s.on) {
      if (t < .8) { S.q.v = t < .16 ? 1 - .97 * ease.in(clamp(t / .16, 0, 1)) : .03; S.q.s = 0; S.q.to = 1; ang = t < .05 ? 0 : t < .09 ? 1 : t < .13 ? 2 : t < .17 ? 3 : t < .4 ? 5 : t < .72 ? 4 : 5; if (t > .16 && !S.slam) { S.slam = 1; S.c.v = .8; } }
      else { if (!S.bang) { S.bang = 1; S.c.v = 1.16; S.q.v = .2; S.q.s = 7; } S.q.step(s.dt); ang = t < .83 ? 3 : t < .87 ? 1 : 0; const u = coatU(t); if (S.pu > .5 && u < 0) { S.q.s -= 3.2; S.c.v = .93; } S.pu = u; }
      S.c.step(s.dt);
    } else if (S.q.v < .5) ang = 2;
    const q = Math.max(.02, S.q.v); b.style.setProperty('--qy', q.toFixed(3)); b.style.setProperty('--qx', (q < 1 ? .84 + .16 * q : 1 - (q - 1) * .4).toFixed(3)); b.style.setProperty('--cs', S.c.v.toFixed(3));
    b.style.setProperty('--cy', (s.on && t > .72 && t < .8 ? Math.sin(t * 160) * 1.5 : 0).toFixed(1) + 'px'); const o = api.$('.pk-open'), a = api.$('.pk-anim'); o.style.opacity = ang ? 0 : 1; a.style.opacity = ang ? 1 : 0; if (ang) a.style.backgroundPosition = (ang - 1) * 25 + '% 0';
  },
  leave(api) { if (api.reduced) reset(api); },
  fx(g, s, api) {
    const S = s.st, t = s.t, coat = api.image(F + 'coat.webp'); S.p ||= new Parts(80);
    if (s.reduced) { sprite(g, coat, 6, 2, 262, -10, 130, { rot: .5, alpha: s.k, anchor: .5 }); return; }
    // 灵烟：箱子震开时喷一大口，之后从箱沿丝丝往外冒
    if (s.on) { if (S.bang && !S.burst) { S.burst = 1; for (let i = 0; i < 15; i++) { const h = hash(i, 3), a = -Math.PI * (.04 + .92 * h), v = 190 + 260 * hash(i, 5); S.p.add({ x: 100 + (h < .5 ? 1 : -1) * 70 * hash(i, 9), y: 192, vx: Math.cos(a) * v * 1.25, vy: Math.sin(a) * v, drag: 3.2, g: -60, life: .55 + .6 * hash(i, 7), sz: i % 3 ? 22 + 14 * hash(i, 8) : 12, sd: i, r: h * 6, vr: 2 }); } }
      S.w = (S.w || 0) + s.dt; if (t > 1.1 && S.w > .3) { S.w = 0; const sd = t * 7.7, L = hash(sd) < .5; S.p.add({ x: L ? -14 + 16 * hash(sd, 1) : 200 + 14 * hash(sd, 1), y: 196, vx: (L ? -1 : 1) * 10, vy: -52 - 40 * hash(sd, 2), life: 1.9, sz: 11 + 9 * hash(sd, 4), sd, drag: .4, r: sd, vr: 1, w: 1 }); } }
    g.save(); g.beginPath(); g.rect(-170, -170, 540, 370); g.rect(-170, 200, 138, 230); g.rect(232, 200, 138, 230); g.clip(); // 灵体从箱沿里出来，不盖住箱子正面的名字
    S.p.step(s.dt); S.p.draw((p, u) => { g.globalAlpha = s.k * Math.min(1, (1 - u) * 3) * Math.min(1, u * 12); const a = Math.atan2(p.vy, p.vx + (p.w ? Math.sin(p.t * 4 + p.sd) * 22 : 0)), k = p.w ? Math.sin(Math.PI * (.2 + .8 * u)) : 1 - .55 * u; ghost(g, p.x + (p.w ? Math.sin(p.t * 4 + p.sd) * 6 : 0), p.y, a, p.sz * (p.w ? 4.6 : 4.2) * k, p.sz * .5 * k, p.t * 9 + p.sd, COL[p.sd % 2 < 1 ? 0 : 1]); }); g.restore();
    // 从箱缝里偷看：先左后右
    if (s.on && t > .4 && t < .74) { const a = seg(t, .4, .44) * (1 - seg(t, .7, .74)), lx = t < .55 ? -4 : 5; g.globalAlpha = 1; g.fillStyle = '#0c0a08'; g.fillRect(-14, 176, 228, 22 * a); for (const x of [74, 124]) { g.fillStyle = '#eef3a0'; g.beginPath(); g.ellipse(x + lx, 187, 13, 8 * a, 0, 0, TAU); g.fill(); g.fillStyle = '#15100f'; g.beginPath(); g.ellipse(x + lx * 2, 187, 4, 7 * a, 0, 0, TAU); g.fill(); } }
    // 风衣：领口朝前，下摆拍着飞一圈
    const u = coatU(t); if (u >= 0) { const e = u < .5 ? u * (1.35 - .7 * u) : 1 - (1 - u) * (1.35 - .7 * (1 - u)); const [x, y] = cr(e), [x2, y2] = cr(e + .012), rot = Math.atan2(y2 - y, x2 - x) + Math.PI / 2, z = Math.sin(Math.PI * clamp(u * 1.02, 0, 1)) ** .55; g.globalAlpha = 1; sprite(g, coat, 6, t * 13, x, y, 40 + 135 * z, { rot, alpha: s.k * seg(u, 0, .04) * (1 - seg(u, .97, 1)), anchor: .42 }); }
  },
};
