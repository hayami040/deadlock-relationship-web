// 亥芮护士：名牌夹在病历板上，横着一条体温记录纸，旁边放着那只带眼睛的医疗包（官方模型）。
// 指上去：包抖两下，搭扣崩开，病人的痛苦尖叫着窜出来，体温线乱跳；她啪地合上，全吸回去，线归平。
import { INK, CREAM, clamp, lerp, ease, seg, hash, noise, poly, strip, glow, TAU } from '../kit/draw.js';
const F = 'fx/nurse/', T = 6.6, OPEN = .42, REEL = 3.15, SNAP = 3.62;
const BAG = { x: 151, y: 146, w: 104, h: 104 * 346 / 380 }, CUTY = 102 / 346; // 包盖和包身在贴图 102 像素处分开
const MOUTH = [BAG.x + BAG.w * .47, BAG.y + BAG.h * CUTY];
const TAPE = [[-30, 157], [60, 152], [150, 151], [231, 146], [226, 160], [232, 171], [150, 176], [60, 177], [-24, 182], [-29, 170]];
const rest = x => { const u = ((x + 400) % 46) / 46; return u < .3 ? 0 : u < .42 ? -3 * Math.sin((u - .3) / .12 * Math.PI) : u < .5 ? 0 : u < .55 ? -8 * (u - .5) / .05 : u < .61 ? lerp(-8, 5, (u - .55) / .06) : u < .66 ? lerp(5, 0, (u - .61) / .05) : 0; };
const tapeY = x => 169.5 - (x + 30) * .042;
// 怨气的路线：从包口出发的三次曲线。front 走名牌前面，其余从背后绕
const WR = [
  { p: [[252, 60], [150, -40], [262, -112]], s: 1.15, d: 0, front: 1 }, { p: [[290, 176], [318, 80], [308, 112]], s: .95, d: .16, front: 1 }, { p: [[220, 20], [60, -190], [-58, -92]], s: 1.2, d: .08 },
  { p: [[120, 130], [-150, 200], [-128, 62]], s: 1.05, d: .22 }, { p: [[290, 118], [322, 196], [282, 318]], s: .85, d: .3, front: 1 }, { p: [[90, 260], [-60, 330], [-96, 262]], s: .9, d: .34 }];
