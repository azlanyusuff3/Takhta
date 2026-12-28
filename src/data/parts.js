// Figures are put together from painted parts on the shared skeleton (rig.js).
// Each part is painted once seen from the front (facing SW) and once from the
// back (facing NW); the other two directions are mirrored. Limbs hang straight
// down in their cell: point a is the upper joint, b the lower one.
// Everything on the head shares one position, so pieces line up by themselves
// (hair sits higher in its cell, to leave room for long styles).
const S = .18;   // logical map pixels per source pixel
const J = { thigh: [[128, 50], [128, 175]], shin: [[128, 60], [128, 166]], arm: [[128, 80], [128, 150]], fore: [[128, 60], [128, 128]], torso: [[128, 30], [128, 186]], head: [[128, 180]], hair: [[128, 140]], foot: [[128, 100]], hips: [[128, 90]], tail: [[70, 60]], pack: [[128, 70]] };
const c = (name, j, tint, note) => ({ name, a: J[j][0], b: J[j][1], scale: S, tint, note });
const SKIN = 'skin', HAIR = 'hair', DYE = 'dye';
const both = list => ['f', 'b'].flatMap(v => list.map(p => ({ ...p, name: v + '/' + p.name })));

const body = [
  c('head', 'head', SKIN, 'bald head and neck, no face, no ears'), c('torso_a', 'torso', SKIN, 'male chest and belly'), c('torso_b', 'torso', SKIN, 'female torso, plain, neutral'), c('arm', 'arm', SKIN, 'upper arm'), c('fore', 'fore', SKIN, 'forearm with relaxed fist'), c('thigh', 'thigh', SKIN, 'thigh'),
  c('shin', 'shin', SKIN, 'lower leg'), c('foot', 'foot', SKIN, 'bare foot, toes to the lower left'), c('ear_human', 'head', SKIN, 'round ears'), c('ear_half', 'head', SKIN, 'short pointed ears'), c('ear_elf', 'head', SKIN, 'long pointed ears'), c('beard', 'head', HAIR, 'full braided beard')];
const extra = [c('ear_beast', 'head', HAIR, 'upright furry ears'), c('horn_demon', 'head', null, 'curved dark horns'), c('horn_dragon', 'head', null, 'swept bone horns'), c('tail_beast', 'tail', HAIR, 'bushy tail'), c('tail_demon', 'tail', null, 'thin tail, arrow tip'), c('tail_dragon', 'tail', null, 'thick scaled tail')];
const cloth = [
  c('tunic_a', 'torso', DYE, 'tunic body with skirt, male'), c('tunic_b', 'torso', DYE, 'tunic body with skirt, female'), c('vest_a', 'torso', null, 'patched hide vest, belt, pouch, male'), c('vest_b', 'torso', null, 'same vest, female'), c('sleeve', 'arm', DYE, 'short tunic sleeve'), c('cuff', 'fore', null, 'rolled linen cuff'),
  c('hips', 'hips', DYE, 'trouser seat'), c('leg_thigh', 'thigh', DYE, 'baggy trouser thigh'), c('leg_shin', 'shin', null, 'linen shin wraps'), c('boot_cuff', 'shin', null, 'worn boot, shaft'), c('boot_foot', 'foot', null, 'worn boot, foot'), c('scarf', 'torso', null, 'rust scarf around the neck')];
const gear = [c('hood', 'head', null, 'leaf hood, open for ears and horns'), c('glove', 'fore', null, 'hide glove'), c('tboot_cuff', 'shin', null, 'tall dark travel boot, shaft'), c('tboot_foot', 'foot', null, 'travel boot, foot'), c('pack', 'pack', null, 'canvas pack with bedroll'), { ...c('straps', 'torso', null, 'pack straps over the chest'), empty: 'b' }];
const FACES = ['calm', 'bright', 'stern', 'gentle', 'sly', 'weary'];
export const HAIR_STYLES = ['tousled', 'cropped', 'swept', 'ponytail', 'long', 'braid', 'bob', 'curly'];
const cloakCells = k => [['behind', 'whole cloak seen from the front, hanging behind the body'], ['front', 'collar and clasp only'], ['back', 'whole cloak seen from behind']].map(([v, note]) => ({ name: `${k}/${v}`, a: [256, 90], scale: S, note }));
const held = (name, a, scale, note) => ({ name: 'held/' + name, a, scale, note });

