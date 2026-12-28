// Temporary geometry, drawn from the manifest bounds so real art drops in at the
// same size and anchor. Flat shapes on purpose: final art comes from ChatGPT.
import { BRIDGE } from '../world/gen.js';
import { isoX, isoY } from './iso.js';

export const INK = '#4a3527';
export const shape = (g, pts, fill, line = 1.5) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } };
export const oval = (g, x, y, rx, ry, fill, line = 1.5) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } };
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

const ICON = {
  sword_rusty: g => { g.rotate(.7); shape(g, [[-3, -8], [-3, -34], [0, -40], [3, -34], [3, -8]], '#b9b2a4'); shape(g, [[-8, -8], [8, -8], [8, -5], [-8, -5]], '#a07a3c', 1); shape(g, [[-2, -5], [2, -5], [2, 4], [-2, 4]], '#6b4630', 1); },
  dagger: g => { g.rotate(.7); shape(g, [[-3, -8], [0, -26], [3, -8]], '#c4c0b8'); shape(g, [[-6, -8], [6, -8], [6, -5], [-6, -5]], '#a07a3c', 1); shape(g, [[-2, -5], [2, -5], [2, 3], [-2, 3]], '#4a3527', 1); },
  staff_ash: g => { g.rotate(.5); shape(g, [[-2, 2], [-2, -40], [2, -40], [2, 2]], '#a57d52'); oval(g, 0, -42, 5, 5, '#7ab8b4'); }, bow_short: g => { g.lineWidth = 4; g.strokeStyle = '#8a5a34'; g.beginPath(); g.arc(14, -18, 22, 2, 4.3); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(5, 2); g.lineTo(5, -38); g.stroke(); },
  buckler: g => { oval(g, 0, -15, 16, 15, '#8a7a6a'); oval(g, 0, -15, 5, 5, '#c79a4a'); }, pack_canvas: g => { shape(g, [[-14, 0], [-13, -26], [13, -26], [14, 0]], '#9a7a50'); oval(g, 0, -29, 16, 6, '#cbb58e'); }, potion_red: g => { oval(g, 0, -11, 11, 11, '#c8473f'); shape(g, [[-4, -20], [-4, -30], [4, -30], [4, -20]], '#e6ddcb'); },
  tunic_worn: g => shape(g, [[-16, -30], [-6, -36], [6, -36], [16, -30], [12, -20], [10, 0], [-10, 0], [-12, -20]], '#7c6a58'), trousers_patched: g => shape(g, [[-10, -34], [10, -34], [12, 0], [3, 0], [0, -22], [-3, 0], [-12, 0]], '#4b4a57'),
  boots_worn: g => shape(g, [[-6, -26], [6, -26], [6, -10], [16, -4], [16, 0], [-6, 0]], '#7a5136'), boots_travel: g => shape(g, [[-7, -36], [6, -36], [6, -10], [17, -5], [17, 0], [-7, 0]], '#3f3230'), cloak_moss: g => shape(g, [[-5, -36], [5, -36], [18, 0], [0, 4], [-18, 0]], '#6f8f45'), cloak_teal: g => shape(g, [[-5, -36], [5, -36], [18, 0], [0, 4], [-18, 0]], '#2f7a7c'),
  hood_leaf: g => { oval(g, 0, -14, 14, 15, '#6f8f45'); oval(g, 0, -10, 8, 10, '#3d5230'); }, gloves_hide: g => shape(g, [[-9, 0], [-10, -14], [-12, -24], [-2, -28], [8, -26], [9, -12], [8, 0]], '#8a6242'), ring_brass: g => { g.beginPath(); g.ellipse(0, -10, 9, 9, 0, 0, 7); g.lineWidth = 4; g.strokeStyle = '#c79a3a'; g.stroke(); }, bread: g => oval(g, 0, -9, 16, 9, '#c98f4e'), coins: g => { for (const [x, y] of [[-6, -4], [6, -3], [0, -9]]) oval(g, x, y, 7, 4.4, '#e0b04a', 1.2); },
};
for (const k in ICON) DRAW['icon/' + k] = ICON[k];
/** Draws a named sprite with its anchor at 0, 0, in logical pixels. */
export function drawPlaceholder(g, name) { g.lineJoin = 'round'; DRAW[name]?.(g); }
export const hasPlaceholder = name => name in DRAW;
