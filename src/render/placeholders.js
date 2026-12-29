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

/* ---- buildings and furniture (batch 03): plain solids on the real footprints ---- */
const iso = (x, y, z = 0) => [isoX(x, y), isoY(x, y) - z];
const face = (g, pts, col, line = 1.4) => shape(g, pts.map(p => iso(...p)), col, line);
/** A block standing on the floor: its two visible sides and its top. */
function block(g, x0, y0, x1, y1, z0, z1, [top, front, side], line) { face(g, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], front, line); face(g, [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], side, line); face(g, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], top, line); }
const beam = (g, a, b, w = 7, col = '#7a5238') => { for (const [k, c] of [[w + 2.4, INK], [w, col]]) { g.beginPath(); g.moveTo(...iso(...a)); g.lineTo(...iso(...b)); g.lineWidth = k; g.strokeStyle = c; g.stroke(); } };
function house(g, [w, d], o) {
  const X = w / 2, Y = d / 2, H = o.wall, R = o.roof, e = .28, wall = o.stone || '#efe3c8', shade = o.stoneShade || '#d9c7a2', low = H - R * e / Y; g.lineCap = 'round';
  face(g, [[-X, Y, 0], [X, Y, 0], [X, Y, H], [-X, Y, H]], wall); face(g, [[X, -Y, 0], [X, Y, 0], [X, Y, H], [X, 0, H + R], [X, -Y, H]], shade);
  face(g, [[-X, Y, 0], [X, Y, 0], [X, Y, 16], [-X, Y, 16]], '#a9a296'); face(g, [[X, -Y, 0], [X, Y, 0], [X, Y, 16], [X, -Y, 16]], '#938c82');
  for (const x of [-X, X]) beam(g, [x, Y, 0], [x, Y, H]); beam(g, [X, -Y, 0], [X, -Y, H]); beam(g, [-X, Y, H * .62], [X, Y, H * .62], 5); beam(g, [X, -Y, H * .62], [X, Y, H * .62], 5); beam(g, [X, -Y, H], [X, Y, H], 5); beam(g, [X, 0, H], [X, 0, H + R], 5);
  const pane = (a, b, c, z0, z1, front) => { const q = front ? [[a, Y, z0], [b, Y, z0], [b, Y, z1], [a, Y, z1]] : [[X, a, z0], [X, b, z0], [X, b, z1], [X, a, z1]]; face(g, q, c, 3); };
  for (const x of o.windows || []) { pane(x - .3, x + .3, '#f1c765', 58, 96, true); beam(g, [x, Y, 58], [x, Y, 96], 2); } pane(-.3, .3, '#e3b354', 58, 96, false); if (o.upper) for (const x of o.upper) pane(x - .26, x + .26, '#f1c765', H * .7, H * .7 + 34, true);
  pane(-.36, .36, '#6b4630', 0, 112, true); for (const x of [-.12, .12]) beam(g, [x, Y, 4], [x, Y, 108], 1.4, '#4a3020'); oval(g, ...iso(.24, Y, 54), 2.6, 2.6, '#e0a63c', 1);
  if (o.bay) { face(g, [[.62, Y, 0], [X - .15, Y, 0], [X - .15, Y, 104], [.62, Y, 104]], '#4a3226', 3); face(g, [[.8, Y, 14], [X - .35, Y, 14], [X - .35, Y, 46], [.8, Y, 46]], '#e2752e', 1); }
  // roof: the front slope hides the back one from here
  face(g, [[-X - e, Y + e, low], [X + e, Y + e, low], [X + e, 0, H + R], [-X - e, 0, H + R]], o.tile, 2.2); g.save(); g.globalAlpha = .4; for (let i = 1; i < 7; i++) { const t = i / 7, y = (Y + e) * (1 - t), z = low + (H + R - low) * t; beam(g, [-X - e, y, z], [X + e, y, z], .6, INK); } g.restore(); face(g, [[X + e, Y + e, low], [X + e, Y + e, low - 9], [X + e, 0, H + R - 9], [X + e, 0, H + R]], '#6b4630', 1.2); beam(g, [X, -Y, H], [X, 0, H + R], 5);
  if (o.chimney) { const [cx, cy, c] = o.chimney; block(g, cx - .22, cy - .22, cx + .22, cy + .22, H + R * .35, H + R + 34, c); }
  if (o.awning) { const a = o.awning; face(g, [[a[0], Y, 116], [a[1], Y, 116], [a[1], Y + .7, 88], [a[0], Y + .7, 88]], a[2], 2); for (let x = a[0] + .25; x < a[1]; x += .5) face(g, [[x, Y, 116], [Math.min(a[1], x + .25), Y, 116], [Math.min(a[1], x + .25), Y + .7, 88], [x, Y + .7, 88]], '#f3e7cb', 0); }
  if (o.star) { const [x, y] = iso(0, Y, H * .92); g.save(); g.translate(x, y); oval(g, 0, 0, 24, 27, '#1f6f73', 3); shape(g, [[0, -24], [5, -5], [20, 0], [5, 5], [0, 24], [-5, 5], [-20, 0], [-5, -5]], '#e0a63c'); g.restore(); for (const x of [-1.5, 1.5]) face(g, [[x - .2, Y, 100], [x + .2, Y, 100], [x + .2, Y, 44], [x, Y, 34], [x - .2, Y, 44]], '#1f6f73', 1.6); }
  if (o.sign) { const [x, y] = iso(o.sign[0], Y + .25, 84); beam(g, [o.sign[0], Y, 104], [o.sign[0], Y + .5, 104], 3); g.save(); g.translate(x, y); shape(g, [[-17, -14], [17, 3], [17, 27], [-17, 10]], '#d8b27a', 2); g.transform(1, .5, 0, 1, 0, 6); g.fillStyle = INK; g.font = '700 17px "Alegreya Sans", sans-serif'; g.textAlign = 'center'; g.fillText(o.sign[1], 0, 6); g.restore(); }
}
const BRICK = ['#b98a72', '#a06a54', '#8a5846'], STONE = ['#c4bdb0', '#a9a296', '#938c82'], WOOD = ['#c79a66', '#a97a4c', '#8f6442'], DARK = ['#8a6244', '#6f4c33', '#5c3e2a'];
Object.assign(DRAW, {
  cottage: g => house(g, [3, 3], { wall: 124, roof: 92, tile: '#83a04a', windows: [-1, 1], chimney: [-.9, .2, STONE] }), inn: g => house(g, [4, 3], { wall: 176, roof: 88, tile: '#b9643f', windows: [-1.35, 1.35], upper: [-1.35, 0, 1.35], chimney: [1.3, .2, STONE], sign: [-.75, 'INN'] }),
  shop: g => house(g, [3, 3], { wall: 124, roof: 88, tile: '#a88a52', windows: [-1, 1], awning: [-1.4, -.5, '#c8503c'], sign: [.75, '$'] }), smith: g => house(g, [4, 3], { wall: 124, roof: 84, tile: '#6d6a76', windows: [-1.35], bay: true, chimney: [1.2, .3, BRICK], stone: '#d6cbb8', stoneShade: '#bcae98' }),
  guild: g => house(g, [5, 4], { wall: 168, roof: 132, tile: '#2f8088', windows: [-2, 2], upper: [-2, 2], star: true }),
  bed(g) { block(g, -.5, -1, .5, 1, 0, 26, WOOD); block(g, -.46, -.92, .46, .96, 26, 36, ['#f4ecd8', '#e6dabf', '#d6c8a8']); block(g, -.34, -.86, .34, -.42, 36, 44, ['#fffaf0', '#ece2cc', '#dccfb4']); block(g, -.5, -1, .5, -.94, 0, 58, WOOD); },
  blanket(g) { block(g, -.5, -.2, .5, 1, 34, 50, ['#5f8a86', '#4b716e', '#3f615f']); face(g, [[-.5, -.2, 50], [.5, -.2, 50], [.5, 0, 50], [-.5, 0, 50]], '#e9dcc0', 1); },
  table(g) { for (const [x, y] of [[-.55, .35], [.55, .35], [.55, -.35]]) block(g, x - .05, y - .05, x + .05, y + .05, 0, 38, DARK, 1); block(g, -.65, -.45, .65, .45, 38, 46, WOOD); const [x, y] = iso(.1, 0, 46); oval(g, x, y - 5, 8, 5, '#d9c08a', 1.2); }, stool(g) { block(g, -.2, -.2, .2, .2, 0, 22, DARK, 1); block(g, -.25, -.25, .25, .25, 22, 28, WOOD, 1.2); },
  chest(g) { block(g, -.45, -.3, .45, .3, 0, 26, WOOD); block(g, -.45, -.3, .45, .3, 26, 40, DARK); const [x, y] = iso(0, .3, 26); oval(g, x, y, 4, 5, '#e0a63c', 1); }, hearth(g) { block(g, -.7, -.35, .7, .35, 0, 120, STONE); face(g, [[-.42, .35, 4], [.42, .35, 4], [.42, .35, 58], [-.42, .35, 58]], '#3a2620', 2); const [x, y] = iso(0, .35, 14); shape(g, [[x - 14, y + 4], [x - 8, y - 16], [x - 2, y - 6], [x + 4, y - 26], [x + 12, y + 8]], '#f0902f', 1); },
  counter(g) { block(g, -1.5, -.4, 1.5, .4, 0, 50, DARK); block(g, -1.55, -.45, 1.55, .45, 50, 57, WOOD); }, shelf(g) { block(g, -.8, -.3, .8, .3, 0, 124, DARK); for (const z of [12, 48, 84]) { face(g, [[-.7, .3, z], [.7, .3, z], [.7, .3, z + 28], [-.7, .3, z + 28]], '#3f2b1f', 1.2); [-.45, -.1, .25, .5].forEach((x, i) => { const [a, b] = iso(x, .3, z + 8); oval(g, a, b, 5.5, 7, ['#c8503c', '#d9b45a', '#5f8a86', '#e9dcc0'][(i + z / 12) % 4 | 0], 1); }); } },
  barrel(g) { g.translate(0, 6); shape(g, [[-17, -4], [-21, -24], [-17, -44], [17, -44], [21, -24], [17, -4], [0, 4]], '#a97a4c'); for (const y of [-14, -34]) { g.beginPath(); g.moveTo(-20, y); g.quadraticCurveTo(0, y + 8, 20, y); g.lineWidth = 3; g.strokeStyle = '#6d6a66'; g.stroke(); } oval(g, 0, -44, 17, 8, '#c79a66'); }, crate(g) { block(g, -.4, -.4, .4, .4, 0, 42, WOOD); beam(g, [-.4, .4, 2], [.4, .4, 40], 3, '#8f6442'); beam(g, [.4, .4, 2], [.4, -.4, 40], 3, '#7a5238'); },
  anvil(g) { block(g, -.25, -.22, .25, .22, 0, 26, DARK); block(g, -.42, -.18, .42, .18, 30, 46, ['#9aa0a6', '#7c8288', '#666c72']); }, forge(g) { block(g, -1, -.6, 1, .6, 0, 46, BRICK); block(g, -.7, -.4, .7, .4, 46, 50, ['#e2752e', '#c65a22', '#a8491b']); block(g, -1, -.6, -.55, .1, 46, 140, BRICK); },
});
Object.assign(ICON, { shirt_linen: g => shape(g, [[-16, -30], [-6, -35], [6, -35], [16, -30], [12, -20], [9, 0], [-9, 0], [-12, -20]], '#d8c9a6'), dress_linen: g => shape(g, [[-12, -34], [-5, -37], [5, -37], [12, -34], [7, -20], [15, 0], [-15, 0], [-7, -20]], '#a5594a'), apron_leather: g => { shape(g, [[-7, -34], [7, -34], [11, -20], [10, 0], [-10, 0], [-11, -20]], '#8a5a38'); shape(g, [[-5, -16], [5, -16], [5, -8], [-5, -8]], '#6b4329', 1); }, hammer: g => { g.rotate(.6); shape(g, [[-2, 2], [-2, -30], [2, -30], [2, 2]], '#a57d52'); shape(g, [[-11, -28], [11, -28], [11, -38], [-11, -38]], '#8d8f92'); }, parcel: g => { shape(g, [[-15, 0], [-15, -22], [15, -22], [15, 0]], '#c9a676'); shape(g, [[-2, 0], [-2, -22], [2, -22], [2, 0]], '#a5493a', 0); } });
for (const k in ICON) DRAW['icon/' + k] = ICON[k];

