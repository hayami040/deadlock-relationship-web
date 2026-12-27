// 地名条和势力徽记的位置，底图、页面、街区预览共用
import { box } from './paint.js'; import { rng } from '../core/geom.js';
export const ORGAT = { fairfax: ['fairfax'], bearpit: ['bear_pit', 'wraith_org'], hells: ['nypd'], baroness: ['baroness', 'djinn'], museum: ['paradox_org'], columbia: ['columbia'], moon: ['seventh_moon'], soho: ['soho_coven'], jezebels: ['jezebels'], park: ['warden_family'], harlem: ['arroyos'], chinatown: ['coven'], osic: ['osic'], sewer: ['tunnel_rats', 'ratannia'], salon: ['vampires'], blackmore: ['blackmore', 'ixia_north'], marblehill: ['marblehill', 'lost_whisper'], hunters: ['baxter', 'foh'], chapel: ['venators'], coney: ['coney'], exile: ['mendoza_syndicate'], deep: ['the_deep'] };
const OFF = { hells: [-14, 0], abrams: [16, 0], museum: [-22, 0], columbia: [18, 0], geist: [118, 0], scrapyard: [40, 0] }; // 相邻地名挤到一起时挪一点
const W = s => [...s].reduce((n, c) => n + (/[ -~]/.test(c) ? .56 : 1), 0);
export function labelBox(L, d) { const b = box(L, d), size = 44, r = rng('lb' + d.id); const o = OFF[d.id] || [0, 0]; return { x: b.label.x + o[0], y: b.label.y + o[1], w: W(d.zh) * size + 32, h: 58, size, rot: (r() - .5) * .05 }; }
