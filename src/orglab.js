// 势力徽记和绳子的样板页：?id=osic
import O from './orgs/index.js'; const [id, o] = Object.entries(O)[0]; const q = new URLSearchParams(location.search), k = +(q.get('k') || 1), t = +(q.get('t') || .8);
const svg = s => `<svg width="${s}" height="${s}" viewBox="0 0 120 120">${o.emblem}</svg>`;
document.body.innerHTML = `<div class="r">${[360, 184, 92, 46, 26].map(s => `<span>${svg(s)}</span>`).join('')}</div><div class="r b">${[184, 92, 46, 26].map(s => `<span>${svg(s)}</span>`).join('')}</div><canvas width="1500" height="560"></canvas>`;
const c = document.querySelector('canvas'), g = c.getContext('2d'); g.fillStyle = '#1b1715'; g.fillRect(0, 0, 1500, 560); g.font = '700 20px Pulp, sans-serif';
['leader', 'member', 'employee', 'former', 'target', 'client'].forEach((st, i) => { const p = [], y0 = 60 + i * 88; for (let j = 0; j <= 104; j++) { const u = j / 104; p.push([90 + u * 1240, y0 + Math.sin(u * 6.28) * 22 + Math.sin(u * 3.1) * 14]); } g.save(); o.cord?.(g, p, { t, k, status: st, n: p.length }); g.restore(); g.fillStyle = '#e9dcc5'; g.fillText(st, 1360, y0 + 6); }); window.DONE = true;
