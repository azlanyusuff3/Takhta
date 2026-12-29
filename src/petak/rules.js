// Rules of the tile trial without a screen: creatures, fights, taming, growing. A fight answers with a list of events that the screen plays one by one.
import { BEASTS, CHART, MAPS, MOVES, THINGS } from './data.js';

export function rnd(s) { s.seed = (Math.imul(s.seed, 1103515245) + 12345) & 0x7fffffff; return s.seed / 0x80000000; }
export const START = () => ({ v: 1, seed: (Math.random() * 0x7fffffff) | 0, map: 'rumah', x: 3, y: 4, dir: 'down', gold: 30, bag: { ubat: 1 }, party: [], box: [], flags: {}, took: {}, seen: {}, caught: {}, home: ['rosa', 3, 5], steps: 0, time: 0 });
export const need = l => l ** 3, maxHp = m => Math.floor(BEASTS[m.k].base[0] * 2 * m.lv / 100 + m.lv / 2 + 14 + m.g);
const val = (m, i) => Math.floor(BEASTS[m.k].base[i] * 2 * m.lv / 100 + 5 + m.g * .5);
/** g: how gifted it was born (0 to 3). */
export function make(s, k, lv) { const m = { k, lv, xp: need(lv), g: Math.floor(rnd(s) * 4), moves: BEASTS[k].learns.filter(([l]) => l <= lv).map(([, n]) => n).slice(-4), hp: 0 }; m.hp = maxHp(m); return m; }
export const nameOf = m => BEASTS[m.k].name, alive = l => l.find(m => m.hp > 0), healAll = s => { for (const m of s.party) m.hp = maxHp(m); };
export const effect = (move, k) => CHART[MOVES[move].type]?.[BEASTS[k].type] ?? 1;

