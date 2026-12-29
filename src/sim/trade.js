// Prices. Worked out from the item and the two people, never stored.
import { ITEMS } from '../data/items.js';
import { TITLES } from '../data/guild.js';
import { attributes } from './person.js';

const charm = p => Math.max(-.12, Math.min(.12, (attributes(p).cha - 5) * .03)) + (p.talent === 'merchant' ? .1 : 0) + (TITLES[p.guild?.title]?.charm || 0);
/** What one piece costs, and what a shop pays for one. A shop never pays as much as it asks. */
export const buyPrice = (p, i) => Math.max(ITEMS[i.kind].worth, Math.ceil(ITEMS[i.kind].worth * (1.3 - charm(p))));
export const sellPrice = (p, i) => { const v = ITEMS[i.kind].worth; return v < 1 ? 0 : v === 1 ? (i.n > 0 ? 1 : 0) : Math.min(v - 1, Math.max(1, Math.floor(v * (.55 + charm(p))))); };
export const wants = (h, i) => ITEMS[i.kind].worth > 0 && i.kind !== 'coins' && (h.kind.buys === 'all' || h.kind.buys === 'metal' && ['sword_rusty', 'dagger', 'buckler', 'hammer', 'ring_brass', 'iron_ore', 'iron_bar', 'stone', 'pick', 'hatchet', 'sword_iron', 'dagger_iron', 'shield_iron'].includes(i.kind));