/* ---- guild and academy (batch 05) ---- */
DRAW.academy = g => house(g, [4, 3], { wall: 140, roof: 96, tile: '#5d6f94', windows: [-1.35, 1.35], chimney: [-1.3, .2, STONE], sign: [-.75, 'ABC'] });
DRAW.board = g => { for (const x of [-.85, .85]) block(g, x - .06, -.06, x + .06, .06, 0, 118, DARK, 1.2); block(g, -1, -.08, 1, .08, 40, 112, WOOD); [[-.85, 64, '#fbf4e3'], [-.4, 70, '#f0dfae'], [.05, 58, '#fbf4e3'], [.5, 72, '#e6c9a0'], [-.62, 44, '#f0dfae'], [.28, 44, '#fbf4e3']].forEach(([x, z, c]) => { face(g, [[x, .09, z], [x + .34, .09, z], [x + .34, .09, z + 26], [x, .09, z + 26]], c, 1); const [a, b] = iso(x + .17, .09, z + 24); oval(g, a, b, 2, 2, '#c8503c', 0); }); };
DRAW.slate = g => { for (const x of [-.7, .7]) block(g, x - .05, -.05, x + .05, .05, 0, 112, DARK, 1.2); block(g, -.8, -.06, .8, .06, 44, 110, ['#6b4630', '#3d4a45', '#6b4630']); for (const [x, z, w] of [[-.6, 92, .9], [-.6, 78, .6], [-.6, 64, 1.1]]) beam(g, [x, .07, z], [x + w, .07, z], 1.6, '#dfe6df'); };
{ const ring = (n, r, k = 1, a0 = -Math.PI / 2) => Array.from({ length: n * (k < 1 ? 2 : 1) }, (_, i) => { const a = a0 + Math.PI * 2 * i / (n * (k < 1 ? 2 : 1)), R = k < 1 && i % 2 ? r * k : r; return [Math.cos(a) * R, -16 + Math.sin(a) * R]; }), put = (k, pts, c, ch) => { ICON[k] = g => { shape(g, pts, c, 2); g.fillStyle = '#fffaf0'; g.font = '700 15px "Alegreya", serif'; g.textAlign = 'center'; g.fillText(ch, 0, -11); }; };
  put('badge_f', ring(24, 13), '#8a7a5c', 'F'); put('badge_e', [[-14, -28], [14, -28], [0, 2]], '#6f8f45', 'E'); put('badge_d', ring(4, 17), '#a06a3c', 'D'); put('badge_c', [[-13, -30], [13, -30], [13, -12], [0, 1], [-13, -12]], '#3f7f98', 'C'); put('badge_b', ring(6, 16), '#5b5fa0', 'B'); put('badge_a', ring(5, 19, .62), '#b23a26', 'A'); put('badge_s', ring(8, 19, .7), '#d09428', 'S');
  ICON.ribbon = g => shape(g, [[-18, -26], [18, -26], [13, -18], [18, -10], [-18, -10], [-13, -18]], '#1f6f73'); ICON.seal = g => { oval(g, 0, -16, 13, 13, '#b23a26'); shape(g, ring(5, 8, .5), '#e8b06a', 0); }; }
