// Puts a person together, layer by layer, and keeps the result until something about them changes.
import { ANCESTRIES, DYES, EYES, HAIRS, SKINS } from '../data/people.js';
import { ITEMS } from '../data/items.js';
import { PARTS } from '../data/parts.js';
import { pose } from '../data/rig.js';
import { image, isArt, sprite } from './assets.js';
import { READY } from '../data/art-ready.js';
import { INK, oval, shape } from './placeholders.js';

export const FIGURE = { x: -62, y: -134, w: 124, h: 160 };   // around the feet, in logical pixels
const LINEN = '#d9ccb0', cache = new Map(), tinted = new Map(), LIMIT = 220;
const has = id => !!image(id);

/* ---- parts ---- */
function cell(name, tint) {
  const p = PARTS[name], im = image(p.art); if (!im) return null; const k = READY[p.art].k, [x, y, w, h] = p.rect.map(v => v * k); if (!tint) return { im, x, y, w, h, k };
  const key = name + tint; let c = tinted.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, x, y, w, h, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = PARTS[name].tint === 'skin' ? .4 : .12; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(im, x, y, w, h, 0, 0, w, h); if (tinted.size > 160) tinted.delete(tinted.keys().next().value); tinted.set(key, c); }
  return { im: c, x: 0, y: 0, w, h, k };
}
/** Draws part `name` with its joint a on (0, 0) of the current transform. */
function stamp(g, name, tint) {
  const p = PARTS[name], q = cell(name, tint); if (q) g.drawImage(q.im, q.x, q.y, q.w, q.h, -p.a[0] * p.scale, -p.a[1] * p.scale, p.rect[2] * p.scale, p.rect[3] * p.scale); else rough(g, name, tint);
}

