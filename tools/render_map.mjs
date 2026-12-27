// 把底图烤成图片：一张总图 base.webp（2800×1600）加高清切片 tiles/x_y.webp（1.5 倍，每块 800 世界单位）
// 用法：node tools/render_map.mjs [--base 只出总图]
import puppeteer from 'puppeteer-core'; import * as esbuild from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve(import.meta.dirname, '..'), O = R + '/site/assets/map', only = process.argv.includes('--base'); const L = JSON.parse(fs.readFileSync(R + '/src/data/layout.json')); const T = 800, S = 1.5;
const idx = d => { const l = fs.readdirSync(`${R}/src/${d}`).filter(f => f.endsWith('.js') && f !== 'index.js').map(f => f.slice(0, -3)).sort(); fs.writeFileSync(`${R}/src/${d}/index.js`, l.map((m, i) => `import m${i} from './${m}.js';`).join('\n') + `\nexport default { ${l.map((m, i) => `'${m}': m${i}`).join(', ')} };\n`); }; idx('turf'); idx('orgs');
await esbuild.build({ entryPoints: [R + '/src/bgrender.js'], bundle: true, format: 'iife', outfile: R + '/site/bgrender.js', charset: 'utf8', logLevel: 'warning' });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files', '--ignore-gpu-blocklist', '--use-angle=metal', '--hide-scrollbars'], protocolTimeout: 180000 });
try {
  const p = await b.newPage(); const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', e => errs.push('错误 ' + e.message));
  const grab = async (q, w, h, f) => { await p.goto(`file://${encodeURI(R)}/site/bg-render.html?${q}`, { waitUntil: 'load', timeout: 60000 }); await p.waitForFunction('window.DONE', { timeout: 120000 }); return p.evaluate(f, w, h); };
  const save = (n, d) => fs.writeFileSync(`${O}/${n}`, Buffer.from(d.split(',')[1], 'base64'));
  save('base.webp', await grab('s=0.5', 0, 0, () => document.querySelector('canvas').toDataURL('image/webp', .86)));
  if (!only) { fs.mkdirSync(O + '/tiles', { recursive: true }); const nx = Math.ceil(L.W / T), ny = Math.ceil(L.H / T); const d = await grab(`s=${S}`, nx, ny, (nx, ny) => { const c = document.querySelector('canvas'), k = 1200, o = {}, t = document.createElement('canvas'); t.width = t.height = k; const g = t.getContext('2d'); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { g.fillStyle = '#0c0b0a'; g.fillRect(0, 0, k, k); g.drawImage(c, -x * k, -y * k); o[x + '_' + y] = t.toDataURL('image/webp', .84); } return o; }); for (const k in d) save(`tiles/${k}.webp`, d[k]); }
  const e = [...new Set(errs)].filter(x => !/ERR_FILE/.test(x)); console.log(e.length ? e.join('\n') : 'ok'); const kb = f => Math.round(fs.statSync(f).size / 1024); console.log('base', kb(O + '/base.webp'), 'KB', only ? '' : '切片 ' + fs.readdirSync(O + '/tiles').length + ' 张 ' + fs.readdirSync(O + '/tiles').reduce((s, f) => s + kb(O + '/tiles/' + f), 0) + ' KB');
} finally { await b.close(); }
