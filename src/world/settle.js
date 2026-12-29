// Puts the first hamlet, its people and their goods into a world, once: for a new world, or when an older save is opened.
import { BUILDINGS, RESIDENTS } from '../data/village.js';
import { DAY_TICKS, readClock } from '../core/clock.js';
import { ITEMS } from '../data/items.js';
import { DEFAULT_LOOK } from '../data/people.js';
import { schedule } from '../sim/events.js';
import { spotOf, take } from '../sim/places.js';
import { planOf } from '../sim/routine.js';
import { xpFor } from '../data/combat.js';
import { body, novice, rested } from '../sim/body.js';
import { hamletOf } from './hamlet.js';
import { Land, ROOM_Y } from './land.js';
import { addItem, newId } from './world.js';

/** Adds whatever is missing, so an older hamlet simply grows. */
export function settle(w) {
  const at = {}, old = Object.values(w.places), known = new Set(Object.values(w.people).map(p => p.who)), fresh = []; hamletOf(w.seed).plots.forEach((p, slot) => { const was = old.find(o => o.key === p.key); if (was) { at[p.key] = was.id; return; } const id = newId(w, 'h'); at[p.key] = id; w.places[id] = { id, ...p, slot, gold: BUILDINGS[p.kind].till || 0 }; fresh.push(w.places[id]); });
  for (const r of RESIDENTS) {
    if (r.keeps && known.has(r.key)) w.places[at[r.keeps]].keeper = Object.values(w.people).find(p => p.who === r.key).id; if (known.has(r.key)) continue;
    const person = newId(w, 'p'), actor = newId(w, 'a'), h = w.places[at[r.home]];
    w.people[person] = { id: person, who: r.key, name: r.key[0].toUpperCase() + r.key.slice(1), actor, ancestry: r.ancestry, origin: 'commoner', cls: r.cls, trait: r.trait, talent: 'crafting', look: { ...DEFAULT_LOOK, ...r.look, dye: Math.min(5, r.wear[1]) }, rank: 'F', gold: 20, home: h.id, bed: r.bed, ...novice({ xp: xpFor(r.level) }) };
    w.actors[actor] = rested(w, body(h.x + h.w / 2, h.y + h.d + .55, { id: actor, person }));
    if (r.keeps) w.places[at[r.keeps]].keeper = person; addItem(w, r.wear[0], { person, slot: 'torso' }, 1, r.wear[1]); addItem(w, 'trousers_patched', { person, slot: 'legs' }); addItem(w, 'boots_worn', { person, slot: 'boots' });
  }
  const land = new Land(w); for (const p of Object.values(w.people)) if (p.who && !known.has(p.who)) { const [, key, name] = planOf(p.who, w.clock.tick), s = spotOf(land, key && land.houses.find(h => h.place.key === key), name), a = w.actors[p.actor]; a.x = s.x; a.y = s.y; take(a, s); }   // everybody is already where the hour wants them
  for (const p of fresh) for (const [kind, n] of Object.entries(BUILDINGS[p.kind].stock || {})) stockUp(w, p, kind, n);
  const t = readClock(w.clock.tick).t; if (!old.length) schedule(w, ((6 / 24 - t + 1) % 1 || 1) * DAY_TICKS, 'morning', {}); return at;
}
/** Food and drink lie in one pile, everything else piece by piece. */
export function stockUp(w, place, kind, n) {
  const heap = !!ITEMS[kind].stack, pile = heap && Object.values(w.items).find(i => i.at.place === place.id && i.kind === kind); if (pile) { pile.n += n; return; }
  if (heap) addItem(w, kind, { place: place.id }, n); else for (let i = 0; i < n; i++) addItem(w, kind, { place: place.id }, 1, DYED.has(kind) ? (place.slot + i * 3 + w.nextId) % 6 : undefined);
}
const DYED = new Set(['tunic_worn', 'shirt_linen', 'dress_linen']);
/** Older saves: nobody and nothing may end up inside a new wall. */
export function makeRoom(w) {
  const land = new Land(w), move = o => { if (land.free(o.x, o.y)) return; for (let r = .5; r < 12; r += .5) for (let i = 0; i < 16; i++) { const x = o.x + r * SPIRAL[i][0], y = o.y + r * SPIRAL[i][1]; if (land.free(x, y) && !land.onBridge(x, y)) { o.x = x; o.y = y; return; } } };
  for (const a of Object.values(w.actors)) if (a.person && a.y < ROOM_Y - 8) move(a); for (const i of Object.values(w.items)) if (i.at.x !== undefined) move(i.at);
}
const SPIRAL = [[1, 0], [.92, .38], [.71, .71], [.38, .92], [0, 1], [-.38, .92], [-.71, .71], [-.92, .38], [-1, 0], [-.92, -.38], [-.71, -.71], [-.38, -.92], [0, -1], [.38, -.92], [.71, -.71], [.92, -.38]];
