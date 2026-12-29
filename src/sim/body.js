// What a body can take and do: always worked out from the person, their gear and their level.
import { BEASTS, EVOLVE, HIDDEN, PATHS, levelOf } from '../data/combat.js';
import { ITEMS } from '../data/items.js';
import { CLASSES } from '../data/people.js';
import { FINE } from '../data/craft.js';
import { LESSON, TITLES } from '../data/guild.js';
import { RESIDENT } from '../data/village.js';
import { attributes, wornBy } from './person.js';

/** A body in the world. hp, sp, mp: life, stamina, mana. cd: when things may be used again. fx: states and when they end. move: the attack or dodge under way. next: an ability asked for meanwhile. */
export const body = (x, y, more) => ({ x, y, dir: 'SW', step: 0, moving: false, order: null, pose: null, hp: 0, sp: 0, mp: 0, cd: {}, fx: {}, move: null, next: null, foe: null, auto: false, via: null, hurt: 0, ...more });
export const levelOfActor = (w, a) => a.beast ? a.lv : levelOf(w.people[a.person].xp);
/** The most this body can have, and how hard it is to hurt. Remembered until belongings or level change. */
export function vitals(w, sim, a) {
  const old = sim.vital[a.id]; if (old) return old; if (a.beast) { const B = BEASTS[a.beast]; return sim.vital[a.id] = { hp: Math.round(B.hp * (1 + .22 * (a.lv - 1)) * (a.boss ? 2.6 : 1) * (a.might || 1)), sp: 100, mp: 100, guard: 0, at: null, lv: a.lv }; }
  const p = w.people[a.person], at = attributes(p), lv = levelOf(p.xp); let guard = 0, edge = 1; for (const [slot, i] of Object.entries(wornBy(w, a.person))) { guard += (ITEMS[i.kind].guard || 0) + (i.fine && slot !== 'main' ? FINE.guard : 0); if (slot === 'main') edge = (ITEMS[i.kind].power || 1) * (i.fine ? FINE.power : 1); } if (p.guild?.sponsor === 'borin') guard += 2;
  return sim.vital[a.id] = { hp: 30 + at.vit * 7 + (lv - 1) * 6 + 3 * Object.keys(p.deeds).length, sp: 50 + at.agi * 4 + at.vit * 2 + (lv - 1) * 2, mp: 14 + at.mind * 4 + at.will * 3 + (lv - 1) * 3 + (TITLES[p.guild?.title]?.mp || 0), guard, at, lv, edge };
}
export function gripOf(w, a) {
  if (a.beast) return null; const p = w.people[a.person], main = wornBy(w, a.person).main?.kind || (p.who && (RESIDENT[p.who].tool || CLASSES[p.cls].main)), hold = main ? ITEMS[main].hold : 'fist'; return hold === 'staff' && p.cls === 'monk' ? 'pole' : hold;
}
/** Abilities this person has now, in button order. */
export function skillsOf(p) { const [first, second, third] = PATHS[p.cls], lv = levelOf(p.xp), l = first.filter(([, n]) => lv >= n).map(([k]) => k); if (p.stage > 0) l.push(second); if (p.stage > 1) l.push(third); if (p.secret) l.push(HIDDEN[p.secret].ability); for (const k of ['dart', 'ward']) if (p.lessons >= LESSON[k]) l.push(k); return l; }
/** Skill Evolution: only the most used abilities, and never more than two. */
export const evolved = p => p.talent !== 'evolution' ? [] : Object.entries(p.uses).filter(([, n]) => n >= EVOLVE.uses).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, EVOLVE.most).map(([k]) => k);
/** For new worlds and old saves: everybody rested. */
export const rested = (w, a) => { const v = vitals(w, { vital: {} }, a); a.hp = v.hp; a.sp = v.sp; a.mp = v.mp; return a; };
/** What fighting leaves on a person. */
export const novice = (more = {}) => ({ xp: 0, stage: 0, secret: null, uses: {}, deeds: {}, beaten: {}, wins: 0, spar: {}, ...more });
