import { route } from './geom.js';
// 两块名牌之间的线：从中心出发（端头藏在名牌下面），绕开异度涡旋
export function line(a, b, bend, hole) { const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d; const r = route({ x: a.x - hole.x, y: a.y - hole.y, nx: ux * .75, ny: uy * .75 }, { x: b.x - hole.x, y: b.y - hole.y, nx: -ux * .75, ny: -uy * .75 }, hole, 26, bend); for (let i = 0; i < r.n; i++) { r.p[i * 2] += hole.x; r.p[i * 2 + 1] += hole.y; } return r; }
