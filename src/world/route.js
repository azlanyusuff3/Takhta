// Long ways over land: from bridge to bridge. findPath looks after the small stones.
import { dist } from '../core/math.js';
import { bridgeAt, streamAt } from './gen.js';

const LEG = 26;
/** Between which streams does this point lie? Stream n is the upper edge of strip n. */
export const strip = (seed, x, y) => { const k = Math.round(y / 48); return y < streamAt(seed, k, x).y ? k - 1 : k; };
/** The next point to walk to on the way from a to b. */
export function nextLeg(seed, a, b) {
  const s = strip(seed, a.x, a.y), e = strip(seed, b.x, b.y); let to = b;
  if (s !== e) {
    const down = e > s, k = down ? s + 1 : s, j = Math.floor(a.x / 40), all = [j - 1, j, j + 1].map(i => bridgeAt(seed, k, i)).sort((p, q) => Math.abs(p.x - a.x) + Math.abs(p.x - b.x) * .5 - Math.abs(q.x - a.x) - Math.abs(q.x - b.x) * .5), m = all[0];
    const near = { x: m.x, y: down ? m.y0 - .8 : m.y1 + .8 }, far = { x: m.x, y: down ? m.y1 + .8 : m.y0 - .8 }; to = Math.abs(a.x - m.x) < .8 && Math.abs(a.y - m.y) < 4.3 ? far : near;
  }
  const d = dist(a.x, a.y, to.x, to.y); return d <= LEG + 6 ? to : { x: a.x + (to.x - a.x) * LEG / d, y: a.y + (to.y - a.y) * LEG / d };
}
