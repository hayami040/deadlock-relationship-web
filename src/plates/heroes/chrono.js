// 悖论：被切成四段、错位的名牌，两侧散着表盘碎片，角上挂博物馆展签。
// 指到她：时间一卡，前后各裂出一个残影，瞬间和旁边的名牌换位（大招 Paradoxical Swap），半秒后换回来；蓝玫瑰的花瓣落到一半停住，再倒着飞回去
import { hash, ease, seg, Spring, lerp, INK, CREAM, poly } from '../kit/draw.js';
const PINK = '#ff3f86', CYAN = '#33b9cf', EDGE = '#E9DCC5', P = 7.2;
const SHOW = [['展品', '荷马胸像'], ['展品', '阿努比斯之书'], ['展品', '根特祭坛画'], ['展品', '维里连挂坠盒'], ['即将展出', '那沙拉的瓶子']];
// 四段：每段的上边和下边（左 y、右 y），以及静止时错开多少
const CUTS = [[4, 2], [54, 43], [110, 121], [170, 160], [256, 253]], OFF = [-4, 8, -8, 3], X0 = 4, X1 = 196;
const quad = (i, l = X0, r = X1, a = 0, b = 0) => [[l, CUTS[i][0] + a], [r, CUTS[i][1] + a], [r - (i === 3 ? 1 : 0), CUTS[i + 1][1] - b], [l, CUTS[i + 1][0] - b]];
const d = p => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
// 表盘碎片：扇环加罗马数字。中心 (100,130)
const N = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const shard = (a0, a1, push, rot, jag) => {
  const R = 158, r = 112, o = [], q = (a, k) => { const t = (a - 90) * Math.PI / 180; return [100 + Math.cos(t) * k, 130 + Math.sin(t) * k]; };
  for (let a = a0; a <= a1; a += 4) o.push(q(a, R)); o.push(q(a1 + jag, (R + r) / 2 + 6)); for (let a = a1; a >= a0; a -= 4) o.push(q(a, r)); o.push(q(a0 + jag * .8, (R + r) / 2 - 4));
  let s = `<path d="${d(o)}" fill="#000" opacity=".5" transform="translate(4 6)"/><path d="${d(o)}" fill="${CYAN}" transform="translate(-3 0)"/><path d="${d(o)}" fill="${PINK}" transform="translate(3 1)"/><path d="${d(o)}" fill="#ece0c8"/>`;
  for (let a = Math.ceil(a0 / 6) * 6; a <= a1; a += 6) { const [x, y] = q(a, R - 4), [u, v] = q(a, a % 30 ? R - 10 : R - 14); if (a > a0 + 1 && a < a1 - 1) s += `<path d="M${x} ${y}L${u} ${v}" stroke="${INK}" stroke-width="${a % 30 ? 1.4 : 3}"/>`; }
  for (let a = Math.ceil(a0 / 30) * 30; a <= a1; a += 30) if (a - a0 > 5 && a1 - a > 5) { const [x, y] = q(a, R - 27); s += `<text x="${x}" y="${y}" transform="rotate(${a} ${x} ${y})" font-family="Pulp,serif" font-weight="700" font-size="19" fill="${INK}" text-anchor="middle" dominant-baseline="central">${N[(a / 30 + 12) % 12]}</text>`; }
  const arc = k => 'M' + Array.from({ length: Math.floor((a1 - a0 - 4) / 4) + 1 }, (_, i) => q(a0 + 2 + i * 4, k).map(v => v.toFixed(1)).join(' ')).join('L'); s += `<path d="${arc(R - 2)}" fill="none" stroke="${INK}" stroke-width="1.4"/><path d="${arc(r + 5)}" fill="none" stroke="#a99778" stroke-width="6" opacity=".55"/><path d="${arc(r + 10.5)}" fill="none" stroke="${INK}" stroke-width=".9"/>`;
  const m = ((a0 + a1) / 2 - 90) * Math.PI / 180, c = q((a0 + a1) / 2, 135); return `<g transform="translate(${Math.cos(m) * push} ${Math.sin(m) * push}) rotate(${rot} ${c[0]} ${c[1]})">${s}</g>`;
};
// 蓝玫瑰的一片花瓣：心形，翻卷的边是亮的
const petal = (g, x, y, r, k, c, al) => { g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(r); g.scale(k * (.55 + .45 * Math.abs(Math.cos(r * .7 + x * .01))), k); const heart = () => { g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-5, 9, -13, 0, -9, -7); g.bezierCurveTo(-6, -12, -2, -10, 0, -6.5); g.bezierCurveTo(3, -11, 9, -11, 10.5, -5); g.bezierCurveTo(12, 1, 6, 8, 0, 12); g.closePath(); }; heart(); g.save(); g.translate(2, 3.5); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.restore(); heart(); g.fillStyle = c; g.fill(); g.lineWidth = 1.3; g.strokeStyle = '#142a5c'; g.stroke(); g.beginPath(); g.moveTo(-9, -7); g.bezierCurveTo(-6, -12, -2, -10, 0, -6.5); g.bezierCurveTo(3, -11, 9, -11, 10.5, -5); g.bezierCurveTo(6, -7, 3, -5, .5, -2.5); g.bezierCurveTo(-2, -6, -6, -6, -9, -7); g.fillStyle = '#a9ccff'; g.fill(); g.beginPath(); g.moveTo(0, 12); g.lineTo(-1, 1); g.lineTo(1, 1); g.fillStyle = '#142a5c'; g.fill(); g.restore(); };
// 残影：把整块名牌压成单色剪纸
const duo = {};
function ghost(api, hue) {
  if (duo[hue]) return duo[hue]; const bg = api.image('heroes/chrono/bg.webp'), p = api.image('heroes/chrono/p.webp'); if (!bg.complete || !p.complete || !bg.width || !p.width) return null;
  const c = document.createElement('canvas'); c.width = 300; c.height = 390; const g = c.getContext('2d'); g.scale(1.5, 1.5); poly(g, [[4, 4], [196, 2], [195, 253], [4, 256]]); g.clip();
  g.drawImage(bg, 0, 0, 200, 260); g.globalCompositeOperation = 'source-over'; g.drawImage(p, 0, -34, 200, 200 * p.height / p.width); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#777'; g.fillRect(0, 0, 200, 260);
  g.globalCompositeOperation = 'color-dodge'; g.fillStyle = '#666'; g.fillRect(0, 0, 200, 260); g.globalCompositeOperation = 'multiply'; g.fillStyle = hue; g.fillRect(0, 0, 200, 260); g.globalCompositeOperation = 'screen'; g.fillStyle = hue; g.globalAlpha = .32; g.fillRect(0, 0, 200, 260);
  return duo[hue] = c;
}
const NEAR = ['dynamo', 'mirage', 'npc:dion', 'chessmaster', 'baba'];
function mates(api) { const w = api.world; if (!w?.at) return []; const ids = (w.ids?.() || NEAR).filter(i => i !== 'chrono'); return ids.map(id => { const v = w.at(id); return v && { id, x: v.x - 100, y: v.y - 130, npc: v.npc ?? id.startsWith('npc:'), r: Math.hypot(v.x - 100, v.y - 130) }; }).filter(v => v && v.r < 620).sort((a, b) => a.npc - b.npc || a.r - b.r).slice(0, 2); }
const put = (api, x, y) => { api.body.style.translate = x || y ? `${x}px ${y}px` : ''; };
function unswap(api) { const st = api.st(); if (st.sw) { api.world.nudge?.(st.sw.id, { x: 0, y: 0, r: 0 }); st.sw = null; } put(api, 0, 0); }
export default {
  id: 'chrono', tilt: 1.2, cut: [[4, 4], [196, 2], [195, 253], [4, 256]], logo: { maxW: 150, x: 98 }, strip: { x: 104 },
  back: ({ svgEl }) => svgEl(`<g class="ck">${shard(58, 118, 9, 5, 5)}${shard(240, 284, 8, -6, -5)}${shard(290, 316, 17, 9, 4)}${shard(128, 146, 18, -14, 5)}</g>`, { x: -90, y: -60, w: 380, h: 380 }),
  mid: ({ A, svgEl }) => CUTS.slice(0, 4).map((_, i) => {
    const q = quad(i), up = i ? q : [[X0, -80], [X1, -80], q[2], q[3]], im = `<img src="${A}heroes/chrono/bg.webp" alt="" style="width:200px;height:260px">`, clip = p => `clip-path:polygon(${p.map(v => v[0] + 'px ' + (v[1] + 80) + 'px').join(',')})`;
    const foot = i === 3 ? `<path d="M4 188L60 176L118 184L196 170V256H4Z" fill="#14100f" opacity=".87"/>` : '';
    const L = [[X0, q[0][1]], [X0 + 5, q[0][1]], [X0 + 5.5, q[3][1]], [X0, q[3][1]]], Rr = [[X1 - 5, q[1][1]], [X1, q[1][1]], [q[2][0], q[2][1]], [X1 - 5.5, q[2][1]]];
    const bar = i === 0 ? `<path class="cf" d="M${X0} 4L${X1} 2V7L${X0} 9Z"/>` : i === 3 ? `<path class="cf" d="M${X0} 251L195 248V253L${X0} 256Z"/>` : '';
    const rim = (i ? `<path class="cf" d="M${X0} ${q[0][1]}L${X1} ${q[1][1]}V${q[1][1] + 1.6}L${X0} ${q[0][1] + 1.6}Z"/>` : '') + (i < 3 ? `<path d="M${X0} ${q[3][1] - 1.6}L${X1} ${q[2][1] - 1.6}V${q[2][1]}L${X0} ${q[3][1]}Z" fill="${INK}"/>` : '');
    return `<span class="sl" style="transform:translateX(${OFF[i]}px)">${svgEl(`<path d="${d(q)}" fill="#000" opacity=".55" transform="translate(7 11)"/><path d="${d(quad(i, X0, X1, 1, 1))}" fill="${CYAN}" transform="translate(${-3.5 - i % 2 * 2} 0)"/><path d="${d(quad(i, X0, X1, 1, 1))}" fill="${PINK}" transform="translate(${3 + (i + 1) % 2 * 2.5} 0)"/>`)}<span class="sc" style="${clip(q)}"><span class="in">${im}</span></span><span class="sc" style="${clip(up)}"><span class="in">${['p', 'g', 'c'].map(k => `<img class="pt pt-${k}" src="${A}heroes/chrono/${k}.webp" alt="" style="left:0;top:-34px;width:200px"${k === 'p' ? '' : ' loading="lazy"'}>`).join('')}</span></span>${svgEl(foot + rim + `<path class="cf" d="${d(L)}"/><path class="cf" d="${d(Rr)}"/>` + bar)}</span>`;
  }).join(''),
  front: () => `<span class="tg"><svg style="left:-4px;top:-14px" width="104" height="74" viewBox="-4 -14 104 74" aria-hidden="true"><path d="M8 13Q2 -4 6 -12" fill="none" stroke="#d8c39a" stroke-width="1.8"/><path d="M4 12L14 2H96L95 47H14L3 37Z" fill="#000" opacity=".5" transform="translate(3 5)"/><path d="M4 12L14 1L97 3L95 47L14 48L3 37Z" fill="#E9DCC5"/><path d="M18 21.5H90" stroke="#b9a582" stroke-width="1"/><circle cx="9.5" cy="13" r="3.6" fill="#C93A74"/><circle cx="9.5" cy="13" r="1.7" fill="#1a1413"/></svg><span class="t1">展品</span><span class="t2">荷马胸像</span></span>`,
  css: `.p-chrono .pl-card,.p-chrono .pl-port,.p-chrono .pl-foot,.p-chrono .pl-frame,.p-chrono .pl-shadow{display:none}.p-chrono .sl,.p-chrono .sc,.p-chrono .in{position:absolute;left:0;top:0;width:200px;height:260px}.p-chrono .sc{top:-80px;height:340px}.p-chrono .in{top:80px}.p-chrono .cf{fill:${EDGE}}.p-chrono:focus-visible .cf{fill:#fff}
.p-chrono .ck{transform-origin:100px 130px}.p-chrono .tg{position:absolute;left:184px;top:14px;width:96px;height:48px;transform-origin:4px -12px;transform:rotate(7deg)}.p-chrono .t1,.p-chrono .t2{position:absolute;left:18px;white-space:nowrap;font-family:"Zh Black","PingFang SC",sans-serif;font-weight:900;line-height:1;color:#15100f}.p-chrono .t1{top:6px;font-size:12px;color:#A82A5E}.p-chrono .t2{top:27px;font-size:12.5px}`,
  enter(api) { api.st().m = mates(api); },
  leave(api) { unswap(api); },
  tick(api, s) {
    const S = s.st, E = S.E ||= { sl: [...api.el.querySelectorAll('.sl')], ck: api.$('.ck'), tg: api.$('.tg'), t1: api.$('.t1'), t2: api.$('.t2'), sp: new Spring(7, 60, 3.2) }; if (s.reduced) return;
    const T = s.t % P, n = Math.floor(s.t / P); S.m ||= mates(api);
    // 换位：0.5 秒换过去，停 0.65 秒再换回来
    const want = s.on && T > .5 && T < 1.15 && S.m.length ? S.m[n % S.m.length] : null;
    if (want && !S.sw) { S.sw = want; S.from = want; S.jump = 0; put(api, want.x, want.y); api.world.nudge?.(want.id, { x: -want.x, y: -want.y, r: 0 }); } else if (!want && S.sw) { unswap(api); S.jump = 0; S.home = true; } if (want) S.home = false;
    S.jump = (S.jump ?? 9) + s.dt;
    // 四段：蓄力时一格一格地错开，换位的瞬间甩出去，落地弹回
    const st = Math.floor(s.t * 14), chg = seg(T, .04, .5) * (T < .5 ? 1 : 0) + seg(T, P - .5, P) * .35, hit = S.jump < .4 ? 1 - ease.back(seg(S.jump, 0, .4)) : 0;
    E.sl.forEach((e, i) => { const jig = (hash(st, i, 3) - .5) * 2 * 20 * chg, h = hit * (i % 2 ? 46 : -46); e.style.transform = `translateX(${(OFF[i] + (jig + h) * s.k).toFixed(1)}px)`; });
    // 表盘：换位前飞快倒转，平时一秒倒退一格，冻结时不动
    const fz = T > 3.3 && T < 4.5, tk = Math.floor(Math.max(0, (T > 3.3 ? Math.max(3.3, T - 1.2) : T) - 1.2) / .62), goal = T < .5 ? 0 : -6 * tk; if (T < .5) S.rot = lerp(n ? -48 : 0, -360, ease.in(seg(T, 0, .5))); else { if (S.rot < -200) S.rot += 360; S.rot += (goal - S.rot) * Math.min(1, s.dt * 18); }
    E.ck.style.transform = s.k > 0 ? `rotate(${(s.on ? (S.lr = S.rot) : (S.lr || 0) * s.k).toFixed(2)}deg)` : '';
    // 展签：换一次位甩一下、换一件展品；冻结时停在半空
    if (S.jump < s.dt * 1.5 && s.on) { E.sp.s += S.home ? -170 : 230; if (S.home) { const q = SHOW[(n + 1) % SHOW.length]; E.t1.textContent = q[0]; E.t2.textContent = q[1]; } } if (!fz) E.sp.step(s.dt); E.tg.style.transform = s.k > 0 ? `rotate(${(7 + (E.sp.v - 7) * s.k).toFixed(2)}deg)` : '';
    if (s.k <= 0) { E.sl.forEach((e, i) => { e.style.transform = `translateX(${OFF[i]}px)`; }); E.t1.textContent = SHOW[0][0]; E.t2.textContent = SHOW[0][1]; }
  },
  world(g, s, api) {
    const S = s.st, a = ghost(api, CYAN), b = ghost(api, PINK); if (!a || !b) return; const T = s.reduced ? 2 : s.t % P, st = Math.floor((s.reduced ? 0 : s.t) * 10), pre = T < .5 ? ease.in(seg(T, 0, .5)) : 0;
    const gap = (24 + 5 * Math.sin(st * .5) + 60 * pre + (hash(st, 5) - .5) * 26 * pre) * ease.out(s.k), lag = S.sw && !s.reduced; const dr = (im, x, y, al, r = 0) => { g.save(); g.globalAlpha = al * s.k; g.translate(100 + x, 130 + y); g.rotate(r + .02); g.drawImage(im, -100, -130, 200, 260); g.restore(); };
    // 秒针：从名牌后面伸出来，跟着倒转
    g.save(); g.translate(100, 130); g.rotate((s.reduced ? 50 : (S.rot || 0) * 3 + 62) * Math.PI / 180); for (const [o, c] of [[5, 'rgba(0,0,0,.5)'], [0, PINK]]) { poly(g, [[-3 + o, 40 + o], [3 + o, 40 + o], [1.6 + o, -178 + o], [-1.6 + o, -178 + o]]); g.globalAlpha = s.k; g.fillStyle = c; g.fill(); } g.restore();
    if (!lag) { dr(a, -gap, -gap * .16, .92, -.03 * ease.out(s.k)); dr(b, gap, gap * .16, .92, .03 * ease.out(s.k)); }
    // 换位的轨迹：一串剪影沿途留下，隔着走，一格一格消失
    const m = S.from; if (m && S.jump < .5 && !s.reduced) for (let i = 1; i < 5; i++) { const u = i / 5, v = S.home ? 1 - u : u, al = seg(S.jump, .5, .1 + .07 * i); if (al > 0) dr(i % 2 ? b : a, m.x * v, m.y * v + (i % 2 ? 9 : -9), Math.ceil(al * 3) / 3 * .75, (i % 2 ? .05 : -.05)); }
  },
  fx(g, s, api) {
    const T = s.reduced ? 3.8 : s.t % P, u = T < 1.5 ? 0 : T < 3.3 ? ease.io(seg(T, 1.5, 4.6)) / ease.io(seg(3.3, 1.5, 4.6)) : T < 4.5 ? 1 : 1 - ease.in(seg(T, 4.5, 5.6)), fz = T >= 3.3 && T < 4.5; if (u <= 0) return;
    for (let i = 0; i < 6; i++) { const w = Math.min(1, u * (1.25 - i * .05)), x0 = 131 + (i % 3) * 5, y0 = 158 + (i % 2) * 6, side = i % 3 === 0 ? -1 : 1, x = x0 + side * (44 + 30 * hash(i, 2)) * Math.sin(w * 1.5) * (1 + i * .22) + Math.sin(w * 7 + i) * 9, y = y0 + w * w * (70 + 62 * hash(i, 4)) - Math.sin(w * Math.PI) * 26; petal(g, x + (fz && !s.reduced ? (hash(Math.floor(s.t * 20), i) - .5) * 1.1 : 0), y, w * (4 + i) + i, 1.05 + .4 * hash(i, 7), i % 2 ? '#2f63c4' : '#4a86e0', s.k * Math.min(1, w * 8)); }
    if (fz) { const al = s.k * Math.min(1, seg(T, 3.3, 3.4)) * (1 - seg(T, 4.42, 4.5)), im = api.image('fx/chrono/glass.webp'); if (im.width) { g.save(); g.globalAlpha = al; g.translate(-14, 204); g.rotate(-.12); const z = 46 * (1 + .5 * (1 - ease.out(seg(T, 3.3, 3.48)))); g.fillStyle = INK; poly(g, [[-29, -26], [27, -29], [30, 27], [-26, 29]]); g.fill(); g.drawImage(im, -z / 2, -z / 2, z, z); g.restore(); } }
  },
};
