// 官方原声：从 deadlock.wiki 在线播放，一次只放一段
const HOST = 'https://cdn.deadlock.wiki'; let A, queue = [], cur = null, off = null, link, gap; const url = f => `${HOST}/${f}.mp3`;
// 打开故事、档案时先连上录音网站，点播放时少等；只连接，不下载。连着的时候再调用等于没做，断了会重连
export function warm() { link?.remove(); link = document.createElement('link'); link.rel = 'preconnect'; link.href = HOST; document.head.append(link); }
export function stop() { clearTimeout(gap); queue = []; if (A) { A.pause(); A.removeAttribute('src'); } cur?.(false); cur = null; off?.(); off = null; }
// list: [[文件名, 高亮回调]]；done 在放完或被打断时调用
export function play(list, done, fail) { stop(); if (!A) { A = new Audio(); A.preload = 'none'; } off = done; queue = list.slice(); const next = () => { cur?.(false); cur = null; const q = queue.shift(); if (!q) { const d = off; off = null; d?.(); return; } cur = q[1]; cur?.(true); A.src = url(q[0]); A.play().catch(e => { if (e.name === 'AbortError') return; fail?.(); stop(); }); }; A.onended = () => { gap = setTimeout(next, 220); }; A.onerror = () => { if (!A.getAttribute('src')) return; fail?.(); stop(); }; next(); }
