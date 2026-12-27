// 打包：src/main.js → site/app.js（单文件，双击 index.html 就能开），样式合并到 site/app.css
import * as esbuild from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'); const watch = process.argv.includes('--watch');
// 名牌模块自动登记
const list = d => fs.readdirSync(path.join(root, 'src/plates', d)).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort(); const hs = list('heroes'), ns = list('npcs');
fs.writeFileSync(path.join(root, 'src/plates/index.js'), hs.map((m, i) => `import h${i} from './heroes/${m}.js';`).join('\n') + '\n' + ns.map((m, i) => `import n${i} from './npcs/${m}.js';`).join('\n') + `\nexport default { ${hs.map((m, i) => `${m}: h${i}`).concat(ns.map((m, i) => `'npc:${m}': n${i}`)).join(', ')} };\n`);
const idx = d => { const l = fs.readdirSync(`${root}/src/${d}`).filter(f => f.endsWith('.js') && f !== 'index.js').map(f => f.slice(0, -3)).sort(); fs.writeFileSync(`${root}/src/${d}/index.js`, l.map((m, i) => `import m${i} from './${m}.js';`).join('\n') + `\nexport default { ${l.map((m, i) => `'${m}': m${i}`).join(', ')} };\n`); }; idx('turf'); idx('orgs');
const opt = { entryPoints: { app: path.join(root, 'src/main.js'), platelab: path.join(root, 'src/platelab.js'), bgrender: path.join(root, 'src/bgrender.js') }, bundle: true, format: 'iife', target: ['chrome120', 'safari17', 'firefox120'], outdir: path.join(root, 'site'), minify: !watch, sourcemap: watch ? 'inline' : false, loader: { '.svg': 'text', '.glsl': 'text' }, external: ['assets/*', './assets/*', '*.woff2'], logLevel: 'info', legalComments: 'none', charset: 'utf8' };
if (watch) { const c = await esbuild.context(opt); await c.watch(); console.log('watching'); } else await esbuild.build(opt);
