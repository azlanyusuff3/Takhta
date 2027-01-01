// Handheld trial: state, clock, saves and the turn fight, without any screen.
import { MAPS, PEOPLE, free } from './maps.js';

export const VERSION = 1, KEY = 'takhta.nds';
export const START = () => ({ v: VERSION, seed: 20261229, map: 'seri', x: 7, y: 9, dir: 'down', minute: 16 * 60 + 40, day: 1, gold: 12, bag: { ubat: 2 }, hp: { kau: 34, teo: 26, nessa: 22 }, sp: { kau: 8, teo: 8, nessa: 10 }, flags: {}, took: {}, log: ['arrive'], calm: 0, steps: 0, options: { sound: true, fast: false, saver: false } });
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
/** Why a save cannot be used, or '' when it can. */
export function problem(s) { if (!obj(s)) return 'shape'; if (s.v !== VERSION) return 'version'; if (!MAPS[s.map] || !int(s.x, 0, 99) || !int(s.y, 0, 99) || !free(s.map, s.x, s.y)) return 'place'; if (!['up', 'down', 'left', 'right'].includes(s.dir)) return 'dir'; if (!int(s.minute, 0, 1439) || !int(s.day, 1, 9999) || !int(s.gold, 0, 1e7) || !int(s.seed, 0, 0x7fffffff) || !int(s.steps, 0, 1e9) || !int(s.calm, 0, 1e9)) return 'number'; for (const k of ['bag', 'hp', 'sp', 'flags', 'took', 'options']) if (!obj(s[k])) return k; for (const k in HERO) if (!int(s.hp[k], 0, HERO[k].hp) || !int(s.sp[k], 0, HERO[k].sp)) return 'hp'; if (!Object.values(s.bag).every(n => int(n, 0, 999)) || !Array.isArray(s.log) || !s.log.every(k => typeof k === 'string')) return 'bag'; return ''; }
export function read(text) { try { const s = JSON.parse(text); if (obj(s) && s.v === VERSION && obj(s.hp) && obj(s.sp)) for (const k in HERO) { s.hp[k] ??= HERO[k].hp; s.sp[k] ??= HERO[k].sp; } /* saves from before Nessa joined */ return problem(s) ? null : s; } catch { return null; } }
export function rnd(s) { s.seed = (Math.imul(s.seed, 1103515245) + 12345) & 0x7fffffff; return s.seed / 0x80000000; }

// ---- time
export function pass(s, n) { s.minute += n; while (s.minute >= 1440) { s.minute -= 1440; s.day++; } }
export const hour = s => s.minute / 60, part = s => { const h = hour(s); return h < 5.5 || h >= 19.5 ? 'malam' : h < 11 ? 'pagi' : h < 15 ? 'tengah hari' : h < 18 ? 'petang' : 'senja'; }, dark = s => part(s) === 'malam';
/** 0 in daylight, 1 in full night. */
export function gloom(s) { const h = hour(s), up = (a, b) => Math.max(0, Math.min(1, (h - a) / (b - a))); return h > 12 ? up(17.8, 19.8) : 1 - up(5, 6.8); }
/** Sleeps until morning or evening. */
export function rest(s, until) { const to = until === 'pagi' ? 7 * 60 : 19 * 60 + 40; let n = to - s.minute; if (n <= 0) n += 1440; pass(s, n); for (const k in HERO) { s.hp[k] = HERO[k].hp; s.sp[k] = HERO[k].sp; } }
/** Where somebody is now, or null when the story has them elsewhere. */
export function placeOf(s, id) { const P = PEOPLE[id]; if (P.unless && s.flags[P.unless] || P.night === null && dark(s)) return null; const [map, x, y, dir] = P.at?.(s.flags) || dark(s) && P.night || P.day; return { map, x, y, dir }; }
export const goalOf = s => { const f = s.flags; return f.end2 ? 'goalEnd2' : f.guard ? 'goalReport2' : f.krik ? 'goalGuard' : f.seen ? 'goalTracks' : f.ch2 ? 'goalBridge' : f.done ? 'goalRest' : f.won ? 'goalReport' : f.job ? 'goalSlime' : 'goalGuild'; };
/** Where that goal is: [map, x, y], or null. */
export const goalAt = s => ({ goalGuild: ['guild', 3, 4], goalSlime: ['padang', 13, 17], goalReport: ['guild', 3, 4], goalRest: ['inn', 2, 4], goalBridge: ['jambatan', 15, 12], goalTracks: ['jambatan', 9, 5], goalGuard: ['jambatan', 17, 12], goalReport2: ['guild', 3, 4] })[goalOf(s)] || null;
/** Who walks and fights with the hero. */
export const party = s => ['kau', ...(s.flags.teo ? ['teo'] : []), ...(s.flags.nes ? ['nessa'] : [])];
export const power = (s, k) => HERO[k].attack + (k === 'kau' && s.flags.sharp ? 2 : 0);
export const note = (s, k) => { if (!s.log.includes(k)) s.log.push(k); };
export const give = (s, k, n = 1) => { s.bag[k] = (s.bag[k] || 0) + n; };
export const THINGS = { ubat: { price: 8, heal: 18 }, roti: { price: 3, heal: 7 }, madu: { price: 14, heal: 34 }, gel: {}, bijih: {}, serpih: {} }, FOOD = Object.keys(THINGS).filter(k => THINGS[k].heal);