/** The whole figure. spec: { ancestry, look, wear: { slot: 'kind' or 'kind:dye' } }. frame: 0 to 7 walking, 8 standing. */
function compose(g, spec, dir, frame) {
  const { look, wear } = spec, A = ANCESTRIES[spec.ancestry], P = pose(dir, frame === 8 ? 'stand' : frame / 2), flip = dir.endsWith('E') ? -1 : 1, v = P.front ? 'f/' : 'b/', m = ([x, y]) => [(x - 128) / 2, (y - 224) / 2];
  const sex = look.body ? '_b' : '_a', skin = SKINS[look.skin], hair = HAIRS[look.tint], worn = s => wear[s]?.split(':')[0], dye = s => DYES[+(wear[s]?.split(':')[1] ?? 0)], part = s => worn(s) && ITEMS[worn(s)].wear;
  g.scale(A.size, A.size);
  const at = (name, j, tint, turn = 0, mirror = flip) => { g.save(); g.translate(...m(j)); g.rotate(turn); g.scale(mirror, 1); stamp(g, name, tint); g.restore(); };
  const limb = (name, j, k, tint, wide = 1, long = 1) => { const [x, y] = m(j), [X, Y] = m(k), p = PARTS[v + name], len = Math.hypot(X - x, Y - y), full = (p.b[1] - p.a[1]) * p.scale; g.save(); g.translate(x, y); g.rotate(Math.atan2(Y - y, X - x) - Math.PI / 2); g.scale(flip * wide, Math.max(.7, Math.min(1.2, len / full)) * long); stamp(g, v + name, tint); g.restore(); };
  const far = P.side[1] > 0 ? P.left : P.right, near = far === P.left ? P.right : P.left;
  const boots = part('boots'), legs = part('legs'), top = part('torso'), cloak = part('back'), hood = part('head') === 'hood';
  /** Draws again only what shows above a boot's opening, so the leg goes into the boot instead of behind it. */
  const above = (j, k, rim, draw, inner = 0) => { const T = g.getTransform(), [x, y] = m(j), [X, Y] = m(k); g.save(); g.translate(x, y); g.rotate(Math.atan2(Y - y, X - x) - Math.PI / 2); g.beginPath(); inner ? (g.rect(inner > 0 ? -60 : -1.5, rim, 61.5, 90), g.rect(-60, 14, 120, 90)) : g.rect(-60, -90, 120, 90 + rim); g.setTransform(T); g.clip(); draw(); g.restore(); };
  const leg = s => {
    const wraps = () => legs && limb('leg_shin', s.knee, s.ankle, undefined, 1.16), trousers = () => limb('leg_thigh', s.hip, s.knee, legs ? DYES[6] : LINEN, 1.14, 1.1), tall = boots === 'boots_travel', b = tall ? 'tboot' : 'boot';
    const foot = (name, tint) => at(v + name, s.ankle, tint, flip * (s.lift * .03 + (P.front ? 0 : .34)));
    limb('thigh', s.hip, s.knee, skin); limb('shin', s.knee, s.ankle, skin); foot('foot', skin); wraps(); if (tall) trousers();
    if (boots) { foot(b + '_foot'); limb(b + '_cuff', s.knee, s.ankle, undefined, tall ? 1 : 1.16, tall ? 1 : 1.04); above(s.knee, s.ankle, tall ? 1.4 : 10, () => { limb('shin', s.knee, s.ankle, skin); wraps(); if (tall) trousers(); }); }
    if (!tall) trousers();   // baggy knees fall over the wraps
  };
  const inHand = s => {   // the right hand holds the main thing; a bow goes in the left
    const main = worn('main') && ITEMS[worn('main')].hold, off = worn('off') && ITEMS[worn('off')].hold, h = s === P.right ? (main === 'bow' ? null : main) : main === 'bow' ? 'bow' : off; if (!h) return;
    if (h === 'buckler') at('held/' + (P.front === (s.hand[1] >= P.pelvis[1] - 14) ? 'buckler' : 'buckler_back'), s.hand); else at('held/' + h, s.hand, undefined, h === 'staff' || h === 'bow' ? flip * -.06 : flip * -2.05);
  };
  const sleeve = s => { limb('sleeve', s.shoulder, s.elbow, top ? dye('torso') : LINEN, 1.1, 1.02); };
  /** Hand first, then each layer over the end of the one below it. The near sleeve goes under the vest at the shoulder and over it further down. */
  const arm = (s, body = true) => { inHand(s); if (!body) return; if (s !== near) limb('arm', s.shoulder, s.elbow, skin, .9); limb('fore', s.elbow, s.hand, skin, .94); if (part('hands')) limb('glove', s.elbow, s.hand); if (top) limb('cuff', s.elbow, s.hand, undefined, 1.12, 1.1); if (s === near) above(s.shoulder, s.elbow, 7.5, () => sleeve(s), P.neck[0] > s.shoulder[0] ? 1 : -1); else sleeve(s); };
  const trunk = () => { limb('torso' + sex, P.neck, P.pelvis, skin, .9); at(v + 'hips', P.pelvis, legs ? DYES[6] : LINEN); limb('arm', near.shoulder, near.elbow, skin, .9); sleeve(near); limb('tunic' + sex, P.neck, P.pelvis, top ? dye('torso') : LINEN); if (top) limb('vest' + sex, P.neck, P.pelvis); };
  const neck = [P.neck[0], P.neck[1] + 4], tail = () => A.tail && at(v + 'tail_' + A.tail, P.pelvis, A.tail === 'beast' ? hair : undefined), swing = frame === 8 ? 0 : Math.sin(frame * Math.PI / 2) * .035;
  const onHead = (name, tint) => { g.save(); g.translate(...m(neck)); g.scale(flip * .91, .91); stamp(g, name, tint); g.restore(); };
  const ears = () => onHead(v + 'ear_' + A.ears, A.ears === 'beast' ? hair : skin);
  const head = () => {
    // the chin rests in the scarf: the scarf goes on first, then the head without its neck
    if (top) { at(v + 'scarf', P.neck); const [x, y] = m(neck); g.save(); g.beginPath(); g.rect(x - 40, y - 60, 80, 50); g.ellipse(x - flip * .6, y - 10.5, 9.6, 9.9, 0, 0, 7); g.clip(); onHead(v + 'head', skin); g.restore(); } else onHead(v + 'head', skin);
    if (P.front) { onHead('face_' + look.face); onHead('iris_' + look.face, EYES[look.eyes]); if (A.beard && !look.body) onHead('f/beard', hair); }
    ears(); if (P.front || !hood) onHead(`hair_${look.hair}/${P.front ? 'f' : 'b'}`, hair); if (hood) onHead(v + 'hood'); if (A.ears === 'elf' || A.ears === 'beast') ears(); if (A.horns) onHead(v + 'horn_' + A.horns);
  };
  const painted = usePainted(spec);
  if (P.front) { if (cloak) at(cloak + '/behind', neck, undefined, swing); if (part('pack')) at('f/pack', neck); }
  if (painted) {   // the approved whole figure stands in until the parts are painted
    arm(far, false); const q = sprite(`traveller_walk/${dir}/${frame === 8 ? 4 : frame >> 1}`, 3); g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, q.x, q.y, q.w, q.h);
  } else {
    if (P.front) { tail(); if (!hood) onHead(`hair_${look.hair}/behind`, hair); } arm(far); leg(far); leg(near); trunk(); if (P.front) head();
  }
  if (P.front) { if (part('pack')) limb('straps', neck, P.pelvis); if (cloak) at(cloak + '/front', neck); arm(near, !painted); }
  else { arm(near, !painted); if (!painted) tail(); if (cloak) at(cloak + '/back', neck, undefined, swing); if (part('pack')) at('b/pack', neck); if (!painted) head(); else if (cloak || part('pack')) paintedHead(g, dir, frame); }
}
const PLAIN = JSON.stringify({ body: 0, skin: 0, face: 0, eyes: 0, hair: 0, tint: 0, dye: 0 });
/** True while the starting traveller, dressed as painted, looks better as the finished picture than as rough parts. */
export function usePainted({ ancestry, look, wear }) {
  return !(has('ancestry') && has('hair') && has('wardrobe') && has('face')) && isArt('traveller_walk/SW/0') && isArt('traveller_walk/SW/4') && ancestry === 'human' && JSON.stringify({ body: look.body, skin: look.skin, face: look.face, eyes: look.eyes, hair: look.hair, tint: look.tint, dye: 0 }) === PLAIN && wear.torso === 'tunic_worn:0' && wear.legs === 'trousers_patched' && wear.boots === 'boots_worn' && !wear.head && !wear.hands;
}
function paintedHead(g, dir, frame) { const q = sprite(`traveller_walk/${dir}/${frame === 8 ? 4 : frame >> 1}`, 3), k = q.sh / q.h, cut = -q.y - 73; g.drawImage(q.image, q.sx, q.sy, q.sw, cut * k, q.x, q.y, q.w, cut); }

