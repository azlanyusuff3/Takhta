import { smooth, lerp } from './math.js';

/** Any text or number becomes a 32-bit seed. */
export function seedOf(text) {
  const s = String(text); let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0;
}
/** Stateless hash of (seed, x, y, salt) in [0, 1). World generation uses only this. */
export function hash(seed, x, y = 0, salt = 0) {
  let h = seed ^ Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(salt | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise1(seed, x, salt) {
  const i = Math.floor(x); return lerp(hash(seed, i, 0, salt), hash(seed, i + 1, 0, salt), smooth(x - i));
}
export function noise2(seed, x, y, salt) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  return lerp(lerp(hash(seed, i, j, salt), hash(seed, i + 1, j, salt), u), lerp(hash(seed, i, j + 1, salt), hash(seed, i + 1, j + 1, salt), u), v);
}
/** Saved random stream. Each system rolls on its own named stream, so adding
 *  a system later never shifts the results of the existing ones. */
export function roll(world, stream) {
  const n = world.rolls[stream] = (world.rolls[stream] || 0) + 1;
  return hash(world.seed, n, 0, seedOf(stream));
}
