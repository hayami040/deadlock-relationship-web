// 熊坑：冠军腰带，带扣上一只咧嘴的熊（劳什自称冠军；名字里有熊，场子里没有）；绳子是拳台围绳，缠着胶带
import { badge, spans, line, walk, tip, glyph, fray, kind, lock, circ, INK, CR } from './t1/kit.js';
const R = '#E0562E', ST = 'M8 40H40V84H8L15 62Z M112 40H80V84H112L105 62Z', PL = 'M60 8L71 14L84 13L89 25L98 33L95 47L99 61L95 75L98 89L89 97L84 109L71 108L60 114L49 108L36 109L31 97L22 89L25 75L21 61L25 47L22 33L31 25L36 13L49 14Z';
const BEAR = 'M36 44C26 38 26 23 38 22C45 21 50 25 51 30C57 28 63 28 69 30C70 25 75 21 82 22C94 23 94 38 84 44C89 50 90 58 87 64L92 69L85 72L88 79L80 79C78 90 71 97 60 97C49 97 42 90 40 79L32 79L35 72L28 69L33 64C30 58 31 50 36 44Z';
export default {
  color: '#E0562E',
  emblem: badge(ST + PL, `<path d="${ST}" fill="${INK}"/><path d="M12 48H26M12 76H26M108 48H94M108 76H94" stroke="${R}" stroke-width="4"/><path d="${PL}" fill="${R}" stroke="${INK}" stroke-width="3"/><path d="${BEAR}" fill="${INK}"/><path d="${circ(39, 33, 4.6)}${circ(81, 33, 4.6)}" fill="${R}"/><path d="M41 47L55 54L50 59L42 55ZM79 47L65 54L70 59L78 55Z" fill="${CR}"/><path d="M60 56C71 56 78 64 77 76C76 87 70 92 60 92C50 92 44 87 43 76C42 64 49 56 60 56Z" fill="${CR}"/><path d="M50 59C54 56 66 56 70 59C70 66 64 69 60 69C56 69 50 66 50 59Z" fill="${INK}"/><path d="M47 73C54 77 66 77 73 73C73 84 68 88 60 88C52 88 47 84 47 73Z" fill="${INK}"/><path d="M50 74.5L53 82L57 76ZM70 74.5L67 82L63 76Z" fill="${CR}"/>`),
  cord(g, p, s) { const K = kind(s.status), sp = spans(p, s), L = K === 'light', F = K === 'former', T = K === 'target', w = L ? .55 : 1; g.lineJoin = 'round'; g.lineCap = 'butt'; const C = F ? '#9A8C78' : T ? '#E0562E' : CR;
    if (F) fray(g, p, sp, C, 3.4); line(g, p, sp, 15 * w, INK); line(g, p, sp, 10.4 * w, C); g.beginPath(); walk(p, sp, 9 * w + 1, (x, y, a, b) => { const u = 4.6 * w; g.moveTo(x - a * u - b * u, y - b * u + a * u); g.lineTo(x + a * u + b * u, y + b * u - a * u); }); g.lineWidth = 2.4; g.strokeStyle = F ? '#5E5346' : T ? '#5E1C10' : '#A8906A'; g.stroke();
    if (!T) { const d = L ? [14, 96] : [26, 70]; line(g, p, sp, 13 * w, F ? '#6E3A2A' : R, d); }
    if (T) tip(g, p, s, g => glyph(g, [['M-14 -12L14 12M14 -12L-14 12', '#E0562E', 9]])); if (s.status === 'prisoner') tip(g, p, s, lock); },
};
