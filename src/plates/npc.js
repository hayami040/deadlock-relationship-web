// 幕后人物的名牌：230×92 的小物件，每个人一种材质和外形。没有官方头像的只用字和物件，有官方立绘的露半身。
import { rng } from '../core/geom.js'; import { roughPts, pathStr, INK, CREAM } from './kit/draw.js'; import { image, svgEl } from './plate.js';
export const NW = 230, NH = 92; const A = window.__ASSETS || 'assets/'; const styles = new Set();
export function makeNpc(id, name, mod = {}) {
  const key = id.replace('npc:', ''), r = rng(id), j = a => (r() - .5) * 2 * a; const cut = mod.cut || [[3 + j(3), 6 + j(4)], [227 + j(3), 3 + j(4)], [226 + j(3), 88 + j(3)], [4 + j(3), 90 + j(3)]];
  const out = roughPts(cut, id, mod.rough ?? 1.2, 20); const el = document.createElement('div'); el.setAttribute('role', 'option'); el.className = 'nplate n-' + key; el.dataset.id = id; el.setAttribute('aria-label', name.zh + ' ' + (name.en || '')); el.style.setProperty('--tilt', (mod.tilt ?? j(2.2)).toFixed(2) + 'deg');
  const part = k => { const v = mod[k]; return !v ? '' : typeof v === 'function' ? v({ id, svgEl, roughPts, pathStr, INK, CREAM, A }) : v; }; const n = { x: 115, y: 40, size: 42, color: INK, align: 'center', text: name.zh, ...(mod.name || {}) }, e = { x: 115, y: 74, size: 14, color: 'inherit', text: name.en || '', ...(mod.en || {}) };
  const w = [...n.text].reduce((s, c) => s + (/[ -~·]/.test(c) ? .52 : 1), 0) * n.size, max = n.max || 206, sq = Math.min(1, max / w);
  el.innerHTML = `<span class="pl-body"><span class="np-back">${part('back')}</span><svg class="np-shadow" width="230" height="92" viewBox="0 0 230 92" aria-hidden="true"><path d="${pathStr(out)}"/></svg>${mod.bare ? '' : `<span class="np-face" style="clip-path:path('${pathStr(out)}');background:${mod.bg || CREAM}">${part('inside')}</span>${mod.border === null ? '' : `<svg class="np-edge" width="230" height="92" viewBox="0 0 230 92" aria-hidden="true"><path d="${pathStr(out)}" style="stroke:${mod.border || '#15100f'};stroke-width:${mod.borderW ?? 2}"/></svg>`}`}
<span class="np-art">${part('art')}</span><span class="np-name" style="left:${n.x}px;top:${n.y}px;font-size:${n.size}px;color:${n.color};--sx:${sq.toFixed(3)};${n.font ? `font-family:${n.font};` : ''}${n.css || ''}" data-al="${n.align}">${n.text}</span>${e.text ? `<span class="np-en" style="left:${e.x}px;top:${e.y}px;font-size:${e.size}px;color:${e.color};${e.css || ''}">${e.text}</span>` : ''}<span class="np-front">${part('front')}</span></span>`;
  if (mod.css && !styles.has(id)) { styles.add(id); const s = document.createElement('style'); s.textContent = mod.css; document.head.append(s); }
  return { id, el, mod, body: el.firstElementChild, name, npc: true };
}
