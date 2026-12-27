// 核心数据和查表
import G from '../data/graph.json'; import L from '../data/layout.json';
export { G, L };
export const TYPES = [['family', '家人'], ['love', '情缘'], ['friend', '朋友'], ['mentor', '师徒'], ['work', '共事'], ['pact', '交易'], ['enemy', '仇敌'], ['hunt', '追猎'], ['kill', '血债'], ['rival', '较劲'], ['use', '利用'], ['admire', '仰慕'], ['know', '认识'], ['creator', '造物']];
export const COL = ['#E9785A', '#F07FA8', '#E3B04B', '#74C3B0', '#D9CDB4', '#A985E8', '#E2492F', '#F29030', '#B3202A', '#F3D34A', '#C27CF0', '#F5C9D8', '#9C948A', '#D08A4E'];
export const GROUPS = [['亲近', ['family', 'love', 'friend', 'mentor', 'admire']], ['往来', ['work', 'pact', 'creator', 'use', 'know']], ['敌对', ['enemy', 'hunt', 'kill', 'rival']]];
export const TI = Object.fromEntries(TYPES.map((t, i) => [t[0], i])); export const TN = Object.fromEntries(TYPES);
export const HOSTILE = new Set(['enemy', 'hunt', 'kill']);
export const ids = Object.keys(L.nodes); export const zh = id => (G.names[id] || [id])[0]; export const en = id => (G.names[id] || ['', ''])[1];
export const isNpc = id => id.startsWith('npc:');
export const edges = G.edges; export const byId = Object.fromEntries(edges.map((e, i) => { e.i = i; return [e.id, e]; }));
export const adj = Object.fromEntries(ids.map(i => [i, []])); for (const e of edges) { adj[e.a]?.push(e); adj[e.b]?.push(e); } for (const i in adj) adj[i].sort((a, b) => a.t - b.t);
export const other = (e, id) => e.a === id ? e.b : e.a;
export const tagOf = (e, from) => e.a === from ? e.ta : e.tb; // 在 from 看来对方是谁
export const viewOf = (e, from) => e.a === from ? e.va : e.vb;
export const orgsOf = id => G.people[id]?.orgs || [];
const cache = {}, wait = {}; window.__D = (n, o) => { cache[n] = o; wait[n]?.forEach(f => f[0](o)); delete wait[n]; };
export const load = n => cache[n] ? Promise.resolve(cache[n]) : new Promise((ok, no) => { if (wait[n]) { wait[n].push([ok, no]); return; } wait[n] = [[ok, no]]; const s = document.createElement('script'); s.src = `data/${n}.js`; s.onerror = () => { const w = wait[n] || []; delete wait[n]; s.remove(); w.forEach(f => f[1](new Error('数据没读到：' + n))); }; document.head.append(s); });
export const pfile = id => 'p_' + id.replace('npc:', 'n_');
export const SCORE = ['恨之入骨', '厌恶', '戒备', '说不清', '有好感', '信任', '珍视'];
export const ROLE = { leader: '首领', founder: '创始人', member: '成员', employee: '雇员', student: '学生', former: '离开了', target: '被盯上', client: '来往', ally: '帮手', prisoner: '囚犯' };
