// A settlement's banner, drawn from its two colours, the way they divide it, and its sign.
import { TINTS, SIGNS } from '../data/town.js';
import { isArt, sprite } from './assets.js';

const star = (g, r, n, k) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r * k : r; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); }, poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); }, disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
/** Simple signs, about 2 units wide, until the painted ones are in. */
const SIGN = {
  star: g => star(g, 1, 5, .42), tree: g => { disc(g, 0, -.4, .55); disc(g, -.4, 0, .42); disc(g, .4, 0, .42); poly(g, [[-.13, 0], [.13, 0], [.2, 1], [-.2, 1]]); }, tower: g => { poly(g, [[-.5, -.4], [.5, -.4], [.6, 1], [-.6, 1]]); for (const x of [-.7, -.2, .3]) g.fillRect(x, -.95, .4, .45); g.fillRect(-.7, -.6, 1.4, .3); },
  moon: g => { g.beginPath(); g.arc(0, 0, .9, .9, 5.4); g.arc(.42, 0, .72, 4.9, 1.4, true); g.closePath(); g.fill(); }, sword: g => { poly(g, [[-.13, .35], [-.13, -.75], [0, -1], [.13, -.75], [.13, .35]]); g.fillRect(-.45, .35, .9, .18); g.fillRect(-.1, .5, .2, .45); }, sun: g => { star(g, 1, 10, .7); }, wave: g => { for (const y of [-.55, 0, .55]) { g.beginPath(); g.lineWidth = .24; g.strokeStyle = g.fillStyle; for (let i = 0; i <= 16; i++) g[i ? 'lineTo' : 'moveTo'](-.9 + i * .1125, y + Math.sin(i * .8) * .16); g.stroke(); } },
  paw: g => { g.beginPath(); g.ellipse(0, .35, .5, .42, 0, 0, 7); g.fill(); for (const [x, y] of [[-.62, -.15], [-.24, -.55], [.24, -.55], [.62, -.15]]) disc(g, x, y, .2); },
};
function field(g, q, w, h) {
  const A = TINTS[q.a], B = TINTS[q.b]; g.fillStyle = A; g.fillRect(0, 0, w, h); g.fillStyle = B;
  if (q.div === 1) g.fillRect(w / 2, 0, w / 2, h); if (q.div === 2) g.fillRect(0, h / 2, w, h / 2); if (q.div === 3) poly(g, [[0, 0], [w * .3, 0], [w, h * .7], [w, h], [w * .7, h], [0, h * .3]]); if (q.div === 4) { g.fillRect(w / 2, 0, w / 2, h / 2); g.fillRect(0, h / 2, w / 2, h / 2); } if (q.div === 5) poly(g, [[0, h * .75], [w / 2, h * .35], [w, h * .75], [w, h], [w / 2, h * .6], [0, h]]);
}
const kept = new Map(), light = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };
/** A canvas with the arms on a swallow-tailed cloth (or a shield), w pixels wide. */
export function crest(q, w, shield = true) {
  const key = [q.a, q.b, q.div, q.sign, w, shield].join(), old = kept.get(key); if (old) return old; const h = Math.round(w * 1.24), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), out = () => { g.beginPath(); if (shield) { g.moveTo(w * .06, h * .05); g.lineTo(w * .94, h * .05); g.lineTo(w * .94, h * .5); g.quadraticCurveTo(w * .92, h * .82, w / 2, h * .97); g.quadraticCurveTo(w * .08, h * .82, w * .06, h * .5); } else { g.moveTo(w * .05, h * .03); g.lineTo(w * .95, h * .03); g.lineTo(w * .95, h * .97); g.lineTo(w / 2, h * .8); g.lineTo(w * .05, h * .97); } g.closePath(); };
  g.save(); out(); g.clip(); field(g, q, w, h); const name = 'sign/' + SIGNS[q.sign], s = w * .3, dark = q.div ? null : light(TINTS[q.a]) > 150; const col = dark === null ? '#fffaf0' : dark ? '#3a2c22' : '#fffaf0'; g.translate(w / 2, h * .44);
  if (isArt(name)) { const e = sprite(name, 2), t = document.createElement('canvas'); t.width = t.height = Math.ceil(s * 2.4); const u = t.getContext('2d'); u.drawImage(e.image, e.sx, e.sy, e.sw, e.sh, 0, 0, t.width, t.height); u.globalCompositeOperation = 'source-in'; u.fillStyle = col; u.fillRect(0, 0, t.width, t.height); g.drawImage(t, -t.width / 2, -t.height / 2); }
  else { g.scale(s, s); if (q.div) { g.fillStyle = '#3a2c22'; g.save(); g.scale(1.2, 1.2); SIGN[SIGNS[q.sign]](g); g.restore(); } g.fillStyle = col; SIGN[SIGNS[q.sign]](g); }
  g.restore(); out(); g.lineWidth = Math.max(1.5, w * .045); g.strokeStyle = '#4a3527'; g.stroke(); if (kept.size > 60) kept.clear(); kept.set(key, c); return c;
}
