// What a person is worth, carries and can lift: always worked out, never stored twice.
import { ANCESTRIES, ATTRS, CLASSES, TALENTS, TRAITS } from '../data/people.js';
import { ITEMS, ROOM, SLOTS } from '../data/items.js';

export function attributes(p) {
  const a = {}; for (const k of ATTRS) a[k] = 5 + (ANCESTRIES[p.ancestry].mod[k] || 0) + (TRAITS[p.trait] === k ? 1 : 0) + (CLASSES[p.cls].mod === k ? 1 : 0); return a;
}
/** Every item has exactly one place: with a person (worn if it has a slot) or on the ground. */
export const itemsOf = (w, person) => Object.values(w.items).filter(i => i.at.person === person);
export const wornBy = (w, person) => { const r = {}; for (const i of itemsOf(w, person)) if (i.at.slot) r[i.at.slot] = i; return r; };
export function load(w, person) {
  const p = w.people[person], own = itemsOf(w, person); let kg = 0, used = 0, room = ROOM + (TALENTS[p.talent].room || 0);
  for (const i of own) { kg += ITEMS[i.kind].kg * i.n; if (!i.at.slot) used++; else room += ITEMS[i.kind].room || 0; }
  const limit = 10 + attributes(p).str * 3; return { kg: Math.round(kg * 10) / 10, limit, used, room, over: kg > limit };
}
/** Walking pace against the ordinary 1. */
export const pace = (w, person) => (1 + (attributes(w.people[person]).agi - 5) * .02) * (load(w, person).over ? .6 : 1);
/** What is worn, for drawing: small and comparable. */
export const wearOf = (w, person) => { const r = {}, worn = wornBy(w, person); for (const s of SLOTS) if (worn[s]) r[s] = worn[s].dye === undefined ? worn[s].kind : worn[s].kind + ':' + worn[s].dye; return r; };
