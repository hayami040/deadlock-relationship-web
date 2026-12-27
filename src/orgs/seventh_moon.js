// 第七月：血红的弯月嵌着七颗圆，一把出鞘的刀斜穿过去（组织名、大和的刀）；绳子是刀柄上的菱形缠绳
import { badge, spans, line, walk, put, tip, glyph, fray, kind, lock, circ, INK, CR } from './t1/kit.js';
const R = '#E0323A', C = 'M70 8A53 53 0 1 0 110 84A43 43 0 1 1 70 8Z', S = [[57, 15, 3], [41, 21.5, 4], [28, 33, 5], [20, 49, 5.8], [18.5, 67, 6.2], [64, 105, 4.6], [80, 103.5, 3.4]].map(q => circ(...q)).join('');
const BL = 'M115 4L116 17L64 71L54 61L103 8Z', HD = 'M55 64L66 75L35 106L24 95Z', TS = 'M47 54L76 83L69 90L40 61Z';
export default {
  color: '#E0323A',
  emblem: badge(C + BL + HD + TS, `<path d="${C}" fill="${R}" stroke="${INK}" stroke-width="3"/><path d="M30 100A50 50 0 0 0 103 90A51 51 0 0 1 30 100Z" fill="#8E1420"/><path d="${S}" fill="${CR}" stroke="${INK}" stroke-width="2"/><path d="${HD}" fill="${INK}" stroke="${CR}" stroke-width="7"/><path d="${HD}" fill="${INK}" stroke="${INK}" stroke-width="3"/><path d="M52 76L56 80M43 85L47 89M34 94L38 98" stroke="${CR}" stroke-width="5"/><path d="${BL}" fill="${CR}" stroke="${INK}" stroke-width="3.4"/><path d="M114 8L62 66" stroke="#A8A08C" stroke-width="4.4"/><path d="${TS}" fill="${R}" stroke="${INK}" stroke-width="3.4"/>`),
  cord(g, p, s) { const K = kind(s.status), sp = spans(p, s), L = K === 'light', F = K === 'former', T = K === 'target', w = L ? .55 : 1; g.lineJoin = 'round'; g.lineCap = 'butt'; if (F) fray(g, p, sp, '#8E4A4A'); line(g, p, sp, 17 * w, INK); line(g, p, sp, 12.6 * w, F ? '#6E2A2E' : T ? '#5E2228' : R);
    const st = L ? 30 : 17; g.beginPath(); walk(p, sp, st, (x, y, a, b) => put(g, x, y, a, b, [-7.5 * w, 0, 0, -5.2 * w, 7.5 * w, 0, 0, 5.2 * w])); g.fillStyle = INK; g.fill(); g.beginPath(); walk(p, sp, st, (x, y, a, b) => put(g, x, y, a, b, [-5 * w, 0, 0, -3.4 * w, 5 * w, 0, 0, 3.4 * w])); g.fillStyle = F ? '#9A8C78' : T ? R : CR; g.fill();
    if (T) tip(g, p, s, g => glyph(g, [[circ(0, 0, 15), R], ['M-22 14L-19 19L24 -14L19 -18Z', CR]])); if (s.status === 'prisoner') tip(g, p, s, lock); },
};
