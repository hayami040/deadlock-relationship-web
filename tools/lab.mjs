// 单独看几块名牌的试验台，按批号分开，互不影响：
//   node tools/lab.mjs <批号> bebop lash npc:shelly          → 打包出 site/_lab_<批号>.html
//   再用 tools/shot.mjs 截图："file://$PWD/site/_lab_<批号>.html?ids=bebop&state=on&k=2"
import * as esbuild from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), [b, ...ids] = process.argv.slice(2); if (!b || !ids.length) { console.error('用法：node tools/lab.mjs <批号> <id> [id...]'); process.exit(1); }
const f = id => id.startsWith('npc:') ? `npcs/${id.slice(4)}` : `heroes/${id}`; const have = ids.filter(id => fs.existsSync(path.join(root, 'src/plates', f(id) + '.js'))); const miss = ids.filter(i => !have.includes(i)); if (miss.length) console.log('还没写，用底座代替：', miss.join(' '));
const src = have.map((id, i) => `import m${i} from './plates/${f(id)}.js';`).join('\n') + `\nimport { start } from './platelab-core.js';\nstart({ ${ids.map(id => `'${id}': ${have.includes(id) ? 'm' + have.indexOf(id) : 'undefined'}`).join(', ')} });`;
await esbuild.build({ stdin: { contents: src, resolveDir: path.join(root, 'src'), sourcefile: `lab-${b}.js` }, bundle: true, format: 'iife', outfile: path.join(root, `site/_lab_${b}.js`), loader: { '.svg': 'text' }, external: ['*.woff2'], charset: 'utf8', logLevel: 'warning' });
fs.writeFileSync(path.join(root, `site/_lab_${b}.html`), fs.readFileSync(path.join(root, 'site/plate-lab.html'), 'utf8').replaceAll('platelab.', `_lab_${b}.`)); console.log('ok', `site/_lab_${b}.html`);
