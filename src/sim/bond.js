// Who walks with the player, and how well people know them.
import { COMPANIONS, MOST } from '../data/dungeon.js';
export const bandOf = w => Object.values(w.factions).find(f => f.kind === 'band') || null;
export const follows = (w, person) => { for (const k in w.factions) { const f = w.factions[k]; if (f.kind === 'band') return f.members.includes(person); } return false; };
export const bondOf = p => p.bond || 0;
export function bond(w, person, n) { const p = w.people[person]; if (p.who) p.bond = Math.max(0, Math.min(100, bondOf(p) + n)); }
/** '' if this resident would come along now, otherwise why not; null for people who never travel. */
export function unwilling(w, person) {
  const p = w.people[person], C = COMPANIONS[p.who], b = bandOf(w); if (!C) return null; if (C.member && !p.guild) return null; if (b?.members.includes(person)) return 'with_you'; if (p.hurtUntil > w.clock.tick) return 'hurt'; if (b?.trip) return 'on_trip'; if (b && b.members.length >= MOST) return 'band_full';
  if (Object.values(w.factions).some(f => f.kind === 'party' && f.quest && f.members.includes(person))) return 'on_job'; return bondOf(p) < C.bond ? 'stranger' : '';
}