const bez = (w, u) => { const [a, b, c] = w.p, v = 1 - u, m = MOUTH; return [v * v * v * m[0] + 3 * v * v * u * a[0] + 3 * v * u * u * b[0] + u * u * u * c[0], v * v * v * m[1] + 3 * v * v * u * a[1] + 3 * v * u * u * b[1] + u * u * u * c[1]]; };
function wraith(g, w, i, c, t, k) {
  const out = ease.out(seg(c, OPEN + w.d, OPEN + w.d + .75)), back = ease.in(seg(c, REEL + w.d * .4, SNAP)); const u = out * (1 - back) * (.93 + .07 * Math.sin(t * 2.3 + i * 2)); if (u < .02) return;
  const tail = Math.max(0, u - lerp(.95, .66, seg(c, OPEN + .6, OPEN + 1.6)) - (back ? .3 : 0)), n = 18, mid = [], step = Math.floor(t * 10); let ha = 0;
  for (let j = 0; j <= n; j++) { const f = j / n, q = lerp(tail, u, f), p = bez(w, q), p2 = bez(w, Math.min(1, q + .02)), a = Math.atan2(p2[1] - p[1], p2[0] - p[0]); const wob = Math.sin(t * 7 - f * 7 + i) * 10 * f * (1 - f * .5) * w.s + (noise(t * 2 + i * 9, f * 3) - .5) * 16 * f; const ww = w.s * (1.5 + 17 * f ** .95 * (1 - .32 * f ** 4) * (1 + .24 * Math.sin(f * 9 - t * 8 + i))) * (1 - back * .5); mid.push([p[0] - Math.sin(a) * wob, p[1] + Math.cos(a) * wob, a, ww]); ha = a; }
  // 身子边上往后飘的火舌：隔一个点往外、往回甩出一个尖
  const side = (m, sg, from) => mid.slice(from).flatMap(([x, y, a, W], j) => { const X = x + Math.sin(a) * W * m * sg, Y = y - Math.cos(a) * W * m * sg; if ((j + (sg > 0 ? 0 : 1)) % 4 || j < 4) return [[X, Y]]; const L = W * (1 + .9 * hash(i, j, step >> 1)) * m; return [[X - Math.cos(a) * L + Math.sin(a) * sg * L * .62, Y - Math.sin(a) * L - Math.cos(a) * sg * L * .62], [X, Y]]; });
  const shape = (m, from) => [...side(m, 1, from), ...side(m, -1, from).reverse()]; const o = shape(1, 0);
  g.globalAlpha = k * .45; g.save(); g.translate(6, 8); poly(g, o); g.fillStyle = '#000'; g.fill(); g.restore(); g.globalAlpha = k * .9; poly(g, o); g.fillStyle = '#8F1E17'; g.fill(); poly(g, shape(.66, 2)); g.fillStyle = '#E2521F'; g.fill(); poly(g, shape(.26, 5)); g.fillStyle = '#FFB061'; g.fill();
  const [hx, hy] = mid[n], s = w.s * 1.5 * (1 - back * .45), sc = .7 + .3 * Math.abs(Math.sin(t * 5.3 + i * 1.7)), fl = (a, b) => (hash(step, i, a) - .5) * b; g.save(); g.translate(hx, hy); g.scale(s, s);
  // 往前抓的两只手
  for (const sg of [-1, 1]) { const A = ha + sg * (.75 + .2 * Math.sin(t * 6 + i + sg)), L = 25 + 5 * Math.sin(t * 8 + sg), x = Math.cos(A) * L, y = Math.sin(A) * L, nx = -Math.sin(A), ny = Math.cos(A), cx = Math.cos(A), cy = Math.sin(A); g.fillStyle = '#8F1E17'; poly(g, [[-cx * 6 + nx * 5, -cy * 6 + ny * 5], [x + nx * 2.4, y + ny * 2.4], [x + cx * 8 + nx * 6, y + cy * 8 + ny * 6], [x + cx * 4 + nx * 1.6, y + cy * 4 + ny * 1.6], [x + cx * 11, y + cy * 11], [x + cx * 4 - nx * 1.6, y + cy * 4 - ny * 1.6], [x + cx * 8 - nx * 6, y + cy * 8 - ny * 6], [x - nx * 2.4, y - ny * 2.4], [-cx * 6 - nx * 5, -cy * 6 - ny * 5]]); g.fill(); }
  g.rotate(clamp(Math.cos(ha), -1, 1) * .42 + Math.sin(t * 3 + i) * .14); g.globalAlpha = k; const J = 7 * sc;
  poly(g, [[-13, -3], [-19 + fl(1, 4), -15], [-8, -12], [-9 + fl(2, 5), -26], [-1, -15], [6 + fl(4, 4), -28], [8, -13], [18 + fl(3, 5), -18], [13, -3], [10, 9], [6, 17 + J], [-5, 18 + J], [-10, 9]]); g.fillStyle = '#8F1E17'; g.fill();
  poly(g, [[-10.5, -4], [-7, -11], [3, -12.5], [10, -6], [10, 2], [7.5, 8], [5, 14 + J], [-4, 15 + J], [-7.5, 8], [-10, 3]]); g.fillStyle = '#FFC98A'; g.fill(); poly(g, [[3, -12.5], [10, -6], [10, 2], [7.5, 8], [5, 14 + J], [1, 14.5 + J], [5, 4]]); g.fillStyle = '#EE8238'; g.fill();
  g.fillStyle = '#2a0806'; poly(g, [[-9, -7], [-1.6, -2.4], [-2.6, 2], [-6, 3], [-8.4, 0]]); g.fill(); poly(g, [[9, -8], [1.6, -2.4], [2.6, 2], [6, 2.6], [8.6, -1]]); g.fill(); poly(g, [[-4, 6], [0, 4.4], [4.2, 6], [3.6, 7 + J], [2, 11 + J], [-2, 11.5 + J], [-3.8, 7 + J]]); g.fill(); g.fillStyle = '#FFE9C4'; g.fillRect(-5.2, -1.4, 1.7, 1.7); g.fillRect(4, -2, 1.7, 1.7); g.restore(); g.globalAlpha = 1;
}
function bag(g, img, c, t, k, onset) {
  const { x, y, w, h } = BAG, op = c < OPEN ? 0 : c < SNAP ? ease.back(seg(c, OPEN, OPEN + .26)) * (1 - ease.in(seg(c, SNAP - .1, SNAP))) : 0; const pre = seg(c, 0, OPEN) * (c < OPEN ? 1 : 0), run = c > OPEN && c < SNAP ? 1 : 0, hit = c >= SNAP ? Math.exp(-(c - SNAP) * 7) : 0;
  const aft = [4.7, 4.95, 5.6].reduce((v, h) => v + (c > h && c < h + .3 ? Math.sin((c - h) / .3 * Math.PI) * Math.exp(-(c - h) * 4) : 0), 0); // 里头还有东西在踹
  const jx = aft * 3 * Math.sin(t * 70) + pre * Math.sin(t * 62) * 2.6 + run * Math.sin(t * 41) * .9, rot = pre * Math.sin(t * 47) * .05 + run * Math.sin(t * 23) * .018, sy = 1 - hit * .16 * Math.cos((c - SNAP) * 26) + (c < OPEN ? -.09 * pre : 0) + run * .03 * Math.sin(t * 17) + aft * .1;
  g.save(); g.translate(x + w / 2 + jx, y + h); g.rotate(rot); g.scale(2 - sy, sy); g.translate(-w / 2, -h);
  const cy = h * CUTY, cs = img.height * CUTY, up = op * 21;
  if (op > .01) { // 包口：黑洞洞的里衬、火光和两排牙
    const a = [w * .2, cy + 3], b = [w * .83, cy + 3], pk = [[w * .24, cy - up * .55], [w * .45, cy - up * 1.02], [w * .66, cy - up * 1.22], [w * .8, cy - up * 1.3]]; poly(g, [a, ...pk, b]); g.fillStyle = '#120504'; g.fill(); poly(g, [[w * .3, cy + 2], [w * .42, cy - up * .5], [w * .5, cy - up * .3], [w * .58, cy - up * .82], [w * .67, cy - up * .4], [w * .74, cy - up * .7], [w * .79, cy + 2]]); g.fillStyle = '#D9481F'; g.fill(); }
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowOffsetX = 5 * onset; g.shadowOffsetY = 7 * onset; g.drawImage(img, 0, cs, img.width, img.height - cs, 0, cy, w, h - cy); g.restore();
  if (op > .01) { g.fillStyle = '#C9B08A'; for (let i = 0; i < 9; i++) { const X = w * (.23 + i * .069); poly(g, [[X - 3, cy + 1], [X, cy - 6 * Math.min(1, op)], [X + 3, cy + 1]]); g.fill(); } }
  g.save(); g.translate(w * .2, cy); g.rotate(-op * .3); g.translate(-w * .2, -cy - op * 7); g.drawImage(img, 0, 0, img.width, cs + 1, 0, 0, w, cy + .5); if (op > .01) { g.fillStyle = '#C9B08A'; for (let i = 0; i < 8; i++) { const X = w * (.26 + i * .069); poly(g, [[X - 3, cy - 1], [X, cy + 6 * Math.min(1, op)], [X + 3, cy - 1]]); g.fill(); } } g.restore();
  // 包上的眼睛盯着跑出来的东西
  const ex = w * .553, ey = h * .534, wd = c < OPEN ? lerp(1, 2.1, pre) : c < SNAP ? .42 : lerp(1, .5, hit), lx = c < SNAP && c > OPEN ? Math.sin(t * 5) * 2.6 : 0; const lid = c > SNAP + .5 && c < SNAP + .72 ? Math.sin(seg(c, SNAP + .5, SNAP + .72) * Math.PI) : 0;
  g.save(); g.beginPath(); g.ellipse(ex, ey, 7.2, 4.6 * (1 - lid) + .01, -.1, 0, TAU); g.clip(); g.fillStyle = '#F39A1C'; g.fillRect(ex - 9, ey - 7, 18, 14); g.fillStyle = '#FFD34D'; g.beginPath(); g.ellipse(ex + lx, ey, 4.6, 4.4, 0, 0, TAU); g.fill(); g.fillStyle = '#160505'; g.beginPath(); g.ellipse(ex + lx, ey, 1.15 * wd, 4, 0, 0, TAU); g.fill(); g.restore(); if (lid) { g.fillStyle = '#5a463b'; g.beginPath(); g.ellipse(ex, ey - 4.6 * (1 - lid), 7.4, 4.8 * lid, -.1, 0, TAU); g.fill(); }
  if (run || pre) glow(g, ex, ey, 20, '#ff7a1c', .5 * k); g.restore();
  if (c >= SNAP && c < SNAP + .3) { const q = seg(c, SNAP, SNAP + .3), m = MOUTH; g.globalAlpha = k; g.fillStyle = CREAM; for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI, r0 = 40 + 30 * ease.out(q), L = (i % 2 ? 20 : 38) * (1 - q), cx = Math.cos(a), sy2 = Math.sin(a) * .72; poly(g, [[m[0] + cx * r0 - sy2 * 4, m[1] - 6 + sy2 * r0 + cx * 4], [m[0] + cx * (r0 + L), m[1] - 6 + sy2 * (r0 + L)], [m[0] + cx * r0 + sy2 * 4, m[1] - 6 + sy2 * r0 - cx * 4]]); g.fill(); } g.globalAlpha = 1; }
}
const P = (pts, f, x = '') => `<path d="M${pts.map(p => p.join(' ')).join('L')}Z" fill="${f}" ${x}/>`;
const still = () => { let d = ''; for (let x = -26; x < 228; x += 1.5) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + (tapeY(x) + rest(x)).toFixed(1); return d; };
export default {
  id: 'nurse', tilt: 1.2, rough: 1, cut: [[5, 7], [196, 4], [195, 254], [4, 256]], port: { y: -50 }, logo: { x: 88, y: 208 }, strip: { x: 80, y: 251, size: 16, rot: -1 },
  back: ({ svgEl, roughPts, pathStr }) => { const bd = pathStr(roughPts([[-13, -13], [211, -19], [214, 270], [-10, 275]], 'nb', 1, 22)); return svgEl(`<path d="${bd}" transform="translate(7 10)" fill="#000" opacity=".5"/><path d="${bd}" fill="#7A4E2C"/>` + P([[-13, -13], [40, -15], [-4, 275], [-10, 275]], '#8F6038') + P([[205, -18], [211, -19], [214, 270], [207, 270]], '#4F2F19') + P([[-10, 268], [214, 262], [214, 270], [-10, 275]], '#4F2F19')
    + P([[-6, 0], [204, -9], [207, 262], [0, 267]], '#BFB49A') + P([[-3, -4], [201, -6], [203, 258], [-2, 262]], '#EFE4CB')
    // 突出式的病房招牌，铁架钉在板子边上
    + `<path d="M-8 40H-40M-8 40L-26 56" stroke="${INK}" stroke-width="4" fill="none"/>`, { x: -70, y: -60, w: 320, h: 360 }) + `<span class="nsign"><i class="a"><b>附</b><b>身</b><b>科</b></i><i class="b"><b>探</b><b>视</b><b>结</b><b>束</b></i></span>`; },
  front: ({ A, svgEl, pathStr }) => svgEl(`<path d="${pathStr(TAPE)}" transform="translate(3 5)" fill="#000" opacity=".5"/><path d="${pathStr(TAPE)}" fill="#F4E6D2"/><clipPath id="ntp"><path d="${pathStr(TAPE)}"/></clipPath><g clip-path="url(#ntp)" stroke="#D98A78" stroke-width=".6" opacity=".75">${Array.from({ length: 38 }, (_, i) => `<path d="M${-34 + i * 7} 140l3 50" ${i % 4 ? '' : 'stroke-width="1.3"'}/>`).join('')}${[-14, -7, 0, 7].map(d => `<path d="M-34 ${170 + d}L236 ${158.6 + d}"/>`).join('')}</g><path class="ncur" d="${still()}" fill="none" stroke="#B3211B" stroke-width="2" stroke-linejoin="round"/>`
    // 弹簧夹
    + `<g transform="translate(150 -6) rotate(-1.5)">` + P([[-37, -4], [39, -4], [42, 19], [-39, 19]], '#000', 'opacity=".45" transform="translate(3 4)"') + P([[-23, -19], [23, -19], [27, -3], [-27, -3]], '#8E9291') + P([[-23, -19], [23, -19], [21, -14], [-22, -14]], '#D3D4CB') + P([[-37, -5], [38, -5], [41, 17], [-39, 17]], '#B4B7B2') + P([[-37, -5], [38, -5], [38.6, 0], [-37.6, 0]], '#E9E6D8') + P([[6, 0], [38.6, 0], [41, 17], [-2, 17]], '#8E9291') + P([[-39, 13], [40.6, 13], [41, 17], [-39, 17]], '#5D605F') + `<circle cx="0" cy="-10" r="4.4" fill="${INK}"/><circle cx="-29" cy="7" r="2.6" fill="#5D605F"/><circle cx="31" cy="7" r="2.6" fill="#4a4d4c"/><path d="M-3.6 1.5h7.2v4h4v5h-4v4h-7.2v-4h-4v-5h4z" fill="#9E3420"/></g>`, { x: -40, y: -60, w: 290, h: 360 }) + `<img class="nbag" src="${A}${F}bag.webp" alt="" style="left:${BAG.x}px;top:${BAG.y}px;width:${BAG.w}px">`,
  css: `.p-nurse .nbag{filter:drop-shadow(5px 7px 0 rgb(0 0 0/.55))}.p-nurse.live .nbag,.p-nurse.live .ncur{visibility:hidden}
.p-nurse .nsign{position:absolute;left:-46px;top:48px;width:36px!important;height:104px!important;transform-origin:50% 0;transition:transform .16s;display:block}.p-nurse .nsign i{position:absolute;inset:0;font-style:normal;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:#EDE6D2;color:#1c3f36;border:3px solid #1F5A4B;box-shadow:4px 6px 0 rgb(0 0 0/.5);transition:transform .2s}.p-nurse .nsign b{font:900 24px/1.12 "Zh Black",sans-serif}.p-nurse .nsign .b{background:#A02D1C;color:#F6E6C8;border-color:#5d150c;transform:scaleX(0)}.p-nurse .nsign .b b{font-size:20px}
.p-nurse.live .nsign .a{transform:scaleX(0);transition:transform .09s ease-in}.p-nurse.live .nsign .b{transform:none;transition:transform .14s .09s cubic-bezier(.2,.9,.3,1.6)}
@media (prefers-reduced-motion:reduce){.p-nurse .nsign i{transition:none!important}}`,
  world(g, s) { const c = s.reduced ? 1.7 : s.t % T, t = s.reduced ? 1.7 : s.t; WR.forEach((w, i) => { if (!w.front) wraith(g, w, i, c, t, s.k); }); },
  fx(g, s, api) {
    const c = s.reduced ? 1.7 : s.t % T, t = s.reduced ? 1.7 : s.t, img = api.image(F + 'bag.webp'); if (!img.width) return;
    // 体温线：越乱越高，合上包后拉成一条直线，过一会儿才恢复
    const wild = c < OPEN ? seg(c, 0, OPEN) * .35 : c < SNAP ? 1 : 0, flat = c >= SNAP && c < SNAP + 1.5 ? 1 : 0, amp = c >= SNAP + 1.5 ? seg(c, SNAP + 1.5, SNAP + 2.1) : 1 - flat; g.save(); poly(g, TAPE); g.clip(); g.globalAlpha = s.on ? 1 : s.k; g.beginPath(); for (let x = -28; x < 229; x += 1.6) { const y = tapeY(x) + (wild ? lerp(rest(x + t * 60), (noise(x * .13 + t * 9, 3) - .5) * 30 + (hash(Math.floor(x / 5), Math.floor(t * 14)) - .5) * 13, wild) : rest(x + t * 60) * amp) - (wild ? 5 * wild : 0); x < -27 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokeStyle = '#B3211B'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(); g.restore();
    g.globalAlpha = 1; if (s.on) bag(g, img, c, t, s.k, 1); else { g.globalAlpha = s.k; bag(g, img, 5, t, s.k, 0); g.globalAlpha = 1; }
    WR.forEach((w, i) => { if (w.front) wraith(g, w, i, c, t, s.k); });
  },
};
