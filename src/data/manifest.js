// What every source image must be, and how the game uses it. One place feeds
// the renderer, the placeholders, the importer (tools/art.mjs) and the
// templates (tools/templates.mjs). Pixel values are for the SOURCE image.
// `scale` = logical map pixels per source pixel. Terrain diamond = 128 x 64 logical.
import { PART_SHEETS } from './parts.js';
const cells = (names, extra = {}) => names.map(([name, scale, h]) => ({ name, scale, h, ...extra }));

export const ART = [
  { id: 'meadow', kind: 'texture', size: [1024, 1024], scale: .5, use: 'Grass ground' },
  { id: 'meadow_02', kind: 'texture', size: [1024, 1024], scale: .5, use: 'Trodden dirt lane' },
  { id: 'meadow_03', kind: 'sheet', size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Small meadow plants, no collision', cells: cells([['flower_white', .13, 40], ['flower_violet', .13, 44], ['tuft', .11, 26], ['tall_grass', .14, 44], ['clover', .11, 18], ['mushrooms', .1, 24]]) },
  { id: 'river_bank', kind: 'texture', size: [1024, 1024], scale: .5, use: 'Stream water' },
  { id: 'river_bank_02', kind: 'sheet', size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Things along the water', cells: cells([['reeds', .22, 74], ['cattail', .22, 80], ['bank_rock', .2, 46], ['pebbles', .16, 18], ['lily', .15, 16], ['driftwood', .2, 24]]) },
  { id: 'bridge', kind: 'sprite', size: [1536, 1024], scale: .5, anchor: [768, 640], footprint: [2, 5], arch: 28, use: 'Bridge deck, BACK rail and posts. No front rail.' },
  { id: 'bridge_02', kind: 'sprite', size: [1536, 1024], scale: .5, anchor: [768, 640], footprint: [2, 5], arch: 28, use: 'FRONT rail and its posts only' },
  { id: 'woodland', kind: 'sprite', name: 'oak_a', size: [1024, 1024], scale: .3, anchor: [512, 944], h: 262, fade: 66, use: 'Oak, round crown' },
  { id: 'woodland_02', kind: 'sprite', name: 'oak_b', size: [1024, 1024], scale: .3, anchor: [512, 944], h: 244, fade: 60, use: 'Oak, leaning, wider crown' },
  { id: 'woodland_03', kind: 'sheet', size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Forest floor', cells: cells([['bramble', .24, 62], ['bramble_cut', .2, 18], ['rock_large', .27, 74], ['rock_small', .17, 34], ['log', .24, 40], ['cairn', .15, 48]]) },
  { id: 'traveller_base', kind: 'reference', size: [1536, 1024], use: 'Front, side and back turnaround. Design reference, not loaded by the game.' },
  { id: 'traveller_walk', kind: 'walk', size: [1024, 1024], cell: 256, anchor: [128, 224], scale: .5, rows: ['SW', 'SE', 'NE', 'NW'], frames: ['left step', 'passing', 'right step', 'passing'], use: 'F traveller, 4 facings x 4 frames' },
  { id: 'traveller_walk_02', kind: 'stand', size: [1024, 1024], cell: 512, anchor: [256, 448], scale: .25, rows: ['SW', 'SE', 'NE', 'NW'], use: 'F traveller standing still, one cell per facing' },
  { id: 'traveller_f_walk_02', kind: 'stand', batch: 2, size: [1024, 1024], cell: 512, anchor: [256, 448], scale: .25, rows: ['SW', 'SE', 'NE', 'NW'], use: 'Female traveller standing' },
  { id: 'traveller_f_walk', kind: 'walk', batch: 2, size: [1024, 1024], cell: 256, anchor: [128, 224], scale: .5, rows: ['SW', 'SE', 'NE', 'NW'], frames: ['left step', 'passing', 'right step', 'passing'], use: 'Female traveller walking' },
  // Batch 02. Icons double as the thing lying on the ground.
  ...[['starter_gear', ['sword_rusty', 'buckler', 'pack_canvas', 'potion_red', 'staff_ash', 'bow_short']], ['starter_gear_02', ['tunic_worn', 'trousers_patched', 'boots_worn', 'boots_travel', 'cloak_moss', 'cloak_teal']], ['starter_gear_03', ['hood_leaf', 'gloves_hide', 'ring_brass', 'bread', 'coins', 'dagger']]]
    .map(([id, names]) => ({ id, kind: 'sheet', batch: 2, size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Inventory icons', cells: cells(names.map(n => ['icon/' + n, .085, 32])) })),
  ...PART_SHEETS.map(s => ({ kind: 'parts', batch: 2, ...s })),
  { id: 'creator_ui', kind: 'picture', batch: 2, size: [1024, 1536], use: 'Backdrop of the character creator' },
];

/** Every drawable by name: source rectangle, anchor and logical bounds. */
export const SPRITES = {};
for (const a of ART) {
  if (a.kind === 'sheet') a.cells.forEach((c, i) => { SPRITES[c.name] = { art: a.id, rect: [i % 3 * a.cell, Math.floor(i / 3) * a.cell, a.cell, a.cell], anchor: a.anchor, scale: c.scale, h: c.h }; });
  if (a.kind === 'sprite') SPRITES[a.name || a.id] = { art: a.id, rect: [0, 0, ...a.size], anchor: a.anchor, scale: a.scale, h: a.h || 200, fade: a.fade };
  if (a.kind === 'walk') a.rows.forEach((d, r) => a.frames.forEach((_, f) => { SPRITES[`${a.id}/${d}/${f}`] = { art: a.id, rect: [f * a.cell, r * a.cell, a.cell, a.cell], anchor: a.anchor, scale: a.scale, h: 100 }; }));
  if (a.kind === 'stand') a.rows.forEach((d, i) => { SPRITES[`${a.id.replace('_02', '')}/${d}/4`] = { art: a.id, rect: [i % 2 * a.cell, (i >> 1) * a.cell, a.cell, a.cell], anchor: a.anchor, scale: a.scale, h: 100 }; });
}
