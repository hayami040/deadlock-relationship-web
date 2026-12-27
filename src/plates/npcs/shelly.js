// 雪莉小姐：废品场的锈铁招牌，铆钉、焊疤，她坐在扶手椅里从牌子后头探出身。门口放着一碟比波普烤的肉桂饼干
export default {
  id: 'npc:shelly', tilt: -1.4, bg: '#8f4a2b', border: '#2a1a12', borderW: 3, rough: 1.6,
  cut: [[4, 10], [60, 5], [64, 11], [226, 4], [227, 60], [219, 66], [224, 89], [120, 91], [6, 88]],
  inside: ({ svgEl }) => svgEl(`<defs><pattern id="shr" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="2" cy="2" r="1.35" fill="#5d2c18"/></pattern></defs><path d="M0 60L70 46L110 92H0Z" fill="#a85a33"/><path d="M230 0V92H150L196 30Z" fill="#74391f"/><rect width="230" height="92" fill="url(#shr)" opacity=".55"/><path d="M86 86L118 70L160 88Z" fill="#c9773f" opacity=".5"/>`, { w: 230, h: 92 }),
  art: ({ A, svgEl }) => `<img src="${A}npc/shelly.webp" alt="" style="left:2px;top:-52px;width:98px">` + svgEl([[12, 80], [218, 12], [216, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#d9a878"/><circle cx="${x + .8}" cy="${y + 1}" r="3.4" fill="#5a2d1a"/>`).join(''), { w: 230, h: 92 }),
  name: { x: 160, y: 38, size: 33, max: 126, color: '#F6E6C8', css: 'text-shadow:2px 2px 0 #3a1d10' }, en: { x: 160, y: 68, size: 14, text: 'Miss Shelly', color: '#f2c998' },
};