// ---- the fight
export const HERO = {
  kau: { hp: 34, sp: 8, speed: 6, attack: 7, skill: { key: 'tebasan', cost: 3, harm: 13 } },
  teo: { hp: 26, sp: 8, speed: 8, attack: 5, skill: { key: 'panahan', cost: 3, harm: 6, all: true } },
  nessa: { hp: 22, sp: 10, speed: 7, attack: 4, skill: { key: 'embun', cost: 4, heal: 11, all: true } },
};
/** does: what it plans, in turn. */
export const FOES = { slime: { hp: 48, speed: 5, does: [{ key: 'lompat', harm: 8 }, { key: 'himpit', harm: 15 }, { key: 'gigil', harm: 0, wait: true }] }, anak: { hp: 18, speed: 7, does: [{ key: 'ludah', harm: 5 }] },
  goblin: { hp: 34, speed: 6, does: [{ key: 'pukul', harm: 7 }, { key: 'pukul', harm: 7 }, { key: 'undur', wait: true, harm: 0 }] }, pelontar: { hp: 24, speed: 9, does: [{ key: 'lontar', harm: 5 }, { key: 'lontar', harm: 5 }, { key: 'sorok', wait: true, harm: 0 }] },
  penjaga: { hp: 98, speed: 4, does: [{ key: 'hentak', harm: 11 }, { key: 'kumpul', wait: true, harm: 0 }, { key: 'runtuh', harm: 16, all: true }] } };
