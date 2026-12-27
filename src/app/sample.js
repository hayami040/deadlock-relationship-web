// 关系线小样：借一块离屏显卡画布，把某种材质画成一小段，图例和关系页用
import { Threads } from '../threads/renderer.js'; import { FlatThreads } from '../threads/flat.js'; import { TI, COL } from './data.js';
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); let c, th;
export function sample(kind, w, h, { implied = false, dir = 0, sag = 0, scale = 1, D = 2 } = {}) {
  const cv = document.createElement('canvas'); cv.width = w * D; cv.height = h * D; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.setAttribute('aria-hidden', 'true');
  try { const W = w / scale, n = 40, p = new Float32Array((n + 1) * 2); let len = 0; for (let i = 0; i <= n; i++) { const t = i / n; p[i * 2] = -W / 2 + 6 + (W - 12) * t; p[i * 2 + 1] = Math.sin(Math.PI * t) * sag / scale; if (i) len += Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]); }
    const e = [{ type: TI[kind], weight: 5, dir, implied, color: hex(COL[TI[kind]]), path: { p, n: n + 1, len }, seed: .3 }]; if (!th) { c = document.createElement('canvas'); try { th = new Threads(c, e); } catch { c = document.createElement('canvas'); th = new FlatThreads(c, e); } } else if (!th.gl) th.setEdges(e); else { th.gl.deleteTexture(th.meta); th.gl.deleteTexture(th.stTex); th.setEdges(e); }
    th.resize(w, h, D); th.state.set([1, 1, 1, 1]); th.lit = true; th.draw({ x: 0, y: 0, k: scale, cx: w / 2, cy: h / 2, fitK: () => scale, sx: x => x * scale + w / 2, sy: y => y * scale + h / 2 }, .6); cv.getContext('2d').drawImage(c, 0, 0); } catch (x) { console.error(x); }
  return cv;
}