/** side 0 is the player. */
export function fight(s, team, { wild = false, tame = true } = {}) { const F = { wild, tame: wild && tame, team, me: alive(s.party), foe: team[0], up: [{ atk: 0, def: 0 }, { atk: 0, def: 0 }], runs: 0, done: null, been: new Set() }; F.been.add(F.me); s.seen[F.foe.k] = 1; return F; }
const who = (F, i) => i ? F.foe : F.me, stage = n => n >= 0 ? (2 + n) / 2 : 2 / (2 - n), label = (F, i) => i ? (F.wild ? `${nameOf(F.foe)} liar` : nameOf(F.foe)) : nameOf(F.me);
export function harm(s, F, i, n, roll = .85 + rnd(s) * .15, crit = false) { const a = who(F, i), b = who(F, 1 - i), M = MOVES[n]; return Math.max(1, Math.floor(((2 * a.lv / 5 + 2) * M.pow * val(a, 1) * stage(F.up[i].atk) / (val(b, 2) * stage(F.up[1 - i].def)) / 58 + 1.2) * (M.type === BEASTS[a.k].type ? 1.5 : 1) * effect(n, b.k) * roll * (crit ? 1.5 : 1))); }
function use(s, F, i, n, out) {
  const a = who(F, i), b = who(F, 1 - i), M = MOVES[n]; out.push({ t: 'say', text: `${label(F, i)} guna ${M.name}!` }); if (M.acc && rnd(s) > M.acc) { out.push({ t: 'miss', side: i }, { t: 'say', text: 'Tapi tersasar.' }); return; }
  if (M.pow) { const crit = rnd(s) < .0625, e = effect(n, b.k), d = Math.min(b.hp, harm(s, F, i, n, undefined, crit)); b.hp -= d; out.push({ t: 'hit', side: 1 - i, move: n, hp: b.hp, n: d, strong: e > 1 }); if (crit) out.push({ t: 'say', text: 'Kena tepat!' }); if (e > 1) out.push({ t: 'say', text: 'Sangat berkesan!' }); if (e < 1) out.push({ t: 'say', text: 'Kurang berkesan…' }); if (M.drain) { a.hp = Math.min(maxHp(a), a.hp + Math.max(1, Math.floor(d * M.drain))); out.push({ t: 'heal', side: i, hp: a.hp }); } }
  const lower = M.down && [1 - i, M.down, -1] || M.up && [i, M.up, 1]; if (lower) { const [j, k, d] = lower, was = F.up[j][k]; F.up[j][k] = Math.max(-4, Math.min(4, was + d)); out.push({ t: d < 0 ? 'low' : 'high', side: j }, { t: 'say', text: F.up[j][k] === was ? 'Tak ada kesan lagi.' : `${k === 'atk' ? 'Serangan' : 'Pertahanan'} ${label(F, j)} ${d < 0 ? 'turun' : 'naik'}!` }); }
}
/** Foes mostly pick what hurts, wild ones pick anything. */
function wish(s, F) { const l = F.foe.moves; if (F.wild && F.tame || rnd(s) < .4) return l[Math.floor(rnd(s) * l.length)]; return [...l].sort((a, b) => (MOVES[b].pow || 0) * effect(b, F.me.k) - (MOVES[a].pow || 0) * effect(a, F.me.k))[0]; }
export function gain(s, m, xp, out, active) {
  m.xp += xp; out.push({ t: 'say', text: `${nameOf(m)} dapat ${xp} pengalaman!` }); if (active) out.push({ t: 'xp', m, k: bar(m) });
  while (m.lv < 50 && m.xp >= need(m.lv + 1)) { const was = maxHp(m); m.lv++; m.hp += maxHp(m) - was; out.push({ t: 'level', m, lv: m.lv, active }, { t: 'say', text: `${nameOf(m)} naik ke level ${m.lv}!` }); if (active) out.push({ t: 'xp', m, k: bar(m) }); for (const [l, n] of BEASTS[m.k].learns) if (l === m.lv && !m.moves.includes(n)) out.push({ t: 'learn', m, move: n }); const G = BEASTS[m.k].grows; if (G && m.lv >= G[0]) out.push({ t: 'grow', m, to: G[1] }); }
}
export const bar = m => Math.max(0, Math.min(1, (m.xp - need(m.lv)) / (need(m.lv + 1) - need(m.lv))));
/** A new move: takes a free place, or the place chosen by the player. */
export function learn(m, move, at = m.moves.length) { if (at < 4) m.moves[at] = move; }
export function grow(m, to) { const was = maxHp(m); m.k = to; m.hp += maxHp(m) - was; }
function fallen(s, F, out) {
  if (F.foe.hp <= 0) { out.push({ t: 'faint', side: 1 }, { t: 'say', text: `${label(F, 1)} tumbang!` }); const xp = Math.max(4, Math.floor(BEASTS[F.foe.k].xp * F.foe.lv / 5 * (F.wild ? 1 : 1.5))), l = [...F.been].filter(m => m.hp > 0); for (const m of l) gain(s, m, Math.ceil(xp / l.length), out, m === F.me); F.been = new Set(F.me.hp > 0 ? [F.me] : []); const next = alive(F.team); if (!next) { F.done = 'win'; return true; } F.foe = next; F.up[1] = { atk: 0, def: 0 }; s.seen[next.k] = 1; out.push({ t: 'send', side: 1, m: next }); }
  if (F.me.hp <= 0) { out.push({ t: 'faint', side: 0 }, { t: 'say', text: `${nameOf(F.me)} tumbang!` }); if (!alive(s.party)) F.done = 'lose'; else out.push({ t: 'pick' }); return true; } return !!F.done;
}
/** Another creature comes forward. */
export function send(F, m, out) { F.me = m; F.up[0] = { atk: 0, def: 0 }; F.been.add(m); out.push({ t: 'send', side: 0, m }); }
/** Tries a taming bell: how many times the creature nods, and whether it stays. */
export function ring(s, F) { const M = maxHp(F.foe), a = (3 * M - 2 * F.foe.hp) * BEASTS[F.foe.k].rate / (3 * M), p = Math.min(1, a / 255 * 1.25) ** (1 / 3); let n = 0; while (n < 3 && rnd(s) < p) n++; return n; }
export const chance = F => { const M = maxHp(F.foe); return Math.min(1, (3 * M - 2 * F.foe.hp) * BEASTS[F.foe.k].rate / (3 * M) / 255 * 1.25); };
/** One round. what: { move } | { item, on } | { swap } | { run }. Returns the events. */
export function round(s, F, what) {
  const out = []; let mine = false;
  if (what.run) { F.runs++; if (!F.wild || !F.tame) { out.push({ t: 'say', text: 'Tak boleh lari dari lawan ni!' }); return out; } if (val(F.me, 3) >= val(F.foe, 3) || rnd(s) < .4 + F.runs * .2) { out.push({ t: 'say', text: 'Berjaya lari!' }); F.done = 'run'; return out; } out.push({ t: 'say', text: 'Tak sempat lari!' }); }
  else if (what.swap) { out.push({ t: 'back', side: 0 }); send(F, what.swap, out); }
  else if (what.item === 'loceng') { if (!F.tame) { out.push({ t: 'say', text: F.wild ? 'Loceng kau tenggelam dalam bunyi yang lebih besar.' : 'Raksasa ni dah ada tuan!' }); return out; } s.bag.loceng--; const n = ring(s, F); out.push({ t: 'ring', n }); if (n === 3) { const m = F.foe; s.caught[m.k] = 1; out.push({ t: 'say', text: `${nameOf(m)} percaya pada kau!` }); if (s.party.length < 6) s.party.push(m); else { s.box.push(m); out.push({ t: 'say', text: 'Geng dah penuh. Dia tunggu di kandang Oswin.' }); } F.done = 'tame'; return out; } out.push({ t: 'say', text: ['Dia tak peduli langsung.', 'Dia toleh sekejap, kemudian marah balik.', 'Hampir! Sikit je lagi.'][n] }); }
  else if (what.item) { drink(s, what.item, what.on); out.push({ t: 'say', text: `Kau guna ${THINGS[what.item].name}.` }); if (what.on === F.me) out.push({ t: 'heal', side: 0, hp: F.me.hp }); }
  else mine = true;
  const order = mine ? (val(F.me, 3) > val(F.foe, 3) || val(F.me, 3) === val(F.foe, 3) && rnd(s) < .5 ? [0, 1] : [1, 0]) : [1], theirs = wish(s, F);
  for (const i of order) { use(s, F, i, i ? theirs : what.move, out); if (fallen(s, F, out)) return out; if (F.foe !== who(F, 1)) return out; if (i === 0 && !out.some(e => e.t === 'hit' && e.side === 1) ) continue; if (out.at(-1).t === 'send') return out; } return out;
}
export function drink(s, k, m) { if (!(s.bag[k] > 0) || m.hp <= 0 || m.hp >= maxHp(m)) return false; s.bag[k]--; m.hp = Math.min(maxHp(m), m.hp + THINGS[k].heal); return true; }
/** Beaten: back to Rosa, lighter by half the coins. */
export function carryHome(s) { const lost = Math.floor(s.gold / 2); s.gold -= lost; healAll(s); [s.map, s.x, s.y] = s.home; s.dir = 'up'; return lost; }
export function meet(s, map, night) { const l = [...MAPS[map].wild, ...(night && MAPS[map].night || [])], sum = l.reduce((n, w) => n + w[1], 0); let q = rnd(s) * sum; for (const [k, w, a, b] of l) if ((q -= w) < 0) return make(s, k, a + Math.floor(rnd(s) * (b - a + 1))); return make(s, l[0][0], l[0][2]); }