export function begin(s, foes, party) { const F = { foes: foes.map((k, i) => ({ side: 1, id: 'f' + i, k, hp: FOES[k].hp, max: FOES[k].hp, speed: FOES[k].speed, n: i })), mates: party.map(k => ({ side: 0, id: k, k, hp: Math.max(1, s.hp[k]), max: HERO[k].hp, sp: s.sp[k], speed: HERO[k].speed, guard: false })), round: 1, at: 0, done: null }; for (const e of F.foes) plan(s, F, e); order(F); return F; }
const alive = l => l.filter(q => q.hp > 0);
function plan(s, F, e) { const D = FOES[e.k].does, a = D[e.n++ % D.length], l = alive(F.mates); e.next = { ...a, who: a.wait || a.all ? null : l[Math.floor(rnd(s) * l.length)]?.id }; }
function order(F) { F.line = [...alive(F.mates), ...alive(F.foes)].sort((a, b) => b.speed - a.speed || a.side - b.side).map(q => q.id); F.at = 0; }
export const unit = (F, id) => [...F.mates, ...F.foes].find(q => q.id === id), actor = F => F.done ? null : unit(F, F.line[F.at]);
/** Those still to act, then the next round, for the strip on screen. */
export const coming = (F, n = 6) => { const l = F.line.slice(F.at), next = [...F.mates, ...F.foes].sort((a, b) => b.speed - a.speed || a.side - b.side).map(q => q.id); while (l.length < n) l.push(...next); return l.filter(id => unit(F, id).hp > 0).slice(0, n); };
function on(F) { if (!alive(F.foes).length) F.done = 'win'; else if (!alive(F.mates).length) F.done = 'lose'; if (F.done) return; do { F.at++; if (F.at >= F.line.length) { F.round++; order(F); } } while (unit(F, F.line[F.at]).hp <= 0); const q = actor(F); if (!q.side) q.guard = false; }
const hit = (F, t, n, out, big) => { const real = Math.max(1, Math.round(n * (t.guard ? .5 : 1))); t.hp = Math.max(0, t.hp - real); out.push({ t: 'hit', id: t.id, n: real, guard: !!t.guard, big }); if (t.hp <= 0) out.push({ t: 'fall', id: t.id }); };
/** Whether an action is possible now. */
export function can(s, F, a) { const q = actor(F); if (!q || q.side) return false; const aim = F.foes.find(e => e.id === a.on); if (a.do === 'attack') return !!aim && aim.hp > 0; if (a.do === 'skill') { const K = HERO[q.k].skill; if (K.heal) return q.sp >= K.cost && F.mates.some(m => m.hp > 0 && m.hp < m.max); return q.sp >= K.cost && (K.all || !!aim && aim.hp > 0); } if (a.do === 'guard' || a.do === 'flee') return true; if (a.do === 'item') { const w = F.mates.find(m => m.id === a.on); return !!THINGS[a.k]?.heal && s.bag[a.k] > 0 && !!w && w.hp > 0 && w.hp < w.max; } return false; }
/** The hero's turn. Returns what happened, or null: an impossible action never costs the turn. */
export function act(s, F, a) {
  if (!can(s, F, a)) return null; const q = actor(F), H = HERO[q.k], out = [], vary = .9 + rnd(s) * .25; if (a.do === 'attack') { const crit = rnd(s) < .1; out.push({ t: 'swing', id: q.id, k: 'attack' }); hit(F, unit(F, a.on), power(s, q.k) * vary * (crit ? 1.6 : 1), out, crit); }
  if (a.do === 'skill') { q.sp -= H.skill.cost; out.push({ t: 'swing', id: q.id, k: H.skill.key }); if (H.skill.heal) for (const m of alive(F.mates)) { const n = Math.min(H.skill.heal, m.max - m.hp); if (n) { m.hp += n; out.push({ t: 'heal', id: m.id, n }); } } else for (const e of H.skill.all ? alive(F.foes) : [unit(F, a.on)]) hit(F, e, H.skill.harm * vary, out, true); } if (a.do === 'guard') { q.guard = true; q.sp = Math.min(H.sp, q.sp + 2); out.push({ t: 'guard', id: q.id }); }
  if (a.do === 'item') { s.bag[a.k]--; const w = unit(F, a.on), n = Math.min(THINGS[a.k].heal, w.max - w.hp); w.hp += n; out.push({ t: 'heal', id: w.id, n, k: a.k }); } if (a.do === 'flee') { if (rnd(s) < .65 || F.tried) { out.push({ t: 'flee', ok: true }); F.done = 'flee'; return out; } F.tried = true; out.push({ t: 'flee', ok: false }); }
  on(F); return out;
}
/** A foe does what it showed. If its target has fallen it turns to somebody else. */
export function foeAct(s, F) { const e = actor(F), out = []; if (!e?.side) return null; const a = e.next; if (a.wait) out.push({ t: 'wait', id: e.id, k: a.key }); else { out.push({ t: 'swing', id: e.id, k: a.key }); for (const w of a.all ? alive(F.mates) : [F.mates.find(m => m.id === a.who && m.hp > 0) || alive(F.mates)[0]]) hit(F, w, a.harm * (.9 + rnd(s) * .2), out, a.harm > 9); } plan(s, F, e); on(F); return out; }
/** Puts the outcome into the world. */
export function finish(s, F) { for (const m of F.mates) { s.hp[m.k] = Math.max(1, m.hp); s.sp[m.k] = m.sp; } if (F.done === 'win') for (const m of F.mates) s.sp[m.k] = Math.min(HERO[m.k].sp, s.sp[m.k] + 3); if (F.done === 'flee') s.calm = s.steps + 12; if (F.done === 'lose') { for (const k in HERO) { s.hp[k] = HERO[k].hp; s.sp[k] = HERO[k].sp; } s.map = 'inn'; s.x = 8; s.y = 2; s.dir = 'down'; s.calm = s.steps + 12; pass(s, 90); } return F.done; }