for (const k in ICON) DRAW['icon/' + k] = ICON[k];

/* ---- dungeons (batch 06) ---- */
DRAW.pillar = g => { block(g, -.5, -.5, .5, .5, 0, 16, STONE); block(g, -.34, -.34, .34, .34, 16, 96, STONE); block(g, -.46, -.46, .46, .46, 96, 110, STONE); };
DRAW.crystal = g => { for (const [x, h, w, c] of [[-16, 44, 8, '#5fb3b1'], [12, 56, 9, '#7fd0cf'], [-2, 78, 11, '#9be3e0']]) { shape(g, [[x - w, 4], [x - w, -h * .7], [x, -h], [x + w, -h * .7], [x + w, 4]], c, 2); shape(g, [[x, 4], [x, -h], [x + w, -h * .7], [x + w, 4]], '#ffffff44', 0); } };
DRAW.chest_open = g => { block(g, -.45, -.3, .45, .3, 0, 26, ['#2b221e', '#a97a4c', '#8f6442']); face(g, [[-.45, -.3, 26], [.45, -.3, 26], [.45, -.42, 56], [-.45, -.42, 56]], '#6f4c33', 1.4); };
DRAW.cave_mouth = g => { block(g, -1.5, -1, 1.5, 1, 0, 70, ['#8d9a6a', '#8f8a86', '#76716e']); block(g, -1.1, -.8, 1.1, .7, 70, 128, ['#7f9c4a', '#a39c93', '#827c76']); face(g, [[-.6, 1, 0], [.6, 1, 0], [.6, 1, 78], [.3, 1, 104], [-.3, 1, 104], [-.6, 1, 78]], '#1d1720', 4); for (const x of [-1, 1]) { const [a, b] = iso(x, 1, 62); oval(g, a, b, 7, 9, '#f1c765', 1.6); } };

