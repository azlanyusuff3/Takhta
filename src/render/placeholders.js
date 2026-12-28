// Temporary geometry, drawn from the manifest bounds so real art drops in at the
// same size and anchor. Flat shapes on purpose: final art comes from ChatGPT.
import { pose } from '../data/rig.js';
import { BRIDGE } from '../world/gen.js';
import { isoX, isoY } from './iso.js';

const INK = '#4a3527';
const shape = (g, pts, fill, line = 1.5) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } };
const oval = (g, x, y, rx, ry, fill, line = 1.5) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } };
const blades = (g, n, w, h, col) => { g.strokeStyle = col; g.lineWidth = 2.4; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - .5 : 0; g.beginPath(); g.moveTo(t * w * .4, 0); g.lineTo(t * w, -h * (1 - Math.abs(t) * .5)); g.stroke(); } };
const rock = (g, r, h) => { shape(g, [[-r, 0], [-r * .8, -h * .6], [-r * .1, -h], [r * .7, -h * .7], [r, -2], [r * .4, r * .28], [-r * .5, r * .28]], '#a39c93'); shape(g, [[-r * .8, -h * .6], [-r * .1, -h], [r * .7, -h * .7], [r * .1, -h * .45]], '#c4bdb0', 0); };
const flower = (g, col) => { blades(g, 5, 26, 20, '#7e9a3c'); for (const [x, y] of [[-10, -18], [0, -25], [10, -17], [4, -13]]) { oval(g, x, y, 4, 3.4, col, 1); oval(g, x, y, 1.3, 1.2, '#d99a2b', 0); } };
const oak = (lean, rx, ry, top) => g => {
  shape(g, [[-10, 0], [-7 + lean * .4, -70], [7 + lean * .4, -70], [11, 0], [0, 5]], '#8a6244');
  oval(g, lean, -top + ry, rx, ry, '#7f9c3d', 2); oval(g, lean - rx * .22, -top + ry * .78, rx * .62, ry * .56, '#9ab64d', 0);
};
const DRAW = {
  oak_a: oak(0, 82, 98, 262), oak_b: oak(16, 96, 88, 244),
  bramble(g) { oval(g, 0, -26, 40, 29, '#5f7f45'); oval(g, -10, -34, 22, 14, '#7a9a52', 0); for (const [x, y] of [[-20, -22], [6, -40], [18, -24], [-4, -14]]) oval(g, x, y, 3.4, 3.4, '#a33a4c', 1); },
  bramble_cut(g) { for (const x of [-14, -4, 7, 16]) shape(g, [[x - 3, 0], [x - 2, -9], [x + 3, -11], [x + 4, 0]], '#8a6a48', 1.2); },
  rock_large: g => rock(g, 40, 66), rock_small: g => rock(g, 21, 28), bank_rock: g => rock(g, 30, 38),
  log(g) { shape(g, [[-38, -6], [-32, -24], [30, -8], [36, 4], [26, 12]], '#8f6a4a'); oval(g, -34, -14, 7, 10, '#d3b183'); },
  cairn(g) { oval(g, 0, -6, 18, 9, '#a39c93'); oval(g, 1, -19, 13, 7, '#b8b0a4'); oval(g, -1, -30, 9, 6, '#a39c93'); oval(g, 1, -40, 5, 4.4, '#d0c8ba'); },
  reeds: g => blades(g, 9, 46, 70, '#6d8c46'), cattail(g) { blades(g, 7, 40, 66, '#6d8c46'); for (const [x, y] of [[-11, -62], [2, -74], [13, -58]]) oval(g, x, y, 3.4, 9, '#7a4d30', 1); },
  pebbles(g) { for (const [x, y, r] of [[-14, -2, 6], [0, 2, 7], [13, -3, 5], [4, -9, 4]]) oval(g, x, y, r, r * .6, '#b8b0a4', 1); },
  lily(g) { oval(g, -8, -3, 13, 6, '#6f9a52', 1); oval(g, 12, 2, 10, 5, '#82ab5c', 1); oval(g, -6, -7, 4, 3.4, '#f3e3e6', 1); },
  driftwood(g) { shape(g, [[-34, -2], [-8, -10], [30, -14], [34, -8], [0, -1], [-20, 5]], '#b59a7c'); },
  flower_white: g => flower(g, '#fbf6e9'), flower_violet: g => flower(g, '#9a86c9'), tuft: g => blades(g, 5, 24, 22, '#86a243'), tall_grass: g => blades(g, 8, 32, 42, '#8fa94a'),
  clover(g) { for (const [x, y] of [[-10, -2], [-2, -6], [7, -3], [1, 1], [13, 1]]) oval(g, x, y, 4.4, 3, '#6f9a45', 0); },
  mushrooms(g) { for (const [x, h, r] of [[-7, 13, 7], [6, 19, 9]]) { shape(g, [[x - 2.5, 0], [x - 2, -h], [x + 2, -h], [x + 2.5, 0]], '#efe2c8', 1); oval(g, x, -h, r, r * .62, '#b9553f', 1.2); } },
};
// Bridge guide lines, shared with the templates. t runs 0 to 1 along +y.
export function bridgeEdge(side, t, arch) { const x = side * BRIDGE.w / 2, y = (t - .5) * BRIDGE.l; return [isoX(x, y), isoY(x, y) - arch * 4 * t * (1 - t)]; }
const rail = (g, side) => {
  const A = 28, at = (t, up) => { const p = bridgeEdge(side, t, A); return [p[0], p[1] - up]; }, line = (up, w, col) => { g.beginPath(); for (let i = 0; i <= 20; i++) g[i ? 'lineTo' : 'moveTo'](...at(i / 20, up)); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
  for (const up of [16, 32]) { line(up, 7, INK); line(up, 4.4, '#a77a50'); }
  for (let i = 0; i <= 5; i++) { const [x, y] = at(i / 5, 0); shape(g, [[x - 4.5, y + 3], [x - 4.5, y - 42], [x + 4.5, y - 42], [x + 4.5, y + 3]], '#8f6442'); }
};
DRAW.bridge = g => {
  const e = (s, t) => bridgeEdge(s, t, 28);
  for (let i = 0; i < 15; i++) shape(g, [e(-1, i / 15), e(-1, (i + 1) / 15), e(1, (i + 1) / 15), e(1, i / 15)], i % 2 ? '#c39a69' : '#b88d5c', 1.2);
  const f = []; for (let i = 0; i <= 15; i++) f.push(e(1, i / 15)); for (let i = 15; i >= 0; i--) { const p = e(1, i / 15); f.push([p[0], p[1] + 9]); } shape(g, f, '#7d5638', 1.2);
  rail(g, -1);
};
DRAW.bridge_02 = g => rail(g, 1);

function walker(g, dir, frame) {
  const p = pose(dir, frame), m = ([x, y]) => [(x - 128) / 2, (y - 224) / 2];
  const limb = (a, b, w, col) => { for (const [c, x] of [[INK, 1.6], [col, 0]]) { g.beginPath(); g.moveTo(...m(a)); g.lineTo(...m(b)); g.lineWidth = w + x; g.lineCap = 'round'; g.strokeStyle = c; g.stroke(); } };
  const side = s => { limb(s.hip, s.knee, 8, '#4b4a57'); limb(s.knee, s.ankle, 7, '#cdb896'); limb(s.ankle, s.toe, 6.4, '#7a5136'); }, arm = s => { limb(s.shoulder, s.elbow, 6.4, '#4f5b8c'); limb(s.elbow, s.hand, 5, '#e3b48d'); };
  const far = p.side[1] > 0 ? p.left : p.right, near = far === p.left ? p.right : p.left;
  arm(far); side(far); side(near); limb(p.neck, p.pelvis, 19, '#4f5b8c'); limb(p.neck, p.neck, 13, '#a4482f');
  const [hx, hy] = m(p.head); oval(g, hx, hy, 9.6, 10.4, p.front ? '#e8bd97' : '#3a3036', 1.6);
  if (p.front) { g.beginPath(); g.ellipse(hx, hy - 2.4, 10, 8.6, 0, Math.PI, 0); g.fillStyle = '#3a3036'; g.fill(); const k = p.forward[0] * 3; oval(g, hx + k - 3, hy + 2, 1.1, 1.6, INK, 0); oval(g, hx + k + 3, hy + 2, 1.1, 1.6, INK, 0); }
  arm(near);
}
/** Draws a named sprite with its anchor at 0, 0, in logical pixels. */
export function drawPlaceholder(g, name) { g.lineJoin = 'round'; if (name.startsWith('traveller_walk/')) { const [, d, f] = name.split('/'); walker(g, d, +f); } else DRAW[name](g); }
export const hasPlaceholder = name => name.startsWith('traveller_walk/') || name in DRAW;
