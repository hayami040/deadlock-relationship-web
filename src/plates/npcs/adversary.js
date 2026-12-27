// 恶魔：星际大门里跑出来的捕食者，没人见过全貌，所以只画一排牙和几点深海里的诡光。
// 指上去：黑影从底下涌上来，上下两排牙一合，把整块牌子吞掉；黑里只剩几点光，然后慢慢吐出来。魔液要是在附近，会吓得发抖
import { hash, noise, ease, seg, lerp, clamp, TAU, poly, glow } from '../kit/draw.js';
const BK = '#04070a', DEEP = '#0b1a1d', BONE = ['#E4DDB8', '#C9C39A', '#EFE9CC'], GL = ['#B8F24A', '#4FE0C0', '#B8F24A', '#E8FF9A', '#4FE0C0'];
const teeth = (n, x0, x1, sd) => { const o = []; let x = x0; for (let i = 0; i < n; i++) { const w = (x1 - x0) / n * (.7 + .6 * hash(sd, i)), h = 13 + 23 * hash(sd, i, 2) * (i % 3 ? .75 : 1.25), t = (hash(sd, i, 3) - .5) * 9; o.push({ x, w, h, t, c: BONE[i % 3] }); x += w; } const k = (x1 - x0) / (x - x0); return o.map(t => ({ ...t, x: x0 + (t.x - x0) * k, w: t.w * k })); };
const LOW = teeth(15, 4, 226, 3), BL = teeth(15, -46, 276, 8), BU = teeth(14, -40, 270, 21);
const tsvg = (t, y, d) => `<path d="M${t.x.toFixed(1)} ${y}Q${(t.x + t.w * .12).toFixed(1)} ${y - d * t.h * .5} ${(t.x + t.w * .5 + t.t).toFixed(1)} ${(y - d * t.h).toFixed(1)}Q${(t.x + t.w * .78).toFixed(1)} ${y - d * t.h * .45} ${(t.x + t.w * .96).toFixed(1)} ${y}Z" fill="${t.c}"/><path d="M${(t.x + t.w * .6).toFixed(1)} ${y}L${(t.x + t.w * .5 + t.t).toFixed(1)} ${(y - d * t.h).toFixed(1)}Q${(t.x + t.w * .78).toFixed(1)} ${y - d * t.h * .45} ${(t.x + t.w * .96).toFixed(1)} ${y}Z" fill="#7d7a58"/>`;
const EYE = [[24, 20, 3.2], [42, 33, 1.8], [203, 17, 2.6], [212, 38, 1.6], [186, 28, 1.4]];
const FAR = Array.from({ length: 11 }, (_, i) => ({ x: -10 + 250 * hash(i, 31), y: -66 + 218 * hash(i, 32), r: 1.6 + 3.6 * hash(i, 33), c: GL[i % 5], sd: i }));
const CYC = 6.2, T = { bite: .58, hold: 2.35, open: 3.2 };
const tooth = (g, x, y, t, d, k) => { const w = t.w, h = t.h * k; g.fillStyle = t.c; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .12, y - d * h * .5, x + w * .5 + t.t * k, y - d * h); g.quadraticCurveTo(x + w * .78, y - d * h * .45, x + w * .96, y); g.closePath(); g.fill(); g.fillStyle = '#7d7a58'; g.beginPath(); g.moveTo(x + w * .6, y); g.lineTo(x + w * .5 + t.t * k, y - d * h); g.quadraticCurveTo(x + w * .78, y - d * h * .45, x + w * .96, y); g.closePath(); g.fill(); };
export default {
  id: 'npc:adversary', tilt: 0, bg: BK, border: '#1d3234', borderW: 1.8, rough: 2.4,
  cut: [[2, 18], [22, 9], [38, 14], [66, 3], [98, 9], [128, 2], [158, 8], [190, 1], [208, 11], [228, 8], [225, 40], [230, 62], [224, 90], [180, 86], [140, 92], [96, 87], [52, 92], [6, 88], [0, 58], [6, 40]],
  inside: ({ svgEl }) => svgEl(`<path d="M0 0H230V14C190 30 160 16 118 27C80 36 40 20 0 34Z" fill="${DEEP}"/><path d="M0 0H230V5C200 14 150 8 110 14C70 20 30 10 0 18Z" fill="#12292b"/>${LOW.map(t => tsvg(t, 95, 1)).join('')}`, { w: 230, h: 92 }),
  art: ({ svgEl }) => svgEl(EYE.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r * 2.300}" fill="${GL[i]}" opacity=".18"/><circle class="ad-e" cx="${x}" cy="${y}" r="${r}" fill="${GL[i]}"/>`).join(''), { w: 230, h: 92 }),
  name: { x: 115, y: 34, size: 50, max: 130, color: '#DDE6B4', font: "'Zh Serif','Zh Black',serif", css: 'text-shadow:3px 3px 0 #000;letter-spacing:.06em' }, en: { x: 115, y: 66, size: 14, color: '#DDE6B4', css: 'background:#04070a;padding:1px 6px' },
  tick(api, s) { const u = s.t % CYC, S = s.st, gone = !s.reduced && s.on && u > T.bite - .02 && u < T.hold; if (S.g !== gone) { S.g = gone; for (const q of ['.np-name', '.np-en', '.np-art', '.np-face', '.np-edge']) { const e = api.$(q); if (e) e.style.visibility = gone ? 'hidden' : ''; } } const V = api.world?.at?.('viscous'); if (V && !s.reduced) { const near = Math.hypot(V.x - 115, V.y - 46) < 1600; if (near) api.world.nudge('viscous', s.on ? { x: Math.sin(s.t * 47) * 2.4, y: Math.cos(s.t * 39) * 1.2, r: Math.sin(s.t * 31) * 1.3 } : {}); } },
  leave(api) { if (api.world?.at?.('viscous')) api.world.nudge('viscous', {}); for (const q of ['.np-name', '.np-en', '.np-art', '.np-face', '.np-edge']) { const e = api.$(q); if (e) e.style.visibility = ''; } api.st().g = false; },
  world(g, s) { // 海底的暗：一大片不规则的黑从牌子底下漫开
    const k = (s.reduced ? .8 : ease.out(seg(s.t, 0, .5))) * s.k, t = s.reduced ? 0 : s.t; for (const [m, a, c] of [[1.32, .4, '#071416'], [1.08, .55, '#050d10'], [.84, .8, BK]]) { g.globalAlpha = a * k; g.fillStyle = c; poly(g, Array.from({ length: 34 }, (_, i) => { const b = i / 34 * TAU, r = m * k * (.86 + .34 * noise(i * .9 + m * 9, t * .7)) * (i % 2 ? 1 : .9); return [115 + Math.cos(b) * 218 * r, 64 + Math.sin(b) * 168 * r]; })); g.fill(); } g.globalAlpha = 1;
  },
  fx(g, s) {
    const u = s.reduced ? 0 : s.t % CYC, A = s.k, t = s.reduced ? 1 : s.t; g.globalAlpha = A;
    if (!s.reduced && u < T.open) {
      const shut = u < T.bite ? ease.in(seg(u, 0, T.bite)) : 1 - ease.io(seg(u, T.hold, T.open)), k = s.on ? shut : shut * s.k, chomp = u > T.bite ? Math.exp(-(u - T.bite) * 13) * Math.sin((u - T.bite) * 50) * 5 : 0, line = 44 + chomp; const yl = lerp(300, line + 21, k), yu = lerp(-150, line - 19, k);
      // 下颚和上颚：两块往中间合的黑，边上长牙
      const gum = (x, sd) => 7 * noise(x / 23, sd) + 24 * Math.pow((x - 115) / 200, 2);
      const low = [], up = []; for (let x = -52; x <= 283; x += 11.1) { low.push([x, yl + gum(x, 3) * (1 - k * .75)]); up.push([x, yu - gum(x, 9) * (1 - k * .75)]); }
      if (k > .02) { g.globalAlpha = A * seg(k, .02, .2); g.save(); g.beginPath(); g.rect(-170, -170, 540, 600); g.clip(); 
        // 嘴的外形（合上时是一整坨黑），边缘像礁石一样坑坑洼洼
        const mass = (edge, dir) => { const H = 128 * Math.min(1, .45 + k), o = [], y0 = (edge[0][1] + edge[15][1]) / 2; for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI, r = 1 + .3 * (noise(i * .8 + dir * 7, t * .8) - .5) + (i % 3 === 1 ? .1 : 0); o.push([115 + Math.cos(a) * 184 * r, y0 + dir * (6 + Math.sin(a) ** .7 * H * r)]); } poly(g, [...edge, ...o]); g.fillStyle = BK; g.fill(); g.lineJoin = 'round'; g.strokeStyle = '#244a4b'; g.lineWidth = 2; poly(g, o, false); g.stroke(); };
        mass(low, 1); mass(up, -1); g.restore(); const e = (E, x) => { const i = clamp((x + 52) / 11.1, 0, E.length - 1.01), j = Math.floor(i); return lerp(E[j][1], E[j + 1][1], i - j); };
        for (const q of BL) tooth(g, q.x, e(low, q.x + q.w / 2) + 5, q, 1, 1.75 - .35 * k); for (const q of BU) tooth(g, q.x, e(up, q.x + q.w / 2) - 5, q, -1, 1.75 - .35 * k); }
      // 吞下去以后：黑里几点光，像眼睛，跟着转
      g.globalAlpha = A; const inn = seg(u, T.bite + .12, T.bite + .5) * (1 - seg(u, T.hold - .1, T.hold + .3)); if (inn > 0) for (const f of FAR) { const bl = Math.abs(Math.sin(t * .9 + f.sd * 1.7)) > .1 ? 1 : .1, x = f.x + Math.sin(t * .8 + f.sd) * 5, y = f.y + Math.cos(t * .6 + f.sd * 2) * 4; if (Math.abs(y - 44) < 46) continue; g.globalAlpha = A * inn * bl; glow(g, x, y, f.r * 6, f.c, .5); g.fillStyle = f.c; g.beginPath(); g.ellipse(x, y, f.r * 1.5, f.r * bl, .2, 0, TAU); g.fill(); g.fillStyle = BK; g.beginPath(); g.ellipse(x, y, f.r * .35, f.r * .9 * bl, .2, 0, TAU); g.fill(); }
      // 咬合那一下：牙缝里迸出来的气泡
      const b = u - T.bite; if (b > 0 && b < 1.7) for (let i = 0; i < 20; i++) { const x = 115 + (hash(i, 1) - .5) * 390 * ease.out(Math.min(1, b * 2.4)), y = 44 - 40 * hash(i, 2) - 120 * b * (.5 + hash(i, 3)) + Math.sin(b * 6 + i) * 4, r = 2 + 6 * hash(i, 4); g.globalAlpha = A * (1 - b / 1.7); g.strokeStyle = '#8FD9CF'; g.lineWidth = 1.600; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, y, r * .55, 3.4, 4.6); g.stroke(); }
    }
    // 平时：牌子上的诡光一明一灭，慢慢漂
    if (s.reduced || u > T.open - .3) { EYE.forEach(([x, y, r], i) => { const v = .5 + .5 * Math.sin(t * (1.7 + i * .4) + i); g.globalAlpha = A * v; glow(g, x, y, 22, GL[i], .55); }); for (let i = 0; i < 7; i++) { const q = (t * .23 + i / 7) % 1, x = 20 + 190 * hash(i, 5) + Math.sin(q * 9 + i) * 7, y = 96 - 170 * q; g.globalAlpha = A * Math.sin(Math.PI * q) * .8; g.strokeStyle = '#8FD9CF'; g.lineWidth = 1.400; g.beginPath(); g.arc(x, y, 2 + 3 * hash(i, 6), 0, TAU); g.stroke(); } }
    g.globalAlpha = 1;
  },
};
