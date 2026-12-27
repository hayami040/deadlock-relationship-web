// 无界面截图：node tools/shot.mjs <页面> <输出.png> [--w 1600 --h 1000 --dpr 1 --wait 800 --eval "js" --shots "0,400,900"]
import puppeteer from 'puppeteer-core'; import path from 'node:path'; import fs from 'node:fs';
const a = process.argv.slice(2), get = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const [page0, out] = a; const W = +get('w', 1600), H = +get('h', 1000), dpr = +get('dpr', 1), wait = +get('wait', 900), ev = get('eval', ''), shots = (get('shots', '') || '').split(',').filter(Boolean).map(Number), clip = get('clip', '');
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
try {
  const p = await b.newPage(); await p.setViewport({ width: W, height: H, deviceScaleFactor: dpr }); const errs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('requestfailed', r => errs.push('载入失败: ' + r.url()));
  if (get('reduce')) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(page0.startsWith('http') || page0.startsWith('file:') ? page0 : 'file://' + path.resolve(page0), { waitUntil: 'load', timeout: 40000 });
  await new Promise(r => setTimeout(r, wait)); if (ev) { const r = await p.evaluate(ev); if (r !== undefined) console.log(typeof r === 'string' ? r : JSON.stringify(r)); }
  const opt = clip ? { clip: (([x, y, width, height]) => ({ x, y, width, height }))(clip.split(',').map(Number)) } : {};
  if (shots.length) { let t0 = 0; for (const t of shots) { await new Promise(r => setTimeout(r, t - t0)); t0 = t; await p.screenshot({ path: out.replace(/(\.\w+)$/, `-${t}$1`), ...opt }); } } else await p.screenshot({ path: out, ...opt });
  if (errs.length) console.log('页面报错:\n' + [...new Set(errs)].slice(0, 20).join('\n')); else console.log('ok');
} finally { await b.close(); }
