// 格瑞墓：名牌是一块裂了缝的墓碑（取自她大招图标的形状），别着外套上那枚缝嘴骷髅徽章和布莱克莫校徽，巫妖的断手搭在碑边。
// 指到她：地裂开、绿火窜起来，几只骷髅手扒住碑边往下拽，两只食尸鬼从土里爬出来晃，断手一根根敲手指
import { flame, paper, poly, seg, ease, hash, noise, glow, Parts, TAU, clamp } from '../kit/draw.js';
const F = 'fx/necro/', ACID = '#d9f02a', FIRE = ['#4c5f10', '#aac91c', '#f1ff74'], BONE = '#e4e6bd', BONE2 = '#a3ab6c', DIRT = '#1d1a11';
const arch = (x0, x1, yb, ys, yt, n = 14) => { const p = [[x0, yb], [x0 + 2, ys]], cx = (x0 + x1) / 2, rx = (x1 - x0) / 2 - 2; for (let i = 1; i < n; i++) { const a = Math.PI - i / n * Math.PI; p.push([cx + Math.cos(a) * rx, ys - Math.sin(a) ** .8 * (ys - yt)]); } p.push([x1 - 2, ys], [x1, yb]); return p; };
const SLAB = arch(-15, 211, 266, 62, -44), RIM = arch(-6, 202, 262, 66, -33);
// 碑顶的三叶花饰
const TREF = [[88, -40], [90, -52], [80, -51], [74, -60], [80, -69], [90, -67], [90, -78], [99, -86], [109, -79], [109, -67], [119, -69], [125, -60], [119, -51], [109, -52], [112, -40]];
const crack = 'M-14 118L-3 112L-8 98L6 88M-12 196L2 201L-4 214L8 222M210 60L196 70L201 84L190 92M182 -6L171 6L176 16';
const PIN = `<g transform="translate(12 150) rotate(-12)"><circle cx="2.5" cy="4" r="16.5" fill="#000" opacity=".5"/><circle r="16.5" fill="#15140c"/><circle r="14.6" fill="#e3e23c"/><path d="M-14.4 2A14.6 14.6 0 0 0 14.4 2Q8 10 0 10T-14.4 2Z" fill="#a9ad1f"/><ellipse cx="-5.6" cy="-3.4" rx="3" ry="4" fill="#15140c"/><ellipse cx="5.4" cy="-3.6" rx="3" ry="4" fill="#15140c"/><path d="M-1.4 2.6L0 .2L1.4 2.6Z" fill="#15140c"/><path d="M-9 5.4Q0 9 9 5.2M-6 3.8V8.6M-2.2 4.8V9.6M1.8 4.8V9.6M5.8 3.8V8.4" stroke="#15140c" stroke-width="1.5" fill="none"/></g>`;
const CREST = `<g transform="translate(-4 94) rotate(8)"><path d="M-17 -20L18 -21L17 16L1 36L-15 19Z" fill="#000" opacity=".5" transform="translate(3 4)"/><path d="M-17 -21L17 -22L17 15L1 35L-16 18Z" fill="#c9c6ae" stroke="#15140c" stroke-width="2.2"/><path d="M-13 -17L-1 -17.4V-1L-13 5Z" fill="#4a5069"/><path d="M1.6 2L13 8L13 14L2 29Z" fill="#4a5069"/><path d="M7.6 -16L13.4 -5H2.4Z" fill="#4a5069"/><path d="M-9.4 -15.6a3.6 3.6 0 1 1 0 6.4a4.2 4.2 0 0 0 0 -6.4M-9.4 -7.6a3.6 3.6 0 1 1 0 6.4a4.2 4.2 0 0 0 0 -6.4" fill="#e6e3cc"/><path d="M-22 7L22 5L24 12L-20 14Z" fill="#9a9782" stroke="#15140c" stroke-width="1.8"/></g>`;
// 一根骨头：两头带骨节的梭形
const bone = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, P = (t, s) => [a[0] + dx * t - uy * s * w, a[1] + dy * t + ux * s * w]; return [P(-.05, -.5), P(.04, -.72), P(.2, -.36), P(.8, -.34), P(.95, -.66), P(1.05, -.4), P(1.05, .4), P(.95, .66), P(.8, .34), P(.2, .36), P(.04, .72), P(-.05, .5)]; };
// 骷髅手：腕在原点、手指朝 -y。curl 0 张开、1 扣紧；side 决定拇指在哪边
function boneHand(g, x, y, rot, sc, curl, side, arm, wob = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc * side, sc); const bs = []; if (arm > 0) bs.push([[-4, 2], [-7 + wob * 4, arm], 6], [[5, 2], [6 + wob * 4, arm], 5]);
  const fin = [[-10, -.34, .86], [-3.6, -.1, 1], [3.2, .12, .96], [9.4, .34, .78]]; for (const [fx, sp, L] of fin) { const b0 = [fx * .55, -2], b1 = [fx, -18 - (L - .8) * 8]; bs.push([b0, b1, 4.4]); let a = sp * (1 - curl * .55) + wob * .1, p = b1; const cl = [curl * .1, curl * .75, curl * 1.15]; [13, 10, 8].forEach((l, i) => { const f = Math.cos(cl[i] * .9), q = [p[0] + Math.sin(a) * l * L, p[1] - Math.cos(a) * l * L * Math.max(.25, f)]; bs.push([p, q, 4.6 - i * .7]); p = q; a *= 1 - curl * .5; }); }
  { let p = [-7, -5], a = -1.15 + curl * .75; for (const l of [11, 9, 7]) { const q = [p[0] + Math.sin(a) * l, p[1] - Math.cos(a) * l]; bs.push([p, q, 4.4]); p = q; a += curl * .5 + .12; } }
  const ps = bs.map(b => bone(...b)); g.lineJoin = 'round'; g.save(); g.translate(2.4, 3.6); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); ps.forEach(p => { p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); }); g.fill(); g.restore();
  g.beginPath(); ps.forEach(p => { p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); }); g.strokeStyle = '#15140c'; g.lineWidth = 3.4; g.stroke(); g.fillStyle = BONE; g.fill();
  g.fillStyle = BONE2; g.beginPath(); ps.forEach(p => { [6, 7, 8, 9, 10, 11].forEach((k, i) => { const q = p[k]; i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); }); g.fill();
  g.restore();
}
// 从哪块地里伸出来、扒到碑的哪里、什么时候扒上：[地面x, 地面y, 腕x, 腕y, 角度, 大小, 拇指侧, 几秒扒上]
const HANDS = [[-42, 288, -25, 220, .95, .98, -1, .26], [236, 288, 222, 234, -.95, .9, 1, .38], [22, 288, 29, 272, .1, .8, 1, .5], [178, 288, 175, 270, -.12, .84, -1, .62], [106, 288, 101, 293, .14, .6, 1, .8]];
const GHOULS = [[-74, 290, 132, -1, .3], [276, 294, 122, 1, .55]];
const fissure = (x, w, sd, lo) => { const n = 18, a = [], b = []; for (let i = 0; i <= n; i++) { const u = i / n, X = -78 + 356 * u, k = Math.sin(u * Math.PI) ** .7, y = 285 + (hash(sd, i) - .5) * 9; a.push([X, y - w * k * (.5 + .7 * hash(sd, i, 2))]); b.push([X, y + w * k * (.5 + .7 * hash(sd, i, 3))]); } return a.concat(b.reverse()); };
// 裂缝前沿翻起来的土，盖住手臂根部
const lip = (g, o) => { const a = [], b = [], n = 22; for (let i = 0; i <= n; i++) { const u = i / n, x = -80 + 360 * u, m = Math.sin(u * Math.PI) ** .6; a.push([x, 291 - (i % 2 ? 7 : 1) * m * o * (.6 + .8 * hash(i, 31))]); b.push([x + 4, 293 + (9 + 11 * hash(i, 33)) * m * o]); } paper(g, a.concat(b.reverse()), DIRT, { shadow: null, edge: 1.8, edgeColor: '#3f4319' }); };
export default {
  id: 'necro', tilt: -1.2, rough: .9, borderW: 4, border: '#191a10', cut: arch(6, 194, 256, 70, 3), box: [[5, 44], [195, 44], [193, 254], [7, 254]], logo: { maxW: 186, y: 207 }, strip: { y: 253, bg: '#c9e021' },
  back: ({ svgEl, roughPts, pathStr }) => { const s = pathStr(roughPts(SLAB, 'ns', 1.6, 18)), r = pathStr(roughPts(RIM, 'nr', 1.1, 20)), t = pathStr(roughPts(TREF, 'nt', .8, 12)), base = pathStr(roughPts([[-26, 252], [222, 250], [226, 276], [-30, 278]], 'nb', 1.4, 22));
    return svgEl(`<defs><pattern id="nch" width="5.5" height="5.5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="2" cy="2" r="1.25" fill="#2c2f1b"/></pattern></defs><g transform="translate(9 11)" fill="#000" opacity=".55"><path d="${s}"/><path d="${t}"/><path d="${base}"/></g>
<g stroke="#15140c" stroke-width="3" stroke-linejoin="round"><path d="${t}" fill="#8d9272"/><path d="${s}" fill="#7f8465"/></g><path d="M196 262L211 262L209 62Q203 18 172 -12L160 -16Q196 20 197 70Z" fill="#4d5139"/><path d="M-13 200L-13 62Q-6 6 52 -30L70 -36Q12 0 0 62L-3 200Z" fill="#a9ad8b"/><path d="${s}" fill="url(#nch)" opacity=".5"/><path d="M94 -48L99 -80L104 -48Z" fill="#a9ad8b"/><path d="${r}" fill="none" stroke="#2f321f" stroke-width="2.4"/>
<path d="${crack}" fill="none" stroke="#15140c" stroke-width="2.6" stroke-linejoin="miter"/><path d="M-15 262L-15 226L-8 232L-6 242L0 246L2 262ZM211 262L210 210L204 222L206 236L198 244L196 262Z" fill="#5f7414"/><path d="M52 -30L66 -37L88 -43L84 -36L70 -34L66 -27Z" fill="#6d8518"/>
<path d="${base}" fill="#6c7156" stroke="#15140c" stroke-width="3"/><path d="M-27 263L225 261L226 275L-30 277Z" fill="#474b34"/>`, { x: -60, y: -110, w: 320, h: 420 }); },
    front: ({ A, svgEl }) => svgEl(CREST + PIN, { x: -50, y: 60, w: 100, h: 130 }) + `<span class="nlh"><i style="background-image:url(${A}${F}hand.webp)"></i></span>`,
  css: `.p-necro .nlh{position:absolute;left:217px;top:-97px;width:88px;height:132px;transform:scaleX(-1) rotate(-7deg);transform-origin:20% 10%;filter:drop-shadow(-4px 6px 0 rgb(0 0 0/.5));transition:transform .2s cubic-bezier(.3,1.6,.5,1)}.p-necro .nlh i{display:block;width:100%;height:100%;background-size:800% 100%;background-position:0 0}
@keyframes nlh{to{background-position:114.2857% 0}}.p-necro.live .nlh i{animation:nlh .92s steps(8) infinite}.p-necro.live .nlh{transform:scaleX(-1) rotate(-3deg) translateY(3px)}@media (prefers-reduced-motion:reduce){.p-necro.live .nlh i{animation:none}}`,
  tick(api, s) { // 手一只只扒上来，碑就往下沉一下；之后每隔一阵再拽一把
    if (s.reduced || !s.on) return; const S = s.st, n = HANDS.filter(h => s.t > h[7] + .06).length, tug = Math.floor(Math.max(0, s.t - 1.4) / 2.3), ph = (s.t - 1.4) % 2.3; const key = n < 5 ? 'h' + n : ph < .16 && tug ? 't' + tug : 'r'; if (key === S.key) return; S.key = key;
    api.world?.nudge?.(api.id, key[0] === 'r' ? { y: 4, r: 0 } : key[0] === 't' ? { y: 10, r: tug % 2 ? 1.6 : -1.6 } : { y: n * 2.4, r: n ? (n % 2 ? -1.8 : 1.6) : 0 });
  },
  leave(api) { api.world?.nudge?.(api.id, { x: 0, y: 0, r: 0 }); },
  world(g, s, api) { // 食尸鬼在碑后面，从土里站起来，拖着脚来回晃
    const im = api.image(F + 'ghoul.webp'); if (!im.width) return; const fw = im.width / 8, t = s.reduced ? 3 : s.t;
    for (const [x0, gy, h, dir, d] of GHOULS) { const up = ease.back(seg(t, d, d + .55)) * (s.on || s.reduced ? 1 : s.k); if (up <= 0) continue; const w = h * fw / im.height, T = Math.max(0, t - d - .5), per = 5.2, u = T % per / per, walk = u < .42 ? u / .42 : u < .5 ? 1 : u < .92 ? 1 - (u - .5) / .42 : 0, mv = (u < .42 || (u > .5 && u < .92)) && T > 0, face = u < .46 ? dir : -dir; // 往外走，再摸回来
      const x = x0 + dir * 46 * ease.io(walk), f = s.reduced ? 1 : mv ? T * 9 : 0, rot = s.reduced ? 0 : Math.sin(T * 3.1 + d * 9) * .07 + (1 - Math.min(1, up)) * .35 * dir;
      g.globalAlpha = .4 * Math.min(1, up) * s.k; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, gy, w * .42, 7, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
      g.save(); g.beginPath(); g.rect(x - w * 1.2, gy - h * 1.6, w * 2.4, h * 1.6 + 3); g.clip(); g.translate(x, gy + h * (1 - up) + 3); if (face > 0) g.scale(-1, 1); g.rotate(rot * (face > 0 ? -1 : 1)); g.drawImage(im, Math.floor(f) % 8 * fw, 0, fw, im.height, -w * .5, -h, w, h); g.restore();
      const dk = (1 - seg(t, d + .5, d + 1.1) * .5) * Math.min(1, seg(t, d - .1, d + .1) * 1.2) * s.k; const m = []; for (let i = 0; i <= 8; i++) m.push([x0 - 40 + i * 10, gy + 6 - (i % 8 ? (7 + 13 * hash(d, i)) * dk : 0)]); g.globalAlpha = Math.min(1, dk * 2); paper(g, m, DIRT, { shadow: null, edge: 1.6, edgeColor: '#4a4a22' }); g.globalAlpha = 1; }
  },
  fx(g, s, api) {
    const S = s.st, t = s.reduced ? 3 : s.t, k = s.k; S.p ||= new Parts(70); const open = ease.out(seg(t, 0, .22)) * k * (1 + .12 * Math.sin(t * 5));
    // 地裂
    paper(g, fissure(0, 13 * open, 3), DIRT, { shadow: null, edge: 2, edgeColor: '#0d0c07' }); paper(g, fissure(0, 7 * open, 3), '#8fae18', { shadow: null }); paper(g, fissure(0, 3 * open, 3), '#f1ff74', { shadow: null });
    // 绿火：平时低低地烧，每隔一阵窜一下
    const leap = Math.max(0, Math.sin(t * 2.7)) ** 6, first = Math.sin(seg(t, .02, .5) * Math.PI); g.globalAlpha = Math.min(1, k * 1.4); for (let i = 0; i < 8; i++) { const x = -58 + i * 46 + 6 * hash(i), mid = Math.sin((i + .5) / 8 * Math.PI), h = (16 + 12 * hash(i, 4) + 46 * first * mid + 34 * leap * hash(i, 7)) * open; flame(g, x, 290, 24 + 7 * hash(i, 2), h, t * 1.25, i * 7, FIRE); }
    g.globalAlpha = 1; glow(g, 100, 286, 150, 'rgba(190,230,30,.5)', .3 * open);
    // 骷髅手：伸直了窜上来，停一下，扣下去
    g.save(); g.beginPath(); g.rect(-170, -170, 540, 466); g.clip(); // 收回去时只在地面以上看得见
    HANDS.forEach(([gx, gy, x, y, r, sc, side, d], i) => { const a = seg(t, d - .22, d), c = seg(t, d, d + .1), out = 1 - k; if (a <= 0 || k < .02) return; const e = ease.out(a), over = (1 - c) * a, tw = Math.sin(t * 2.1 + i * 2) * .04 + (Math.floor(Math.max(0, t - 1.4) / 2.3) && (t - 1.4) % 2.3 < .2 ? .12 : 0); const X = gx + (x - gx) * e, Y = gy + 24 + (y - gy - 24 - over * 20) * e + out * 70; g.save(); g.globalAlpha = Math.min(1, k * 1.6);
      const len = Math.hypot(gx - X, gy + 3 - Y) / sc, ar = Math.atan2(-(gx - X), gy + 3 - Y); g.save(); g.translate(X, Y); g.rotate(ar); g.scale(sc, sc); const bb = [bone([-4, 2], [-6, len], 6.5), bone([4.5, 2], [5, len], 5.5)]; for (const p of bb) { poly(g, p); g.strokeStyle = '#15140c'; g.lineWidth = 3.4; g.stroke(); } for (const p of bb) { poly(g, p); g.fillStyle = BONE2; g.fill(); } g.restore();
      boneHand(g, X, Y, r * (.35 + .65 * c) + tw, sc, .05 + .85 * ease.back(c) + (i === 4 ? .25 * Math.sin(t * 5) - .35 : tw), side, 0, i === 4 ? Math.sin(t * 4) : 0); g.restore(); });
    g.restore(); lip(g, open); g.globalAlpha = Math.min(1, k * 1.4); for (let i = 0; i < 9; i++) flame(g, -44 + i * 36 + 9 * hash(i, 11), 295, 15 + 6 * hash(i, 12), (12 + 9 * hash(i, 14) + 14 * leap * hash(i, 17)) * open, t * 1.4 + 9, i * 5 + 2, FIRE); flame(g, 241, -84, 21, (30 + 10 * Math.sin(t * 4)) * k, t * 1.1, 4, FIRE); g.globalAlpha = 1;
    // 碎土和火星
    if (s.on && !s.reduced) { for (const h of HANDS) if (t > h[7] - .2 && t - s.dt <= h[7] - .2) for (let i = 0; i < 7; i++) S.p.add({ x: h[0] + (hash(i, t) - .5) * 22, y: h[1] - 4, vx: (hash(i, t, 2) - .5) * 190, vy: -110 - 150 * hash(i, t, 3), g: 620, life: .6 + .3 * hash(i, t, 4), z: 3 + 5 * hash(i, 9), r: i, vr: 8, c: i % 3 ? '#2b2716' : '#59611f' }); if (Math.random() < s.dt * 9) S.p.add({ x: -40 + 280 * Math.random(), y: 284, vx: (Math.random() - .5) * 20, vy: -45 - 60 * Math.random(), life: 1.1, z: 2 + 2 * Math.random(), r: 0, vr: 3, c: ACID }); }
    S.p.step(s.reduced ? 0 : s.dt); S.p.draw((p, u) => { g.save(); g.globalAlpha = (1 - u ** 3) * k; g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.beginPath(); g.moveTo(-p.z, -p.z * .5); g.lineTo(p.z * .4, -p.z); g.lineTo(p.z, p.z * .4); g.lineTo(-p.z * .3, p.z); g.fill(); g.restore(); });
  },
};