// ---- the ground
const SOLID = new Set('#~frsocwTBKSxk');
export const tile = (map, x, y) => MAPS[map].rows[y]?.[x] ?? '#';
export const houseAt = (map, x, y) => (MAPS[map].houses || []).find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
export const doorOf = h => [h.x + Math.floor(h.w / 2), h.y + h.h - 1];
/** The way through a tile, if it is one: a door, a mat or the edge of the map. */
export function exitAt(map, x, y) { const M = MAPS[map], e = M.exits?.find(e => e.x === x && e.y === y); if (e) return e; if (M.in && tile(map, x, y) === 'M') { const h = MAPS.seri.houses.find(h => h.id === map), [dx, dy] = doorOf(h); return { to: 'seri', tx: dx, ty: dy + 1, dir: 'down' }; } const h = houseAt(map, x, y); if (h && doorOf(h).join() === x + ',' + y) { const r = MAPS[h.id].rows, ty = r.length - 1; return { to: h.id, tx: r[ty].indexOf('M'), ty: ty - 1, dir: 'up' }; } return null; }
export const there = (s, p) => (!p.when || s.flags[p.when]) && (!p.unless || !s.flags[p.unless]);
export const open = (map, x, y) => !!exitAt(map, x, y) || !SOLID.has(tile(map, x, y)) && !houseAt(map, x, y);
export const wildHere = (map, x, y) => !!MAPS[map].wild && ['"', ':'].includes(tile(map, x, y));