/** A ready picture of the figure, FIGURE.w by FIGURE.h logical pixels. */
export function figure(spec, dir, frame, px) {
  const q = px <= 1 ? 1 : px <= 2 ? 2 : px <= 3 ? 3 : 4, l = spec.look, key = [spec.ancestry, l.body, l.skin, l.face, l.eyes, l.hair, l.tint, JSON.stringify(spec.wear), dir, frame, q].join(); let c = cache.get(key);
  if (c) { cache.delete(key); cache.set(key, c); return c; }
  c = document.createElement('canvas'); c.width = FIGURE.w * q; c.height = FIGURE.h * q; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.scale(q, q); g.translate(-FIGURE.x, -FIGURE.y); g.lineJoin = g.lineCap = 'round'; compose(g, spec, dir, frame);
  cache.set(key, c); if (cache.size > LIMIT) cache.delete(cache.keys().next().value); return c;
}

/* ---- rough shapes in the same places, until each sheet is painted ---- */
const tube = (g, len, w0, w1, col) => shape(g, [[-w0, -2], [w0, -2], [w1, len + 1], [-w1, len + 1]], col, 1.1);
const L = { thigh: 22.5, shin: 19, arm: 12.6, fore: 12.2, torso: 28 }, H = -10.5;   // H: middle of the head above the neck
const CLOAK = { cloak_moss: '#6f8f45', cloak_teal: '#2f7a7c' };
export function rough(g, name, tint) {
  const [v, n] = name.includes('/') ? name.split('/') : ['', name], back = v === 'b', col = tint || '#999', w = n.endsWith('_b') ? 7.6 : 9;
  if (name.startsWith('hair_')) return hairs(g, +name[5], n, col);
  if (name.startsWith('cloak')) { const k = CLOAK[v]; if (n === 'front') { oval(g, 0, 2, 9, 4, k, 1.1); oval(g, -1, 4, 2, 2, '#d8a840', .8); } else shape(g, [[-6, -1], [6, -1], [15, 34], [17, 58], [6, 62], [-5, 60], [-17, 57], [-14, 34]], k, 1.2); return; }
  switch (n) {
    case 'head': oval(g, 0, H, 9.3, 10.2, col, 1.2); break;
    case 'torso_a': case 'torso_b': shape(g, [[-w, 4], [w, 4], [w - 2, L.torso], [2 - w, L.torso]], col, 1.1); break;
    case 'arm': tube(g, L.arm, 2.8, 2.4, col); break; case 'fore': tube(g, L.fore, 2.4, 2, col); oval(g, 0, L.fore + 1, 2.8, 3, col, 1.1); break;
    case 'thigh': tube(g, L.thigh, 4, 3.2, col); break; case 'shin': tube(g, L.shin, 3.2, 2.2, col); break; case 'foot': oval(g, -2.5, 3, 5.5, 2.8, col, 1.1); break;
    case 'ear_human': oval(g, back ? -9 : 8.4, H + 1, 2, 2.8, col, 1); break;
    case 'ear_half': case 'ear_elf': { const e = n === 'ear_elf' ? 10 : 5; shape(g, [[7, H - 1], [8 + e, H - 4 - e * .3], [8, H + 4]], col, 1); if (back) shape(g, [[-7, H - 1], [-8 - e, H - 4 - e * .3], [-8, H + 4]], col, 1); break; }
    case 'ear_beast': for (const s of [-1, 1]) shape(g, [[s * 3, H - 8], [s * 8, H - 18], [s * 9, H - 5]], col, 1.1); break;
    case 'horn_demon': for (const s of [-1, 1]) shape(g, [[s * 4, H - 8], [s * 11, H - 13], [s * 8, H - 20], [s * 14, H - 12], [s * 8, H - 5]], '#4a3a44', 1); break;
    case 'horn_dragon': for (const s of [-1, 1]) shape(g, [[s * 5, H - 7], [s * 15, H - 13], [s * 19, H - 19], [s * 16, H - 9], [s * 8, H - 3]], '#d8c9a4', 1); break;
    case 'beard': shape(g, [[-9, H + 3], [7, H + 3], [5, H + 14], [-1, H + 21], [-7, H + 13]], col, 1.1); break;
    case 'tail_beast': oval(g, 13, 9, 12, 5, col, 1.1); break; case 'tail_demon': g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(20, 4, 16, 20); g.lineWidth = 2.4; g.strokeStyle = '#6a3b48'; g.stroke(); shape(g, [[12, 18], [20, 19], [15, 27]], '#6a3b48', 1); break; case 'tail_dragon': shape(g, [[-3, -4], [10, 2], [24, 22], [12, 14], [-3, 6]], '#8a5a4a', 1.1); break;
    case 'tunic_a': case 'tunic_b': shape(g, [[-w - 1, 3], [w + 1, 3], [w - .5, 21], [w + 2.5, 39], [-w - 2.5, 39], [.5 - w, 21]], col, 1.2); break; case 'vest_a': case 'vest_b': shape(g, [[-w, 3.4], [w, 3.4], [w - 1, 21], [w + 1, 32], [-w - 1, 32], [1 - w, 21]], '#86603f', 1.1); shape(g, [[1 - w, 21], [w - 1, 21], [w - 1, 24], [1 - w, 24]], '#4a3527', 0); break;
    case 'sleeve': tube(g, L.arm - 1, 4, 4, col); break; case 'cuff': tube(g, 5, 3.2, 3, '#e8dcc4'); break; case 'hips': shape(g, [[-9, -6], [9, -6], [9, 5], [-9, 5]], col, 1.1); break; case 'leg_thigh': tube(g, L.thigh + 1, 5.4, 5, col); break; case 'leg_shin': tube(g, L.shin - 2, 4, 3, '#d9c9a8'); break;
    case 'boot_cuff': shape(g, [[-3.6, 10], [3.6, 10], [3.2, L.shin + 1], [-3.2, L.shin + 1]], '#7a5136', 1.1); break; case 'boot_foot': oval(g, -2.5, 2.6, 6.4, 3.4, '#7a5136', 1.1); break; case 'scarf': oval(g, 0, 1.6, 8, 4, '#a4482f', 1.1); break;
    case 'hood': g.beginPath(); g.ellipse(0, H - 1, 12.5, 13, 0, 0, 7); if (!back) g.ellipse(-1.5, H + 2, 8, 9.4, 0, 0, 7, true); g.fillStyle = '#6f8f45'; g.fill('evenodd'); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); break;
    case 'glove': tube(g, L.fore, 3, 2.8, '#8a6242'); oval(g, 0, L.fore + 1, 3.3, 3.5, '#8a6242', 1.1); break; case 'tboot_cuff': shape(g, [[-4.6, 0], [4.6, 0], [3.6, L.shin + 1], [-3.6, L.shin + 1]], '#3f3230', 1.1); break; case 'tboot_foot': oval(g, -2.8, 2.6, 7, 3.6, '#3f3230', 1.1); break;
    case 'pack': shape(g, [[-10, 6], [10, 6], [11, 29], [-11, 29]], '#9a7a50', 1.2); oval(g, 0, 5, 13, 4.6, '#cbb58e', 1.2); break; case 'straps': for (const s of [-6, 6]) shape(g, [[s - 1.3, 4], [s + 1.3, 4], [s + 1.3, 20], [s - 1.3, 20]], '#5e4128', .8); break;
    case 'sword': shape(g, [[-2, -5], [-2, -40], [0, -45], [2, -40], [2, -5]], '#b9b2a4', 1); shape(g, [[-6, -5], [6, -5], [6, -2.6], [-6, -2.6]], '#a07a3c', 1); shape(g, [[-1.4, -2.6], [1.4, -2.6], [1.4, 5], [-1.4, 5]], '#6b4630', .8); break; case 'dagger': shape(g, [[-1.8, -3], [0, -20], [1.8, -3]], '#c4c0b8', 1); shape(g, [[-4, -3], [4, -3], [4, -1], [-4, -1]], '#a07a3c', .8); break;
    case 'staff': shape(g, [[-1.6, 38], [-1.8, -44], [1.8, -44], [1.6, 38]], '#a57d52', 1); oval(g, 0, -46, 4, 4, '#7ab8b4', 1); break; case 'bow': g.lineWidth = 2.6; g.strokeStyle = '#8a5a34'; g.beginPath(); g.moveTo(8, -29); g.quadraticCurveTo(-9, 0, 8, 29); g.stroke(); g.lineWidth = .7; g.beginPath(); g.moveTo(8, -29); g.lineTo(8, 29); g.stroke(); break;
    case 'buckler': case 'buckler_back': oval(g, 0, 0, 12, 12.5, n === 'buckler' ? '#8a7a6a' : '#6b4630', 1.3); if (n === 'buckler') oval(g, 0, 0, 3.8, 3.8, '#c79a4a', 1); break;
    default: if (n.startsWith('face_')) { const i = +n[5], b = [0, -.6, .8, -.3, .5, .3][i]; g.strokeStyle = INK; g.lineWidth = 1; for (const x of [-6, 1]) { g.beginPath(); g.moveTo(x - 1.8, H - 2.2 + b * (x < 0 ? 0 : 1)); g.lineTo(x + 1.8, H - 2.2 + b * (x < 0 ? 1 : 0)); g.stroke(); oval(g, x, H + 1.4, 1.7, 1.9 - i % 3 * .3, '#fff', .7); } g.beginPath(); g.arc(-2.6, H + 5 + (i === 2 || i === 5 ? 2.4 : 0), 2, i === 2 || i === 5 ? 3.6 : .4, i === 2 || i === 5 ? 5.8 : 2.7); g.stroke(); }
      else if (n.startsWith('iris_')) for (const x of [-6.4, .6]) oval(g, x, H + 1.6, 1.1, 1.3, col, 0);
  }
}
/** Crown, then what each style adds. */
function hairs(g, i, side, col) {
  const cap = () => { g.beginPath(); if (side === 'b') g.ellipse(0, H - .5, 10.6, 11.2, 0, 0, 7); else { g.ellipse(.6, H - 1, 10.6, 11.6, 0, Math.PI * .97, Math.PI * 2.15); g.lineTo(6, H - 3); g.lineTo(-3, H - 5.5); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 1.1; g.strokeStyle = INK; g.stroke(); };
  const fall = (w, len) => shape(g, [[-w, H], [w, H], [w - .5, H + len], [0, H + len + 3], [.5 - w, H + len]], col, 1.1);
  if (side === 'behind') { if (i === 4) fall(11, 28); if (i === 6) fall(11.4, 14); if (i === 3) oval(g, 12, H + 6, 4, 11, col, 1.1); if (i === 7) oval(g, 0, H + 2, 13.5, 12, col, 1.1); return; }
  if (side === 'b' && (i === 4 || i === 6)) fall(i === 4 ? 10.6 : 11, i === 4 ? 28 : 14); cap();
  if (i === 0) for (const [x, y] of [[-8, -8], [-2, -12], [5, -11], [9, -5]]) shape(g, [[x - 3, H + y + 3], [x + (x < 0 ? -2 : 2), H + y - 2], [x + 4, H + y + 3]], col, .9);
  if (i === 2) shape(g, [[-10, H - 4], [-6, H - 13.4], [8, H - 13], [4, H - 7]], col, 1); if (i === 3 && side === 'b') oval(g, 0, H + 12, 4, 14, col, 1.1); if (i === 5) for (let k = 0; k < 4; k++) oval(g, side === 'b' ? 0 : 9, H + 6 + k * 6, 3.4, 3.8, col, 1); if (i === 7) for (const a of [3.4, 4, 4.7, 5.4, 6]) oval(g, Math.cos(a) * 10, H + Math.sin(a) * 10, 4.4, 4.4, col, .9);
}
