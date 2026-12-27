// 名牌试验台（全部名牌）：plate-lab.html?ids=ratking,bebop&state=on|idle|hurt&k=1.6&w=6
import MODS from './plates/index.js'; import NAMES from './data/names.json'; import { start } from './platelab-core.js';
const all = {}; for (const id of Object.keys(NAMES)) all[id] = MODS[id]; start({ ...all, ...MODS });
