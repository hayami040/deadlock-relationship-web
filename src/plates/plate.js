import { rng } from '../core/geom.js'; import { roughPts, pathStr, INK, CREAM } from './kit/draw.js'; import LOGO from '../data/logos.json';
export const CW = 200, CH = 260, FX = { x: -170, y: -170, w: 540, h: 600 };
const A = window.__ASSETS || 'assets/'; const imgs = new Map();
export function image(src) { if (!imgs.has(src)) { const i = new Image(); i.src = src.startsWith('data:') ? src : A + src; imgs.set(src, i); } return imgs.get(src); }
export const STRIP = { artist: '#5B3FA8', astro: '#C2602E', atlas: '#2F7F97', baba: '#1F7F63', bebop: '#B4512F', bookworm: '#2E8B62', chessmaster: '#2D6B5C', chrono: '#C93A74', deadpack: '#D9962B', doorman: '#A23A2A', drifter: '#B5241D', dynamo: '#3E6FA3', familiar: '#3F62C4', fencer: '#C23A2C', forge: '#2F5FA0', frank: '#4D8A72', ghost: '#1E8A5E', gigawatt: '#D89A1E', haze: '#D9932C', hornet: '#5E7FD0', inferno: '#E0482A', kelvin: '#4F97AD', krill: '#8A6438', lash: '#4F7FA8', magician: '#5C5AA8', mirage: '#6E3F9A', nano: '#7A35B8', necro: '#A5B51E', nurse: '#B5502E', orion: '#3E9A78', priest: '#7A2F86', punkgoat: '#C9A227', ratking: '#7E2F35', shiv: '#B8322F', synth: '#A7A72C', tengu: '#6E7F3E', unicorn: '#8371D8', vampirebat: '#B01E3C', viper: '#5F9E2E', viscous: '#2F9E4B', warden: '#4A5F8C', werewolf: '#D8522B', wraith: '#8A4FB0', yamato: '#C8383A' };
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return .3 * r + .59 * g + .11 * b; };
export const svgEl = (inner, { x = 0, y = 0, w = CW, h = CH, cls = '' } = {}) => `<svg class="${cls}" style="left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${inner}</svg>`;
const styles = new Set();
export function makePlate(id, name, mod = {}) {
  const r = rng(id), j = a => (r() - .5) * 2 * a; const strip = mod.strip || {}; const c = strip.bg || STRIP[id];
  const cut = mod.cut || [[4 + j(5), 6 + j(6)], [196 + j(5), 3 + j(6)], [197 + j(4), 254 + j(5)], [3 + j(4), 257 + j(5)]];
  const out = roughPts(cut, id + 'o', mod.rough ?? 1.3, 22), m = mod.borderW ?? 5; const cx = 100, cy = 130; const inn = roughPts(cut.map(p => [p[0] + Math.sign(cx - p[0]) * m, p[1] + Math.sign(cy - p[1]) * m]), id + 'i', (mod.rough ?? 1.3) * .8, 26);
    const el = document.createElement('div'); el.setAttribute('role', 'option'); el.className = 'plate p-' + id; el.dataset.id = id; el.setAttribute('aria-label', name.zh + ' ' + name.en); el.style.setProperty('--c', c); el.style.setProperty('--tilt', (mod.tilt ?? j(2.6)).toFixed(2) + 'deg');
  const L = LOGO[id].zh, lg = { maxW: 184, maxH: 66, x: 100, y: 205, rot: 0, ...(mod.logo || {}) }; const lw = Math.min(lg.maxW, lg.maxH * L.ar), lh = lw / L.ar; const pt = { x: 0, y: -34, w: 200, ...(mod.port || {}) }; 
  const bx = mod.box || (cut.length === 4 ? cut : [[4, 6], [196, 4], [197, 254], [3, 256]]); const lift = pt.clip ? 0 : 90, up = [[bx[0][0], bx[0][1] - lift], [bx[1][0], bx[1][1] - lift], bx[1], bx[2], bx[3], bx[0]];
  const st = { x: 100, y: 251, rot: j(2.2), size: 18, ...strip };
  const part = k => { const v = mod[k]; return !v ? '' : typeof v === 'function' ? v({ id, svgEl, roughPts, pathStr, INK, CREAM, A }) : v; };
  el.innerHTML = `<span class="pl-body"><span class="pl-back">${part('back')}</span><svg class="pl-shadow" width="200" height="260" viewBox="0 0 200 260" aria-hidden="true"><path d="${pathStr(out)}"/></svg>
<span class="pl-card" style="clip-path:path('${pathStr(out)}')"><img class="pl-bg" src="${A}heroes/${id}/bg.webp" alt="" draggable="false" width="200" height="260"><span class="pl-inside">${part('inside')}</span></span>
<span class="pl-port" style="${up ? `clip-path:polygon(${up.map(p => p[0].toFixed(1) + 'px ' + (p[1] + 90).toFixed(1) + 'px').join(',')})` : ''}">${['p', 'g', 'c'].map(k => `<img class="pt pt-${k}" src="${A}heroes/${id}/${k}.webp" alt="" draggable="false" style="left:${pt.x}px;top:${pt.y + 90}px;width:${pt.w}px" ${k === 'p' ? '' : 'loading="lazy"'}>`).join('')}</span>
<span class="pl-mid">${part('mid')}</span><svg class="pl-foot" width="200" height="260" viewBox="0 0 200 260" aria-hidden="true"><path d="${pathStr(roughPts([[bx[0][0] + 5, 190], [70, 176], [128, 186], [bx[1][0] - 5, 172], [bx[2][0] - 4, bx[2][1] - 4], [bx[3][0] + 4, bx[3][1] - 4]], id + 'f', 4, 13))}"/></svg>
<svg class="pl-frame" width="200" height="260" viewBox="0 0 200 260" aria-hidden="true"><path fill-rule="evenodd" d="${pathStr(out)}${pathStr(inn)}" ${mod.border ? `style="fill:${mod.border}"` : ''}/></svg>
<img class="pl-logo" src="${A}heroes/${id}/zh.svg" alt="" draggable="false" style="left:${lg.x - lw / 2}px;top:${lg.y - lh / 2}px;width:${lw}px;height:${lh}px;transform:rotate(${lg.rot}deg)">
<span class="pl-strip" style="left:${st.x}px;top:${st.y}px;font-size:${st.size}px;background:${c};color:${strip.fg || (lum(c) > 128 ? INK : CREAM)};--sr:${st.rot.toFixed(2)}deg">${name.en}</span><span class="pl-front">${part('front')}</span></span>`;
  if (mod.css && !styles.has(id)) { styles.add(id); const s = document.createElement('style'); s.textContent = mod.css; document.head.append(s); }
  return { id, el, mod, body: el.firstElementChild, name };
}
// 让一块名牌活起来：指到时开画，离开后收尾停掉
export class Actor {
  constructor(plate, api) { this.p = plate; this.api = api; this.on = false; this.t = 0; this.outT = 0; this.cv = null; this.st = {}; }
  enter() { if (this.on) return; this.on = true; if (this.outT <= 0) { this.t = 0; this.st = {}; } this.outT = 1; this.p.el.classList.add('live'); this.p.mod.enter?.(this.ctxApi()); }
  leave() { if (!this.on) return; this.on = false; this.p.el.classList.remove('live'); this.p.mod.leave?.(this.ctxApi()); }
  ctxApi() { return this._a ||= { id: this.p.id, el: this.p.el, body: this.p.body, st: () => this.st, image, reduced: this.api.reduced, world: this.api.world, $: s => this.p.el.querySelector(s) }; }
  get busy() { return this.on || this.outT > 0; }
  // scale：每个名牌单位占多少屏幕像素
  tick(dt, scale, dpr) {
    if (!this.busy) return; if (this.api.reduced && this.on && this.t >= 1) dt = 0; /* 减少动态：一秒后定格 */ this.t += dt; if (!this.on) this.outT = Math.max(0, this.outT - dt / .32); const s = { t: this.t, dt, on: this.on, k: this.on ? Math.min(1, this.t / .25) : this.outT, st: this.st, reduced: this.api.reduced };
    this.p.mod.tick?.(this.ctxApi(), s); if (!this.p.mod.fx) return;
    if (!this.cv) { this.cv = document.createElement('canvas'); this.cv.className = 'pl-fx'; this.cv.style.cssText = `left:${FX.x}px;top:${FX.y}px;width:${FX.w}px;height:${FX.h}px`; this.p.body.append(this.cv); this.g = this.cv.getContext('2d'); }
    const q = Math.min(2.6, Math.max(1, scale * dpr)), W = Math.round(FX.w * q), H = Math.round(FX.h * q); if (this.cv.width !== W) { this.cv.width = W; this.cv.height = H; } const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); if (this.outT <= 0 && !this.on) return; g.setTransform(q, 0, 0, q, -FX.x * q, -FX.y * q); g.globalAlpha = 1; g.save(); this.p.mod.fx(g, s, this.ctxApi()); g.restore();
  }
}
