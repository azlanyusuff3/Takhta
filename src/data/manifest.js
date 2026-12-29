// What every source image must be, and how the game uses it. One place feeds
// the renderer, the placeholders, the importer (tools/art.mjs) and the
// templates (tools/templates.mjs). Pixel values are for the SOURCE image.
// `scale` = logical map pixels per source pixel. Terrain diamond = 128 x 64 logical.
const cells = (names, extra = {}) => names.map(([name, scale, h, y]) => ({ name, scale, h, y, ...extra }));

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
  // Painted people from the first tries. Kept in art/source as a reference for clothes and colours; people are now 3D (src/render/model.js).
  ...[['traveller_base', [1536, 1024]], ['traveller_walk', [1024, 1024]], ['traveller_walk_02', [1024, 1024]], ['ancestry', [1536, 1024], 2], ['ancestry_02', [1536, 512], 2], ['face', [1536, 512], 2], ['hair', [1536, 1024], 2], ['wardrobe', [1536, 1024], 2], ['wardrobe_02', [1536, 1024], 2], ['wardrobe_03', [1536, 512], 2], ['starter_gear_04', [1536, 1024], 2]].map(([id, size, batch]) => ({ id, kind: 'reference', size, batch, use: 'Reference only, not loaded by the game' })),
  // Batch 03. Buildings: door side (+y) faces down-left. anchor: middle of the footprint.
  ...[['cottage', [3, 3], 250, 'Moss-roof cottage'], ['inn', [4, 3], 300, 'Inn, two floors'], ['shop', [3, 3], 250, 'General shop with awning'], ['smith', [4, 3], 260, 'Smithy, brick chimney, open work bay'], ['guild', [5, 4], 360, 'Guild hall, blue-green gables, compass star, banners']].map(([id, footprint, h, use]) => ({ id, kind: 'sprite', house: true, batch: 3, size: [1536, 1536], scale: footprint[0] === 5 ? .5 : .4, anchor: [768, 1100], footprint, h, use })),
  { id: 'interiors', kind: 'texture', batch: 3, size: [1024, 1024], scale: .5, use: 'Plank floor' },
  { id: 'interiors_02', kind: 'sheet', batch: 3, size: [1536, 1024], cell: 512, anchor: [256, 360], use: 'Furniture', cells: cells([['bed', .52, 44], ['blanket', .52, 40], ['table', .4, 46], ['stool', .22, 28], ['chest', .34, 40], ['hearth', .58, 120]]) },
  { id: 'interiors_03', kind: 'sheet', batch: 3, size: [1536, 1024], cell: 512, anchor: [256, 360], use: 'Work furniture', cells: cells([['counter', .68, 56], ['shelf', .6, 124], ['barrel', .28, 52], ['crate', .3, 44], ['anvil', .32, 50], ['forge', .66, 130]]) },
  { id: 'residents', kind: 'sheet', batch: 3, size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Inventory icons', cells: cells(['shirt_linen', 'dress_linen', 'apron_leather', 'hammer', 'parcel'].map(n => ['icon/' + n, .085, 32])) },
  // Batch 04. One still picture per pose; the game squashes, tilts and lifts it. f: seen from the front, facing down-left; b: from behind, facing up-left. 0 calm, 1 winding up, 2 striking.
  ...[['slime', .16, 44], ['wolf', .22, 64, [236, 244]], ['goblin', .22, 80, [120, 230]], ['bubbleback', .19, 62, [237, 244]], ['sporecap', .17, 62], ['mossfang', .24, 94], ['cloudray', .22, 80, [232, 243]], ['ember_mite', .18, 50], ['lantern_wisp', .19, 74], ['thornhorn', .27, 92, [200, 240], 224], ['ironjaw', .26, 104]].map(([id, scale, h, haze = [90, 230], pale]) => ({ haze, pale, id, kind: 'sheet', batch: 4, size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Creature, six poses', cells: cells(['f0', 'f1', 'f2', 'b0', 'b1', 'b2'].map(k => [id + '_' + k, scale, h])) })),
  { id: 'class_kit', haze: [215, 243], kind: 'sheet', batch: 4, size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Called helpers: wisp, stone warden, brass automaton', cells: cells([['wisp', .1, 30], ['golem', .31, 116], ['automaton', .29, 106]]) },
  { id: 'spoils', haze: [236, 244], kind: 'sheet', batch: 4, size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Inventory icons', cells: cells(['gel', 'pelt', 'fang', 'charm_bone'].map(n => ['icon/' + n, .085, 32])) },
  { id: 'combat_fx', haze: [200, 240], pale: 236, kind: 'sheet', batch: 4, size: [1536, 1024], cell: 512, anchor: [256, 384], use: 'Bursts', cells: cells(['fire', 'ice', 'light', 'dark', 'earth', 'acid'].map(n => ['fx/' + n, .5, 160])) },
  // Batch 05.
  { id: 'academy', kind: 'sprite', house: true, batch: 5, size: [1536, 1536], scale: .4, anchor: [768, 1100], footprint: [4, 3], h: 270, use: 'Small academy, slate-blue roof, book sign, tall windows' },
  { id: 'interiors_04', kind: 'sheet', batch: 5, size: [1536, 1024], cell: 512, anchor: [256, 360], use: 'Guild and academy furniture', cells: cells([['board', .5, 120], ['slate', .45, 120]]) },
  { id: 'rank_badge', kind: 'sheet', batch: 5, size: [1536, 1536], cell: 512, anchor: [256, 432], use: 'Seven rank badges, title ribbon, story seal', cells: cells(['badge_f', 'badge_e', 'badge_d', 'badge_c', 'badge_b', 'badge_a', 'badge_s', 'ribbon', 'seal'].map(n => ['icon/' + n, .085, 32])) },
  // Batch 06.
  { id: 'cave_mouth', kind: 'sprite', house: true, batch: 6, size: [1536, 1536], scale: .3, anchor: [768, 1100], footprint: [3, 2], h: 170, use: 'Dungeon entrance in a mossy rock, dark arch, two old lanterns' },
  { id: 'interiors_05', kind: 'sheet', batch: 6, size: [1536, 1024], cell: 512, anchor: [256, 360], use: 'Dungeon rooms', cells: cells([['pillar', .4, 110], ['crystal', .34, 80], ['chest_open', .34, 56]]) },
  { id: 'interiors_06', kind: 'texture', batch: 6, size: [1024, 1024], scale: .5, use: 'Dungeon floor, worn flagstones' },
  // Batch 07.
  { id: 'field_kit', kind: 'sheet', batch: 7, size: [1536, 1536], cell: 512, anchor: [256, 432], use: 'Ore, herb and field', cells: cells([['ore_rock', .27, 74], ['herb', .13, 36], ['plot_dry', .27, 30, 320], ['plot_wet', .27, 30, 320], ['sprout', .16, 24], ['carrot_young', .18, 34], ['carrot_ripe', .2, 44], ['wheat_young', .2, 50], ['wheat_ripe', .22, 72]]) },
  ...[['goods', ['iron_ore', 'iron_bar', 'stone', 'wood', 'shard', 'herb_red', 'pick', 'hatchet', 'rod']], ['goods_02', ['hoe', 'saddle', 'seed_carrot', 'seed_wheat', 'carrot', 'wheat', 'carp', 'trout', 'moonfish']], ['goods_03', ['jerky', 'fish_grilled', 'stew', 'feast', 'potion_blue', 'tonic', 'core_fire', 'core_frost', 'core_shadow']]].map(([id, names]) => ({ id, kind: 'sheet', batch: 7, size: [1536, 1536], cell: 512, anchor: [256, 432], use: 'Inventory icons', cells: cells(names.map(n => ['icon/' + n, .085, 32])) })),
  { id: 'goods_04', kind: 'sheet', batch: 7, size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Inventory icons', cells: cells(['sword_iron', 'dagger_iron', 'bow_long', 'shield_iron'].map(n => ['icon/' + n, .085, 32])) },
  ...['wolf_dire', 'wolf_fire', 'wolf_frost', 'wolf_shadow'].map(id => ({ id, haze: [90, 230], kind: 'sheet', batch: 7, size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Creature, six poses', cells: cells(['f0', 'f1', 'f2', 'b0', 'b1', 'b2'].map(k => [id + '_' + k, .22, 64])) })),
  // Batch 08. The banner beside the seat is drawn by the game, in the colours the player chose.
  ...[['camp', [3, 3], 150, .4, 'First tent of a settlement'], ['hall', [5, 4], 300, .5, 'Timber hall of a chief'], ['keep', [5, 5], 420, .5, 'Stone keep on the hall\'s old ground'], ['palace', [7, 6], 520, .62, 'Palace']].map(([id, footprint, h, scale, use]) => ({ id, kind: 'sprite', house: true, batch: 8, size: [1536, 1536], scale, anchor: [768, 1100], footprint, h, use })),
  { id: 'road', kind: 'texture', batch: 8, size: [1024, 1024], scale: .5, use: 'Laid stone road' },
  { id: 'heraldry', kind: 'sheet', batch: 8, size: [1536, 1536], cell: 512, anchor: [256, 256], use: 'Signs for banners, plain white', cells: cells(['star', 'tree', 'tower', 'moon', 'sword', 'sun', 'wave', 'paw'].map(n => ['sign/' + n, .1, 40])) },
  // Batch 02. Icons double as the thing lying on the ground.
  ...[['starter_gear', ['sword_rusty', 'buckler', 'pack_canvas', 'potion_red', 'staff_ash', 'bow_short']], ['starter_gear_02', ['tunic_worn', 'trousers_patched', 'boots_worn', 'boots_travel', 'cloak_moss', 'cloak_teal']], ['starter_gear_03', ['hood_leaf', 'gloves_hide', 'ring_brass', 'bread', 'coins', 'dagger']]]
    .map(([id, names]) => ({ id, kind: 'sheet', batch: 2, size: [1536, 1024], cell: 512, anchor: [256, 432], use: 'Inventory icons', cells: cells(names.map(n => ['icon/' + n, .085, 32])) })),
  { id: 'creator_ui', kind: 'picture', batch: 2, size: [1024, 1536], use: 'Backdrop of the character creator' },
];

/** Every drawable by name: source rectangle, anchor and logical bounds. */
export const SPRITES = {};
/** Where the painted footprint really lies, compared with the guide: source pixels right and down. */
const DRIFT = { cottage: [-5, 26], blanket: [30, -15] };
/** Creatures whose feet were painted above or below the guide line. */
for (const [id, front, back] of [['goblin', [32, 32, 32], [28, 26, 26]], ['sporecap', [26, 26, 20], [12, 8, 0]], ['ironjaw', [32, 32, 20], [36, 32, 28]], ['bubbleback', [0, -8, 0], [-14, -46, -14]], ['ember_mite', [0, -6, 0], [-28, -46, -40]], ['wolf', [0, 0, -20], [6, -14, 0]]]) [front, back].forEach((row, b) => row.forEach((y, n) => { DRIFT[`${id}_${'fb'[b]}${n}`] = [0, y]; }));
for (const a of ART) {
  if (a.kind === 'sheet') a.cells.forEach((c, i) => { SPRITES[c.name] = { art: a.id, rect: [i % 3 * a.cell, Math.floor(i / 3) * a.cell, a.cell, a.cell], anchor: [a.anchor[0], c.y || a.anchor[1]].map((v, j) => v + (DRIFT[c.name]?.[j] || 0)), scale: c.scale, h: c.h }; });
  if (a.kind === 'sprite') SPRITES[a.name || a.id] = { art: a.id, rect: [0, 0, ...a.size], anchor: a.anchor.map((v, i) => v + (DRIFT[a.id]?.[i] || 0)), scale: a.scale, h: a.h || 200, fade: a.fade };
}
