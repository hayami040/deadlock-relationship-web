// 巫妖：只剩一只断手，从铅盒缝里伸出来。指到她，手指一根根敲盒盖，绿火顺着指缝冒
import { flame, ease, seg, CREAM } from '../kit/draw.js';
const hand = (k = 0) => { const f = [[-26, -30, -.42], [-11, -40, -.16], [5, -42, .04], [20, -36, .24]]; return `<g transform="translate(46 58)"><path d="M-22 34L-19 6L-24 -8L21 -10L18 8L23 34Z" fill="#2c3a24"/><path d="M-19 6L-24 -8L21 -10L18 8Z" fill="#7f9a4a"/>${f.map(([x, y, r], i) => `<g class="lf lf${i}" style="transform-origin:${x * .8}px -8px"><path d="M${x * .8 - 5} -6L${x * .9 - 5} ${y * .55}L${x - 3.4} ${y}L${x + 1} ${y - 11}L${x + 3.6} ${y}L${x * .9 + 4.6} ${y * .55}L${x * .8 + 5} -6Z" fill="#8fae50" stroke="#1a2213" stroke-width="2"/><path d="M${x - 3} ${y}L${x + 1} ${y - 13}L${x + 3.4} ${y}Z" fill="#dfe8b0"/></g>`).join('')}<path d="M20 -4L38 -18L44 -14L30 6L18 12Z" fill="#8fae50" stroke="#1a2213" stroke-width="2"/></g>`; };
export default {
  id: 'npc:lich', tilt: 1.6, bg: '#4d5257', border: '#1a1c1e', borderW: 3, cut: [[2, 24], [228, 20], [226, 90], [4, 91]],
  inside: ({ svgEl }) => svgEl(`<path d="M0 0H230V34L0 38Z" fill="#6a7075"/><path d="M0 40L230 35V44L0 49Z" fill="#23272a"/><path d="M0 92L60 62L90 92Z" fill="#3b4044"/>${[[14, 30], [216, 27], [14, 82], [216, 81]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#a9b0b4"/>`).join('')}`, { w: 230, h: 92 }),
  art: ({ svgEl }) => svgEl(hand(), { x: -10, y: -40, w: 120, h: 140 }),
  name: { x: 158, y: 60, size: 44, color: '#E4EDB6', css: 'text-shadow:2px 3px 0 #14180f' }, en: { x: 158, y: 28, size: 13, text: 'The Lich', color: '#15100f' },
  css: `@keyframes lf{0%,60%,100%{transform:rotate(0)}30%{transform:rotate(9deg) translateY(5px)}}.n-lich.live .lf{animation:lf .72s infinite cubic-bezier(.3,0,.2,1)}.n-lich.live .lf1{animation-delay:.09s}.n-lich.live .lf2{animation-delay:.18s}.n-lich.live .lf3{animation-delay:.27s}@media (prefers-reduced-motion:reduce){.n-lich .lf{animation:none!important}}`,
  fx(g, s) { g.globalAlpha = s.k; for (let i = 0; i < 4; i++) flame(g, 14 + i * 20, 36, 17, 26 + 10 * Math.sin(s.t * 3 + i), s.t * 1.2, i * 5, ['#3f5a17', '#94b52a', '#e6f29a']); },
};
