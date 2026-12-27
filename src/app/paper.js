// 《纽约神谕报》：世界观、仪式规则、年表、词条
import { load, zh, L } from './data.js'; const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); import { ICON } from './icons.js'; import { stop } from './voice.js';
export async function paper(ui) {
  if (document.querySelector('.press')) return; const W = await load('world'); if (document.querySelector('.press')) return; stop(); const back = document.activeElement; const d = document.createElement('div'); d.className = 'ui press'; d.lang = 'zh-CN'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', '纽约神谕报'); const P = t => esc(t).split(/\n+/).map(s => `<p>${s}</p>`).join(''); const im = x => x.certainty === 'implied' ? '<b class="im">推断</b>' : '';
  const pat = W.patrons.map((p, i) => `<article class="pat"><img src="assets/map/${i ? 'mother' : 'king'}.webp" alt="" draggable="false"><h3>${esc(p.zh)}</h3><p>${esc(p.look_zh)}</p><p>${esc(p.wants_zh)}</p></article>`).join('');
  d.innerHTML = `<div class="sheet"><button type="button" class="x" aria-label="合上报纸">${ICON.close}</button><header class="mast"><img src="assets/map/oracle.webp" alt="The New York Oracle"><h2>纽约神谕报</h2></header>
<div class="lead"><div><h3>第二次异度涡旋来了，两位古神都想进城</h3><img class="pic" src="assets/map/news.webp" alt="" draggable="false">${P(W.intro_zh)}</div><aside><h3>头条</h3><ul>${W.headlines.map(h => `<li>${esc(h.zh)}</li>`).join('')}</ul></aside></div>
<section class="pats">${pat}</section>
<section><h3>仪式怎么算赢</h3><ul class="cols">${W.ritual.map(r => `<li>${esc(r.zh)}${im(r)}</li>`).join('')}</ul></section>
<section><h3>大事年表</h3><ol class="time">${W.timeline.map(t => `<li><b>${esc(t.when)}</b><span>${esc(t.zh)}${im(t)}</span></li>`).join('')}</ol></section>
<section><h3>词条</h3><dl class="cols">${W.concepts.map(c => `<div><dt>${esc(c.zh)}<small lang="en">${esc(c.en)}</small></dt><dd>${esc(c.desc_zh)}</dd></div>`).join('')}</dl></section>
<section><h3>官方没说清的</h3><ul class="cols">${W.open_questions.map(o => `<li>${esc(typeof o === 'string' ? o.replace(/（V:[^）]*）/g, '') : o.zh)}</li>`).join('')}</ul></section>
<footer><p>资料只用官方的：游戏里的英文语音字幕、中英文背景故事、四本视觉小说、官方更新页，以及deadlock.wiki对这些内容的收录。玩家自制的内容没有用。语音没有官方中文，译文是自己翻的，旁边都附了英文原句；点播放键能听原声，声音从deadlock.wiki在线读取，要联网。</p><p>角色、画面和英文字体归Valve所有。这是玩家自己做的同人作品，不是官方网站，不作商用。</p></footer></div>`;
  const close = () => { d.remove(); removeEventListener('keydown', key, true); if (location.hash === '#news') history.back(); back?.focus?.({ preventScroll: true }); }; const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Tab') { e.preventDefault(); d.querySelector('.x').focus(); } }; d.querySelector('.x').onclick = close; d.addEventListener('pointerdown', e => { if (e.target === d) close(); }); addEventListener('keydown', key, true); document.body.append(d); d.querySelector('.x').focus({ preventScroll: true });
}
