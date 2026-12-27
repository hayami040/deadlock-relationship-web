// 地图落位：手工给每个人一个街区里的位置，再自动推开重叠、给每条线挑一个少穿名牌的弯法。
// 用法：node tools/layout.mjs  → src/data/layout.json
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { route } from '../src/core/geom.js';
const R = path.resolve(import.meta.dirname, '..'); const read = p => JSON.parse(fs.readFileSync(path.join(R, p), 'utf8'));
export const W = 5600, H = 3200, CARD = { w: 200, h: 260 }, HOLE = { x: 60, y: -70, r: 235, p: 2.5, ax: 1.1 }, NPCSIZE = { w: 230, h: 92 };
// 街区：kind=print 是官方说得出在城里哪儿的，kind=chalk 是官方提过、但没说在哪条街（按来往的圈子放）。m 里是 [id, x, y]
export const DIST = [
  { id: 'fairfax', zh: '菲尔法克斯老工厂', en: 'Old Fairfax Factories', kind: 'print', m: [['forge', -1705, -600], ['deadpack', -1468, -585], ['npc:maximilian', -1588, -410]] },
  { id: 'bearpit', zh: '熊坑和牌局', en: 'The Bear Pit', kind: 'chalk', m: [['lash', -1145, -615], ['wraith', -905, -600], ['npc:dealer', -1025, -425]] },
  { id: 'hells', zh: '地狱厨房', en: "Hell's Kitchen", kind: 'print', m: [['astro', -590, -615], ['npc:murphy', -590, -430]] },
  { id: 'abrams', zh: '亚伯兰侦探事务所', en: 'Private Investigator', kind: 'chalk', m: [['atlas', -285, -600], ['npc:tome', -285, -415]] },
  { id: 'baroness', zh: '巴隆妮斯酒店', en: 'The Baroness Hotel', kind: 'print', m: [['doorman', 85, -640], ['nano', 325, -620], ['mirage', 565, -635], ['npc:dion', 575, -450]] },
  { id: 'museum', zh: '悖论快闪博物馆', en: 'The Paradox Museum', kind: 'chalk', m: [['chrono', 890, -590]] },
  { id: 'columbia', zh: '哥伦比亚学院', en: 'Columbia College', kind: 'print', m: [['dynamo', 1205, -570], ['npc:marla', 1205, -385]] },
  { id: 'geist', zh: '盖斯特夫人的公寓', en: 'The Geist Penthouse', kind: 'chalk', m: [['ghost', 1530, -470], ['npc:oathkeeper', 1530, -285], ['npc:johann', 1775, -500], ['npc:johann_jr', 1775, -390]] },
  { id: 'moon', zh: '第七月', en: 'Seventh Moon', kind: 'chalk', m: [['yamato', -1800, -20], ['npc:yamato_bro', -1800, 165]] },
  { id: 'soho', zh: '苏荷', en: 'SoHo', kind: 'print', m: [['bookworm', -1465, -40], ['npc:paige_parents', -1465, 145], ['npc:bryce', -1230, 60]] },
  { id: 'jezebels', zh: '耶洗别', en: "Jezebel's", kind: 'chalk', m: [['inferno', -905, -40], ['npc:hank', -905, 145]] },
  { id: 'blueline', zh: '蓝线地铁', en: 'The Blue Line', kind: 'print', m: [['familiar', -495, 20]] },
  { id: 'park', zh: '中央公园', en: 'Central Park', kind: 'print', m: [['warden', 560, -80], ['npc:warden_parents', 560, 105], ['chessmaster', 825, -90], ['baba', 1065, -80], ['npc:mildred', 1065, 105]] },
  { id: 'harlem', zh: '东哈勒姆', en: 'Spanish Harlem', kind: 'print', m: [['tengu', 1590, 60], ['npc:carlos', 1590, 245], ['npc:sophia', 1590, 350]] },
  { id: 'chinatown', zh: '唐人街和包厘街', en: 'Chinatown & the Bowery', kind: 'chalk', m: [['artist', -1590, 500], ['npc:violet_parents', -1590, 685], ['punkgoat', -1350, 510], ['npc:urn', -1345, 695]] },
  { id: 'morgue', zh: '停尸房', en: 'The Mortuary', kind: 'chalk', m: [['frank', -1010, 490], ['npc:victor_creator', -1010, 675]] },
  { id: 'osic', zh: 'OSIC纽约办事处', en: 'OSIC New York Office', kind: 'chalk', m: [['haze', -660, 480], ['npc:marlowe', -660, 665]] },
  { id: 'sewer', zh: '下水道和废弃地铁', en: 'The Warrens', kind: 'chalk', m: [['ratking', -235, 520], ['krill', 5, 505], ['synth', 245, 520], ['gigawatt', 485, 505], ['npc:seven_lover', 485, 702]] },
  { id: 'theater', zh: '剧院区', en: 'Theater District', kind: 'print', m: [['magician', 850, 490], ['npc:savannah', 850, 675]] },
  { id: 'salon', zh: '血族沙龙', en: 'Vampire Salon', kind: 'chalk', m: [['vampirebat', 1208, 480], ['npc:pardoner', 1208, 665]] },
  { id: 'blackmore', zh: '布莱克莫学院', en: 'Blackmore Academy', kind: 'chalk', m: [['fencer', 2250, 10], ['necro', 2495, 0], ['npc:mikhail', 2250, 195], ['npc:lich', 2495, 185]] },
  { id: 'marblehill', zh: '马布尔山附身科病房', en: 'Marble Hill Possession Ward', kind: 'print', m: [['nurse', 2350, 590], ['npc:volker', 2350, 775]] },
  { id: 'arctic', zh: '北极漂来的浮冰', en: 'Drifted from the Arctic', kind: 'chalk', m: [['kelvin', 1560, -1260], ['npc:kelvin_team', 1315, -1215], ['npc:ettrick', 1560, -1075]] },
  { id: 'hunters', zh: '拜克斯特协会的猎场', en: 'Baxter Society Hunting Grounds', kind: 'chalk', m: [['hornet', -1080, -1280], ['npc:hathorne', -1080, -1095], ['orion', -830, -1290], ['npc:talon_family', -830, -1100], ['shiv', -580, -1280], ['npc:mira', -580, -1095]] },
  { id: 'road', zh: '进城的公路', en: 'The Road into Town', kind: 'chalk', m: [['drifter', -190, -1285], ['werewolf', 55, -1275], ['npc:troubadour', 55, -1090]] },
  { id: 'chapel', zh: '圣本笃教堂', en: 'St. Benedict', kind: 'chalk', m: [['priest', 430, -1280], ['npc:julian', 430, -1095]] },
  { id: 'coney', zh: '康尼岛', en: 'Coney Island', kind: 'print', m: [['unicorn', -1500, 1290], ['npc:lenny', -1235, 1235], ['npc:coney_family', -1235, 1350]] },
  { id: 'scrapyard', zh: '雪莉的废品场', en: "Shelly's Scrap Yard", kind: 'chalk', m: [['bebop', -610, 1290], ['npc:shelly', -345, 1290]] },
  { id: 'rikers', zh: '瑞克斯岛', en: 'Rikers Island', kind: 'print', m: [['viper', 610, 1165], ['npc:molenzo', 610, 1350]] },
  { id: 'exile', zh: '赶出城的黑帮', en: 'What Is Left of Mendoza', kind: 'chalk', m: [['npc:mendoza', 1250, 1200]] },
  { id: 'deep', zh: '大西洋深海秘境', en: 'The Deep', kind: 'print', m: [['viscous', -2390, 720], ['npc:adversary', -2390, 1060]] },
  { id: 'king', zh: '隐王', en: 'The Hidden King', kind: 'print', m: [['npc:hidden_king', -2420, -330]] },
  { id: 'mother', zh: '源祖', en: 'The Archmother', kind: 'print', m: [['npc:archmother', 2290, -800]] },
];
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const E = fs.readdirSync(path.join(R, 'research/edges')).flatMap(f => read('research/edges/' + f)).filter(e => e.tier < 3);
  const nodes = {}; for (const d of DIST) for (const [id, x, y] of d.m) { const npc = id.startsWith('npc:'), pat = /hidden_king|archmother/.test(id); nodes[id] = { id, x, y, x0: x, y0: y, d: d.id, w: pat ? 300 : npc ? NPCSIZE.w : CARD.w, h: pat ? 130 : npc ? NPCSIZE.h : CARD.h }; }
  const L = Object.values(nodes); const miss = new Set(); for (const e of E) for (const k of [e.a, e.b]) if (!nodes[k]) miss.add(k); if (miss.size) console.log('没落位的：', [...miss].join(' '));
  // 推开重叠
  for (let it = 0; it < 600; it++) { let mv = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], ox = (a.w + b.w) / 2 + 16 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 12 - Math.abs(a.y - b.y); if (ox > 0 && oy > 0) { mv++; if (ox < oy) { const s = Math.sign(a.x - b.x) || 1; a.x += s * ox * .26; b.x -= s * ox * .26; } else { const s = Math.sign(a.y - b.y) || 1; a.y += s * oy * .26; b.y -= s * oy * .26; } } }
    for (const n of L) { n.x += (n.x0 - n.x) * .02; n.y += (n.y0 - n.y) * .02; const dx = (n.x - HOLE.x) / HOLE.ax, dy = n.y - HOLE.y, r = Math.hypot(dx, dy), need = HOLE.r + 120; if (r < need) { n.x += dx / r * (need - r) * .4; n.y += dy / r * (need - r) * .4; } } if (!mv && it > 60) break; }
  // 每条线试几种弯度，挑穿过别人名牌最少、和原方向最顺的
  const hole = { ...HOLE }; let through = 0; const out = [];
  for (const e of E) { const a = nodes[e.a], b = nodes[e.b]; if (!a || !b) continue; let best = null; const d = Math.hypot(a.x - b.x, a.y - b.y);
    for (const k of [0, .08, -.08, .16, -.16, .25, -.25, .34, -.34]) { const r = line(a, b, k * d, hole); let hit = 0, out = 0; const seen = new Set(); for (let i = 0; i < r.n; i++) { const x = r.p[i * 2], y = r.p[i * 2 + 1]; if (Math.abs(x) > W / 2 - 90 || Math.abs(y) > H / 2 - 90) out++; for (const n of L) if (n !== a && n !== b && Math.abs(x - n.x) < n.w / 2 && Math.abs(y - n.y) < n.h / 2) { hit++; seen.add(n.id); } } const c = hit * 26 + out * 200 + Math.abs(k) * 260 + r.len * .05; if (!best || c < best.c) best = { c, k, n: seen.size }; }
    through += best.n; out.push([e.id, best.k]); }
  fs.mkdirSync(path.join(R, 'src/data'), { recursive: true });
  fs.writeFileSync(path.join(R, 'src/data/layout.json'), JSON.stringify({ W, H, HOLE, CARD, dist: DIST.map(d => ({ id: d.id, zh: d.zh, en: d.en, kind: d.kind, m: d.m.map(m => m[0]) })), nodes: Object.fromEntries(L.map(n => [n.id, { x: Math.round(n.x), y: Math.round(n.y), w: n.w, h: n.h, d: n.d }])), bend: Object.fromEntries(out) }));
  console.log('名牌', L.length, '线', out.length, '平均每条线穿过别人名牌', (through / out.length).toFixed(2));
}
export function line(a, b, bend, hole) { const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d; const loc = { ...hole }; return route({ x: a.x - hole.x, y: a.y - hole.y, nx: ux * .75, ny: uy * .75 }, { x: b.x - hole.x, y: b.y - hole.y, nx: -ux * .75, ny: -uy * .75 }, loc, 26, bend); }
