// The untouched land: a pure function of (seed, x, y). Nothing here is saved.
// Tile units. +x runs down-right on screen, +y runs down-left.
import { hash, noise1, noise2 } from '../core/rng.js';
import { lerp, smooth, dist } from '../core/math.js';
import { hamletGround } from './hamlet.js';

export const CHUNK = 16;
const BAND = 48;     // distance between streams
const SEG = 40;      // one bridge per stream in every segment of this length
export const BRIDGE = { w: 2, l: 5 };
export const chunkOf = v => Math.floor(v / CHUNK);
export const chunkKey = (cx, cy) => cx + ',' + cy;

export function bridgeAt(seed, k, j) {
  const x = SEG * j + 12 + Math.floor(hash(seed, j, k, 11) * 17);
  const y = Math.floor(BAND * k + (noise1(seed, x / 13, 100 + k) - .5) * 14) + .5;
  return { id: `b:${k}:${j}`, k, j, x, y, x0: x - 1, x1: x + 1, y0: y - BRIDGE.l / 2, y1: y + BRIDGE.l / 2 };
}
export const nearestBridge = (seed, x, y) => bridgeAt(seed, Math.round(y / BAND), Math.floor(x / SEG));

/** Centre line and half width of stream k at x. It runs straight under a bridge. */
export function streamAt(seed, k, x) {
  const b = bridgeAt(seed, k, Math.floor(x / SEG)), w = smooth((Math.abs(x - b.x) - 1.6) / 4);
  return { y: lerp(b.y, BAND * k + (noise1(seed, x / 13, 100 + k) - .5) * 14, w), h: 1.05 + noise1(seed, x / 5, 200 + k) * .5 };
}
/** Signed distance (along y) to the water's edge: negative means in the water. */
export function shore(seed, x, y) {
  const s = streamAt(seed, Math.round(y / BAND), x); return Math.abs(y - s.y) - s.h;
}
/** Which stream bands touch this y range. */
export const bandsIn = (y0, y1) => { const r = []; for (let k = Math.round((y0 - 12) / BAND); k <= Math.round((y1 + 12) / BAND); k++) r.push(k); return r; };

/** Trodden lanes join each bridge to the next one north and south. */
export function laneX(seed, k, j, y) { // valid between bridge (k, j) and bridge (k + 1, j)
  const a = bridgeAt(seed, k, j), b = bridgeAt(seed, k + 1, j); return lerp(a.x, b.x, smooth((y - a.y) / (b.y - a.y)));
}
export function laneDistance(seed, x, y) {
  const j = Math.floor(x / SEG), near = bridgeAt(seed, Math.round(y / BAND), j), k = y < near.y ? near.k - 1 : near.k;
  return Math.abs(x - laneX(seed, k, j, y));
}

export function spawnPoint(seed) { const b = bridgeAt(seed, 0, 0), y = b.y1 + 3.5; return { x: laneX(seed, 0, 0, y), y, x0: b.x, y0: b.y1 }; }

/** kind: solid radius (0 = walk through), clear = the player can cut it back. */
export const PROPS = {
  oak_a: { r: .24 }, oak_b: { r: .24 }, bramble: { r: .3, clear: true }, rock_large: { r: .36 }, rock_small: { r: .2 }, log: { r: .3, gather: true },
  reeds: { r: 0 }, cattail: { r: 0 }, bank_rock: { r: .28 }, driftwood: { r: 0, flat: true }, pebbles: { r: 0, flat: true }, lily: { r: 0, flat: true },
  ore_rock: { r: .36, gather: true }, pillar: { r: .4 }, crystal: { r: .36 }, chest: { r: .38 }, chest_open: { r: .38 }, crate: { r: .36 }, barrel: { r: .3 }, tent: { r: 1.15 }, herb: { r: 0, gather: true },
  flower_white: { r: 0, flat: true }, flower_violet: { r: 0, flat: true }, tuft: { r: 0, flat: true }, tall_grass: { r: 0, flat: true }, clover: { r: 0, flat: true }, mushrooms: { r: 0, flat: true },
};
const pick = (list, h) => list[Math.floor(h * list.length)];

function propAt(seed, tx, ty, spawn) {
  const h = hash(seed, tx, ty, 1), h2 = hash(seed, tx, ty, 2), jx = (hash(seed, tx, ty, 3) - .5) * .3, jy = (hash(seed, tx, ty, 4) - .5) * .3;
  const x = tx + .5 + jx, y = ty + .5 + jy, d = shore(seed, x, y);
  const make = kind => ({ id: `n:${tx}:${ty}`, kind, x, y });
  const b = nearestBridge(seed, x, y);
  if (x > b.x0 - .8 && x < b.x1 + .8 && y > b.y0 - 1.2 && y < b.y1 + 1.2) return null;
  if (dist(x, y, spawn.x0 + 3, spawn.y0 + 1.3) < 1) return null;   // the fishing spot
  if (d < -.55) return h < .05 ? make('lily') : null;
  if (d < .35) return null;
  if (d < 1.4) return h < .16 ? make('reeds') : h < .26 ? make('cattail') : h < .4 ? make('bank_rock') : h < .5 ? make('pebbles') : h < .53 ? make('driftwood') : null;
  const lane = laneDistance(seed, x, y), town = hamletGround(seed, x, y); if (town === 'none') return null;
  if (lane < 1) return null;
  if (lane < 1.5) return h < .2 ? make(pick(['tuft', 'flower_white', 'clover'], h2)) : null;
  const wood = noise2(seed, x / 11, y / 11, 5), clearing = !!town || dist(x, y, spawn.x, spawn.y) < 3;
  if (!clearing) {
    const tree = wood > .56 ? .26 : .03;
    if (h < tree) return make(h2 < .6 ? 'oak_a' : 'oak_b');
    if (h < tree + (wood > .48 ? .07 : .012)) return make('bramble');
    if (h < tree + .085) return make(h2 < .3 ? hash(seed, tx, ty, 700) < .45 ? 'ore_rock' : 'rock_large' : h2 < .8 ? 'rock_small' : 'log');
  }
  if (h > .775 && h < .787) return make('herb');
  if (h > .78) return make(wood > .56 ? pick(['tuft', 'tall_grass', 'mushrooms'], h2) : pick(['tuft', 'tuft', 'clover', 'flower_white', 'flower_violet', 'tall_grass'], h2));
  return null;
}

/** Generates one chunk. Same seed and position, same chunk, however often it is dropped and rebuilt. */
export function generateChunk(seed, cx, cy) {
  const spawn = spawnPoint(seed), props = [];
  for (let ty = cy * CHUNK; ty < (cy + 1) * CHUNK; ty++) for (let tx = cx * CHUNK; tx < (cx + 1) * CHUNK; tx++) { const p = propAt(seed, tx, ty, spawn); if (p) props.push(p); }
  return { key: chunkKey(cx, cy), cx, cy, props };
}
