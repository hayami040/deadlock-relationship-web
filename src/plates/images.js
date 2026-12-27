// 名牌的图。打开时先用缩略图：全部装在 data/thumbs.js 一个文件里，不用等几百张原图。指到、走近时换成原图；画面出来以后趁空闲把原图备好。
// 没有 thumbs.js 时（看名牌的工具页）照旧直接读原图。改了名牌上的图，要重跑 node tools/make_thumbs.mjs
const A = window.__ASSETS || 'assets/', T = window.THUMBS, imgs = new Map(), ready = new Set(), queue = [];
export function image(src) { if (!imgs.has(src)) { const i = new Image(); i.src = src.startsWith('data:') ? src : A + src; imgs.set(src, i); } return imgs.get(src); }
export const LIMIT = T ? T.r * 1.05 : Infinity; // 每个名牌单位占的屏幕像素超过这个数，缩略图就不够清楚
// 把一段名牌里的 <img> 改成缩略图；平时看不见的（两种表情、没显示的道具）先空着，只记下原图在哪
export const thin = html => !T ? html : html.replace(/<img\b[^>]*>/g, m => { const u = / src="([^"]+)"/.exec(m)?.[1]; if (!u?.startsWith(A)) return m; const t = T[u.slice(A.length)]; if (t === undefined) return m; return m.replace(` src="${u}"`, `${t ? ` srcset="${t[0]} ${t[1]}x"` : ''} data-f="${u}"`).replace(' loading="lazy"', ''); });
const need = u => { const k = u.slice(A.length); return ready.has(u) ? null : image(k).decode().then(() => { ready.add(u); return true; }, () => { imgs.delete(k); return false; }); };
// 把一块名牌换成原图，都换好了再做 then（已经是原图就当场做）；q 可以只挑其中几张。读不到的留着缩略图，then 不做，下次再试
export function sharpen(el, then, q = 'img') { q += '[data-f]'; const wait = []; for (const i of el.querySelectorAll(q)) { const u = i.dataset.f, put = () => { if (i.dataset.f) { i.src = u; i.removeAttribute('srcset'); i.removeAttribute('data-f'); } }, w = need(u); if (w) wait.push(w.then(ok => ok && put())); else put(); } const go = () => { if (!el.querySelector(q)) then?.(); }; if (wait.length) Promise.all(wait).then(go); else go(); }
// 后台预读：一次四张，不和正在用的抢
export const later = (...k) => { queue.push(...k); };
export function prefetch(root) { if (navigator.connection?.saveData) return; const pick = q => [...root.querySelectorAll(q)].map(i => i.dataset.f.slice(A.length)); const l = [...new Set([...pick('.pt-g[data-f]'), ...pick('.pt-c[data-f]'), ...pick('img[data-f]'), ...queue])]; const next = () => { const k = l.shift(); if (!k) return; const i = image(k); if (i.complete) return next(); i.addEventListener('load', next, { once: true }); i.addEventListener('error', () => { imgs.delete(k); next(); }, { once: true }); }; for (let i = 0; i < 4; i++) next(); }