/* ---- creatures (batch 04) ---- */
const eyes = (g, x, y, gap, r = 3.4) => { for (const s of [-1, 1]) { oval(g, x + s * gap, y, r, r * 1.25, '#fff', 1); oval(g, x + s * gap - 1, y + 1, r * .5, r * .7, '#2b221e', 0); } };
const POSE = [0, 1, 2]; for (const back of [false, true]) for (const n of POSE) {
  const id = (back ? 'b' : 'f') + n;
  DRAW['slime_' + id] = g => { const w = [26, 29, 31][n], h = [40, 34, 32][n]; shape(g, Array.from({ length: 25 }, (_, i) => { const a = Math.PI + Math.PI * i / 24; return [Math.cos(a) * w * (1 - .12 * Math.sin(a) ** 2), Math.sin(a) * h + 2]; }).concat([[w * .7, 9], [-w * .7, 9]]), '#6fbf9a', 2); oval(g, -9, -h * .68, 7, 4, '#d5f3e2', 0); if (!back) { eyes(g, -7, -h * .42, 8); if (n) shape(g, [[-13, -7], [-1, -7], [-7, n > 1 ? 2 : -3]], '#7a2f35', 1); } };
  DRAW['wolf_' + id] = g => { const lean = [0, 8, -8][n], s = back ? -1 : 1, F = '#8b8791', L = '#c9c4c2'; for (const x of [-20, -10, 14, 22]) shape(g, [[x - 4, -24], [x + 4, -24], [x + 3, 3], [x - 4, 3]], '#6d6974', 1.2); shape(g, [[26, -40], [44, -52 + lean], [40, -36], [26, -28]], F); shape(g, [[-26, -44 + lean * .4], [0, -48], [28, -42], [30, -24], [0, -18], [-26, -22]], F, 1.8); if (back) { oval(g, -24, -46 + lean, 13, 12, F); for (const x of [-32, -17]) shape(g, [[x - 5, -54 + lean], [x, -68 + lean], [x + 5, -54 + lean]], F, 1.4); return; } oval(g, -28, -42 + lean, 15, 14, F, 1.8); for (const x of [-37, -20]) shape(g, [[x - 5, -51 + lean], [x, -66 + lean], [x + 5, -51 + lean]], F, 1.4); shape(g, [[-40, -40 + lean], [-52, -33 + lean], [-40, -30 + lean], [-26, -32 + lean]], L, 1.4); oval(g, -51, -34 + lean, 3, 2.4, '#2b221e', 0); if (n === 2) shape(g, [[-48, -30 + lean], [-32, -29 + lean], [-42, -21 + lean]], '#8a2f35', 1); for (const x of [-35, -23]) oval(g, x, -44 + lean, 2.6, 2.2, '#f0c040', 1); };
  DRAW['goblin_' + id] = g => { const k = '#7f9c4a', up = [0, 1, 2][n]; for (const x of [-8, 8]) shape(g, [[x - 5, -22], [x + 5, -22], [x + 4, 2], [x - 7, 2]], '#5a4632', 1.2); shape(g, [[-14, -46], [14, -46], [17, -18], [-17, -18]], '#8a6242', 1.8); const club = [[-24, -34, -30, -66], [-20, -56, 4, -86], [-28, -34, -58, -26]][up]; g.lineCap = 'round'; for (const [c, l] of [[INK, 15], ['#9a7048', 11]]) { g.beginPath(); g.moveTo(club[0], club[1]); g.lineTo(club[2], club[3]); g.lineWidth = l; g.strokeStyle = c; g.stroke(); } oval(g, club[0], club[1], 6, 6, k, 1.4); oval(g, 17, -34, 6, 6, k, 1.4); for (const s of [-1, 1]) shape(g, [[s * 12, -66], [s * 34, -72], [s * 14, -56]], k, 1.4); oval(g, 0, -62, 18, 16, k, 1.8); shape(g, [[-17, -66], [0, -82], [17, -66], [0, -70]], '#6b4329', 1.4); if (!back) { for (const x of [-9, 4]) oval(g, x, -61, 3.6, 3, '#f3d34a', 1); shape(g, [[-9, -53], [6, -53], [-1, up ? -47 : -51]], '#5a2a2a', 1); shape(g, [[-3, -60], [-8, -55], [0, -55]], '#6d8a3e', 1); } };
}
for (const id of ['bubbleback', 'sporecap', 'ember_mite', 'lantern_wisp', 'cloudray']) for (const k of ['f0', 'f1', 'f2', 'b0', 'b1', 'b2']) DRAW[id + '_' + k] = g => DRAW['slime_' + k](g); for (const id of ['mossfang', 'thornhorn', 'ironjaw']) for (const k of ['f0', 'f1', 'f2', 'b0', 'b1', 'b2']) DRAW[id + '_' + k] = g => DRAW['wolf_' + k](g);
DRAW.wisp = g => { for (const [r, c] of [[17, '#7fe0dc55'], [12, '#a8f0ea'], [7, '#ffffff']]) oval(g, 0, -14, r, r, c, 0); eyes(g, -2, -14, 4, 2); };
DRAW.golem = g => { for (const x of [-14, 14]) shape(g, [[x - 9, -34], [x + 9, -34], [x + 11, 4], [x - 11, 4]], '#8d8a94'); shape(g, [[-34, -92], [34, -92], [24, -30], [-24, -30]], '#a39fa8', 2); for (const s of [-1, 1]) shape(g, [[s * 32, -90], [s * 46, -80], [s * 44, -30], [s * 30, -34]], '#8d8a94'); shape(g, [[-14, -114], [14, -114], [16, -90], [-16, -90]], '#b5b1ba', 2); for (const x of [-7, 5]) oval(g, x, -103, 3.4, 3, '#7fe0dc', 0); oval(g, 0, -64, 8, 8, '#7fe0dc', 1.4); };
DRAW.automaton = g => { for (const x of [-11, 11]) shape(g, [[x - 6, -30], [x + 6, -30], [x + 8, 3], [x - 8, 3]], '#8a6a3a'); shape(g, [[-22, -78], [22, -78], [26, -30], [-26, -30]], '#c79a4a', 2); for (const s of [-1, 1]) shape(g, [[s * 22, -74], [s * 36, -66], [s * 36, -34], [s * 26, -34]], '#a07a3c'); oval(g, 0, -90, 15, 14, '#d9b45a', 2); oval(g, -3, -90, 6, 6, '#ff9a4a', 1.4); oval(g, 0, -54, 9, 9, '#8a6a3a'); };
Object.assign(ICON, { gel: g => { oval(g, 0, -10, 15, 11, '#6fbf9a'); oval(g, -5, -14, 4, 2.6, '#d5f3e2', 0); }, pelt: g => shape(g, [[-16, -26], [-6, -30], [0, -34], [6, -30], [16, -26], [11, -14], [15, -2], [4, -4], [0, 2], [-4, -4], [-15, -2], [-11, -14]], '#8b8791'), fang: g => shape(g, [[-7, -28], [7, -28], [5, -12], [-3, 0], [-3, -14]], '#efe6d2'), charm_bone: g => { g.lineWidth = 2; g.strokeStyle = INK; g.beginPath(); g.arc(0, -24, 10, 0, 7); g.stroke(); shape(g, [[-4, -16], [4, -16], [3, 0], [-3, 0]], '#efe6d2'); oval(g, 0, -17, 6, 4, '#efe6d2'); oval(g, 0, 0, 5, 3.6, '#efe6d2'); } }); for (const k in ICON) DRAW['icon/' + k] = ICON[k];
/** Draws a named sprite with its anchor at 0, 0, in logical pixels. */
export function drawPlaceholder(g, name) { g.lineJoin = 'round'; DRAW[name]?.(g); }
export const hasPlaceholder = name => name in DRAW;