export const PART_SHEETS = [
  { id: 'ancestry', size: [1536, 1024], cell: 256, cells: both(body), use: 'Body, neutral skin' },
  { id: 'ancestry_02', size: [1536, 512], cell: 256, cells: both(extra), use: 'Beast, demon and dragon features' },
  { id: 'face', size: [1536, 512], cell: 256, cells: [...FACES.map((f, i) => c('face_' + i, 'head', null, f + ': brows, eyes, nose, mouth')), ...FACES.map((f, i) => c('iris_' + i, 'head', 'eyes', f + ': the two irises only'))], use: 'Faces, front view' },
  { id: 'hair', size: [1536, 1024], cell: 256, cells: HAIR_STYLES.flatMap((s, i) => [c(`hair_${i}/f`, 'hair', HAIR, s + ': front'), { ...c(`hair_${i}/behind`, 'hair', HAIR, s + ': part behind the neck'), empty: true }, c(`hair_${i}/b`, 'hair', HAIR, s + ': from behind')]), use: 'Eight hairstyles' },
  { id: 'wardrobe', spare: true, size: [1536, 1024], cell: 256, cells: both(cloth), use: 'Starting clothes' },
  { id: 'wardrobe_02', size: [1536, 1024], cell: 512, cells: [...cloakCells('cloak_moss'), ...cloakCells('cloak_teal')], use: 'Two cloaks' },
  { id: 'wardrobe_03', size: [1536, 512], cell: 256, cells: both(gear), use: 'Hood, gloves, travel boots, pack' },
  { id: 'starter_gear_04', size: [1536, 1024], cell: 512, cells: [held('sword', [256, 400], .122, 'rusty sword, point up'), held('dagger', [256, 380], .07, 'dagger, point up'), held('staff', [256, 290], .19, 'ash staff'), held('bow', [256, 256], .14, 'short bow, string to the right'), held('buckler', [256, 256], .078, 'buckler, face'), held('buckler_back', [256, 256], .078, 'buckler, inside with grip')], use: 'Things in the hand' },
];
/** Trimming of the painted sheets, in cell pixels, done by tools/art.mjs. cut: areas removed, so the next
 *  layer shows instead of a dark opening. fade: [from, to] melts the lower edge into the part below.
 *  These follow the approved paintings: look again if one is repainted. */
export const TRIM = {
  'f/vest_a': { cut: [[[183, 30], [176, 48], [165, 64], [162, 84], [164, 104], [172, 126], [215, 130], [215, 30]]] }, 'f/vest_b': { cut: [[[178, 30], [170, 48], [160, 64], [157, 84], [159, 104], [166, 122], [215, 126], [215, 30]]] },
  'b/vest_a': { cut: [[[186, 30], [181, 48], [171, 64], [168, 80], [169, 94], [173, 108], [215, 112], [215, 30]]] }, 'b/vest_b': { cut: [[[180, 30], [174, 48], [165, 64], [162, 80], [163, 94], [167, 108], [215, 112], [215, 30]]] },
  'f/tunic_a': { cut: [[[172, 20], [172, 46], [166, 62], [166, 84], [170, 112], [215, 116], [215, 28]]] }, 'f/tunic_b': { cut: [[[167, 20], [167, 46], [161, 62], [160, 84], [164, 112], [215, 116], [215, 28]]] },
  'f/sleeve': { cut: [[[90, 134], [101, 131], [120, 133], [140, 140], [153, 148], [170, 152], [170, 180], [90, 180]]] }, 'b/sleeve': { cut: [[[90, 134], [101, 131], [120, 133], [140, 140], [153, 148], [170, 152], [170, 180], [90, 180]]] },
  'f/cuff': { cut: [[[90, 83], [104, 83], [116, 86], [128, 87], [140, 86], [152, 83], [170, 83], [170, 130], [90, 130]]] }, 'b/cuff': { cut: [[[90, 83], [104, 83], [116, 86], [128, 87], [140, 86], [152, 83], [170, 83], [170, 130], [90, 130]]] },
  'f/boot_cuff': { fade: [156, 176] }, 'b/boot_cuff': { fade: [156, 176] },
};
export const PARTS = {};
for (const s of PART_SHEETS) s.cells.forEach((q, i) => { const n = s.size[0] / s.cell; PARTS[q.name] = { ...q, art: s.id, rect: [i % n * s.cell, Math.floor(i / n) * s.cell, s.cell, s.cell] }; });
