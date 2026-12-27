// 鼠王：啃过的名牌边、拉塔尼亚军旗。指到他，121 只有名有姓的老鼠和 13 个家族从名牌底下涌出来跑遍全城
import { sprite, strip, Parts, hash, noise, ease, seg, TAU, CREAM } from '../kit/draw.js'; import RATS from '../../data/rat_names.json';
const F = 'fx/ratking/'; const bite = (cx, cy, r, a0, a1, n = 5) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, k = r * (i % 2 ? 1.12 : .9); return [cx + Math.cos(a) * k, cy + Math.sin(a) * k]; });
const HOT = { Valerie: '#C94B72' }; // 瓦莱丽迷上了维克多，她只往那边跑
export default {
  id: 'ratking', tilt: -2.2, rough: 1.8,
  cut: [[5, 9], [58, 5], ...bite(74, 4, 11, 180, 0), [130, 3], [193, 1], ...bite(200, 40, 13, -100, -262), [196, 120], ...bite(200, 176, 10, -95, -265), [197, 238], ...bite(196, 258, 17, -88, -186), [120, 257], ...bite(100, 259, 9, 0, -180), [4, 254], ...bite(1, 150, 12, 88, -88)],
  box: [[5, 9], [193, 1], [197, 254], [4, 254]], logo: { y: 203, maxW: 170, maxH: 74 }, port: { y: 0, clip: true },
  back: ({ A }) => `<img src="${A}${F}flag.webp" alt="" style="left:-64px;top:-92px;width:170px;transform:rotate(-13deg)">`,
  front: ({ A }) => `<img src="${A}${F}stand.webp" alt="" style="left:122px;top:-41px;width:78px"><img src="${A}${F}stand2.webp" alt="" style="left:-22px;top:214px;width:56px">`,
  world(g, s, api) {
    const S = s.st, run = api.image(F + 'run.webp'); S.a ||= []; S.i ??= s.reduced ? 7 : Math.floor(Math.random() * RATS.length); S.acc ||= 0; const V = api.world?.at?.('frank');
    const step = (dt, t) => { if (s.on) S.acc += dt * (t < 1.2 ? 26 : 13); while (S.acc > 1 && S.a.length < 90) { S.acc--; const r = RATS[S.i++ % RATS.length], sd = S.i * 1.37, val = r.n === 'Valerie' && V; const a = val ? Math.atan2(V.y - 210, V.x - 100) : (hash(sd) * TAU), pack = r.g ? 4 : 1; for (let k = 0; k < pack; k++) { const e = [100 + Math.cos(a) * 82, 150 + Math.sin(a) * 96]; S.a.push({ x: e[0] - Math.cos(a) * 60 - k * 26 * Math.cos(a), y: e[1] - Math.sin(a) * 60 + (k % 2 ? 15 : -11) * (k ? 1 : 0), a, v: (val ? 330 : 210 + 190 * hash(sd, 2)) * (1 - k * .03), t: -k * .05, life: val ? 9 : 2.3 + 1.6 * hash(sd, 3), sd: sd + k, w: 64 + 30 * hash(sd, 4) - k * 5, n: k ? '' : r.n, g: r.g, val }); } }
      for (const r of S.a) { r.t += dt; if (r.t < 0) continue; if (r.val) { const d = Math.hypot(V.x - r.x, V.y + 118 - r.y); if (d < 26) { r.stop = true; r.life = Math.min(r.life, r.t + 1.6); } else r.a = Math.atan2(V.y + 118 - r.y, V.x - r.x); } else r.a += (noise(r.t * 1.7 + r.sd * 9, r.sd) - .5) * 2.6 * dt; if (!r.stop) { r.x += Math.cos(r.a) * r.v * dt; r.y += Math.sin(r.a) * r.v * dt * .82; } } S.a = S.a.filter(r => r.t < r.life); S.a.sort((p, q) => p.y - q.y); };
    if (!s.reduced) step(s.dt, s.t); else if (!S.still) { S.still = true; for (let i = 0; i < 96; i++) step(1 / 60, i / 60); } let shown = 0;
    for (const r of S.a) { if (r.t < 0) continue; const fl = Math.cos(r.a) < 0, al = Math.min(1, r.t * 9) * Math.min(1, (r.life - r.t) * 3) * (s.on ? 1 : s.k); g.globalAlpha = .34 * al; g.fillStyle = '#000'; g.beginPath(); g.ellipse(r.x, r.y + 2, r.w * .34, r.w * .07, 0, 0, TAU); g.fill(); g.globalAlpha = 1; sprite(g, run, 8, r.stop ? 0 : r.t * r.v * .062 + r.sd * 8, r.x, r.y + 3, r.w, { flip: fl, rot: (fl ? -1 : 1) * Math.sin(r.a) * .5 * (fl ? -1 : 1), alpha: al }); if (r.stop) strip(g, '♥', r.x, r.y - r.w * .75, { bg: '#C94B72', size: 13, alpha: al }); }
    for (const r of S.a) if (r.n && r.t > .12 && shown < 22) { shown++; const al = Math.min(1, (r.t - .12) * 7) * Math.min(1, (r.life - r.t) * 3) * (s.on ? 1 : s.k); strip(g, r.n, r.x, r.y - r.w * .5 - 10, { bg: HOT[r.n] || (r.g ? '#2c2422' : '#7E2F35'), size: 17, rot: (hash(r.sd) - .5) * .16, pad: 6, alpha: al }); }
  },
  fx(g, s, api) { // 名牌正面：两只沿着上沿来回跑
    const run = api.image(F + 'run.webp'); for (let i = 0; i < 2; i++) { const T = s.reduced ? .8 : s.t, p = (T * (.42 + i * .13) + i * .5) % 2, d = p < 1, u = d ? p : 2 - p; sprite(g, run, 8, T * 17 + i * 3, 12 + 112 * u + i * 8, 7 - 5 * u, 54, { flip: !d, alpha: s.k }); }
  },
};
