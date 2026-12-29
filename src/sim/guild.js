// Life at the guild and the academy: joining, taking and reporting work, trials, sponsors, titles and lessons.
import { DAY_TICKS, TPS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { LESSON, HOLD, SPONSORS, SPONSOR_DAYS, TRIALS } from '../data/guild.js';
import { outdoors } from '../world/hamlet.js';
import { newId, playerActor } from '../world/world.js';
import { danger, down } from './battle.js';
import { body, rested, vitals } from './body.js';
import { HANDLERS, schedule } from './events.js';
import { finishOrder } from './movement.js';
import { actorOf, cross, hourOf, near, serving, spotOf, take } from './places.js';
import { byKey, choose, comeBack, consequence, dayOf, drop, earned, enrol, hallOf, ix, mine, post, promotion, ready, settleQuest, spoiled } from './quests.js';

const no = why => ({ ok: false, why }), yes = (more = {}) => ({ ok: true, ...more }), HOUR = DAY_TICKS / 24, CLOSE = 1.7;
/** Somebody of the staff, awake, in the hall with this body? */
export function staff(sim, a) { const w = sim.world, h = sim.land.inside(a.x, a.y); if (h?.place.kind !== 'guild') return null; return ['liora', 'maelis'].map(k => byKey(w, k)).find(p => { const b = actorOf(w, p.id); return b && b.pose?.act !== 'sleep' && !down(b) && sim.land.inside(b.x, b.y) === h; }) || null; }
/** May this work be reported here and now? Stories are told to the one who asked, everything else at the desk. */
export function canReport(sim, a, q) { if (!q.tale) return !!staff(sim, a); const b = actorOf(sim.world, q.giver); return !!b && b.pose?.act !== 'sleep' && near(a, b, CLOSE); }
export const handIns = (sim, a, who) => mine(sim.world, a.person).filter(q => q.tale && q.giver === who && ready(sim.world, q, a.person));
export const teaches = (sim, a) => { const w = sim.world, h = sim.land.houses.find(q => q.place.kind === 'academy'), t = hourOf(w); return !!h && sim.land.inside(a.x, a.y) === h && t >= 8 && t < 17.5 && !!serving(w, h); };
export const lessonPrice = p => p.origin === 'student' || p.guild?.sponsor === 'edric' ? 0 : LESSON.pay;
const member = (sim, actor) => { const w = sim.world, a = w.actors[actor], p = a && w.people[a.person]; return { w, a, p, g: p?.guild }; };

export const GUILD = {
  register(sim, { actor }) { const { w, a, p } = member(sim, actor); if (!a || !staff(sim, a)) return no('no_staff'); if (p.guild) return no('member'); enrol(p, w); return yes(); },
  takequest(sim, { actor, quest }) {
    const { w, a, p, g } = member(sim, actor), q = Object.hasOwn(w.quests, quest) && w.quests[quest]; if (!a || !staff(sim, a)) return no('no_staff'); if (!g) return no('not_member'); if (!q) return no('quest_gone'); if (q.taken[p.id]) return no('quest_have');
    if (ix(q.rank) > ix(p.rank) + 1) return no('quest_rank'); if (mine(w, p.id).length >= HOLD) return no('quest_many'); if (spoiled(q, p.id)) return no('quest_gone'); q.taken[p.id] = { n: 0 }; return yes();
  },
  dropquest(sim, { actor, quest }) { const { w, p, g } = member(sim, actor), q = Object.hasOwn(w.quests, quest) && w.quests[quest]; if (!q || !g || !q.taken[p.id]) return no('quest_gone'); delete q.taken[p.id]; if (!spoiled(q, p.id)) g.rep = Math.max(0, g.rep - 2); return yes(); },
  report(sim, { actor, quest }) {
    const { w, a, p, g } = member(sim, actor), q = Object.hasOwn(w.quests, quest) && w.quests[quest]; if (!q || !g || !q.taken[p.id]) return no('quest_gone'); if (!ready(w, q, p.id)) return no('quest_not'); if (!canReport(sim, a, q)) return no(q.tale ? 'far' : 'no_staff');
    const r = settleQuest(w, sim, quest, [p.id]); consequence(w, r.quest); let gift = false;
    if (g.sponsor === 'mira') { const shop = Object.values(w.places).find(h => h.kind === 'shop'), i = Object.values(w.items).find(o => o.kind === 'potion_red' && o.at.place === shop.id); if (i) { const own = Object.values(w.items).find(o => o.kind === 'potion_red' && o.at.person === p.id && o.n < 10), { used, room } = sim.space(p.id); if (own || used < room) { if (own) { own.n++; if (--i.n < 1) delete w.items[i.id]; } else if (i.n > 1) { i.n--; const id = newId(w, 'i'); w.items[id] = { id, kind: 'potion_red', n: 1, at: { person: p.id } }; } else i.at = { person: p.id }; gift = true; } } }
    return yes({ ...r, gift });
  },
  /** Outside, in the yard, against training constructs. Only those who meet the published list may try, as often as they like. */
  trial(sim, { actor }) {
    const { w, a, p, g } = member(sim, actor); if (!a || !staff(sim, a)) return no('no_staff'); if (!g) return no('not_member'); const up = promotion(p); if (!up) return no('mastered'); if (!up.ok) return no('not_ready'); if (g.retry > w.clock.tick) return no('trial_rest'); if (w.trial || w.duel || danger(w)) return no('in_fight');
    const h = sim.land.house(hallOf(w).id), [x, y] = outdoors(w.seed, 'yard'); cross(w, a, h, false); w.trial = { rank: up.to, wave: -1, until: w.clock.tick + TRIALS[up.to].secs * TPS, hp: a.hp, x, y }; delete sim.vital[a.id]; rested(w, a); a.cd = {}; a.fx = {}; w.lairs.trial = { x, y, n: 0, left: 0, back: w.clock.tick + 1e6, out: [] }; nextWave(w, sim); return yes({ rank: up.to });
  },
  title(sim, { actor, title }) { const { w, p, g } = member(sim, actor); if (!g) return no('not_member'); if (title !== null && !earned(w, p).includes(title)) return no('not_ready'); g.title = title; sim.changed(p.id); return yes(); },
  sponsor(sim, { actor, who }) { const { w, a, p, g } = member(sim, actor); if (!a || !staff(sim, a)) return no('no_staff'); if (!g) return no('not_member'); if (g.sponsor) return no('sponsored'); if (!Object.hasOwn(SPONSORS, who) || g.rep < SPONSORS[who].rep) return no('not_ready'); g.sponsor = who; g.last = dayOf(w); sim.changed(p.id); return yes(); },
  /** Two hours at a desk. Leaving early teaches nothing. */
  lesson(sim, { actor }) {
    const { w, a, p } = member(sim, actor); if (!a || !teaches(sim, a)) return no('no_lesson'); if (p.lessonDay === dayOf(w)) return no('lesson_done'); const fee = lessonPrice(p), h = sim.land.inside(a.x, a.y); if (p.gold < fee) return no('poor');
    p.gold -= fee; h.place.gold += fee; p.lessonDay = dayOf(w); finishOrder(w, a); delete sim.steer[actor]; const s = spotOf(sim.land, h, 's0'); a.x = s.x; a.y = s.y; a.moving = false; take(a, s, { until: w.clock.tick + Math.round(LESSON.hours * HOUR), lesson: true }); return yes();
  },
};
/** Called when a rest that was a lesson comes to its end. */
export function learned(w, sim, p) { p.lessons = (p.lessons || 0) + 1; p.xp += LESSON.xp; sim.changed(p.id); const k = ['dart', 'ward'].find(k => LESSON[k] === p.lessons); sim.news.push(k ? { key: 'learned', skill: k } : { key: 'lesson', n: LESSON.xp }); }

/* ---- trials ---- */
function nextWave(w, sim) {
  const T = w.trial, me = playerActor(w), list = TRIALS[T.rank].waves[++T.wave], L = w.lairs.trial; let i = 0; for (const [beast, lv, n] of list) for (let k = 0; k < n; k++, i++) {
    let x = me.x, y = me.y; for (const [u, v] of [[-2.6, 1.6], [2.6, 1.8], [0, 3], [-3, 0], [3, 0], [1.6, 2.2], [-1.6, 2.2], [0, 1.5], [1, 0]].map((_, j, o) => o[(i * 2 + j) % o.length])) if (sim.land.lineFree(me.x, me.y, me.x + u, me.y + v, .3)) { x += u; y += v; break; }
    const id = newId(w, 'a'), b = w.actors[id] = body(x, y, { id, beast, lv, lair: 'trial', tally: {}, foe: me.id, cd: { zap: w.clock.tick + 20, pound: w.clock.tick + 20 } }); b.hp = vitals(w, sim, b).hp; b.sp = b.mp = 100; L.n++; L.left++; L.out.push(id);
  } if (T.wave) sim.news.push({ key: 'wave', n: T.wave + 1 });
}
export function endTrial(w, sim, won) {
  const T = w.trial, a = playerActor(w), p = w.people[a.person]; w.trial = null; for (const id of w.lairs.trial.out) { delete w.actors[id]; delete sim.vital[id]; } delete w.lairs.trial; a.move = a.next = null; a.foe = null; a.auto = false; a.fx = {};
  if (won) { p.rank = T.rank; p.guild.retry = 0; p.guild.log.push({ d: dayOf(w), k: 'trial', w: '', r: T.rank }); if (p.guild.log.length > 8) p.guild.log.shift(); } else p.guild.retry = w.clock.tick + Math.round(DAY_TICKS / 6);
  sim.changed(p.id); a.hp = Math.max(1, Math.min(T.hp, vitals(w, sim, a).hp)); sim.news.push({ key: won ? 'trial_won' : 'trial_lost', rank: T.rank });
}
/** Runs with the other systems: scouting and trials. */
export function guild(w, sim) {
  const me = playerActor(w), T = w.trial;
  if (T) { if (me.hp <= vitals(w, sim, me).hp * .15 || w.clock.tick >= T.until || dist(me.x, me.y, T.x, T.y) > 16) endTrial(w, sim, false); else if (w.lairs.trial.left < 1) { if (T.wave + 1 < TRIALS[T.rank].waves.length) nextWave(w, sim); else endTrial(w, sim, true); } }
  if (w.clock.tick % 10) return; for (const q of mine(w, me.person)) { const t = q.taken[me.person]; if (q.kind === 'scout' && !t.n && dist(me.x, me.y, q.x, q.y) < 10) { t.n = 1; sim.news.push({ key: 'scouted' }); } if (!t.told && ready(w, q, me.person)) { t.told = true; if (q.kind !== 'scout') sim.news.push({ key: q.tale ? 'quest_tale' : 'quest_ready', who: q.giver }); } }
}

/* ---- the guild's day ---- */
HANDLERS.board = (w, _, sim) => {
  schedule(w, DAY_TICKS, 'board', {}); const hall = hallOf(w), hero = w.people[w.player.person], r = ix(hero.rank), g = hero.guild; hall.gold = Math.max(hall.gold, Math.min(150 * 2 ** r, hall.gold + 40 * 2 ** r));   // sent by the guild in the capital until there is a real economy
  if (g?.sponsor && dayOf(w) - g.last > SPONSOR_DAYS) { sim.news.push({ key: 'sponsor_end', who: byKey(w, g.sponsor).id }); g.sponsor = null; sim.changed(hero.id); } post(w, sim.land);
};
HANDLERS.rivals = (w, _, sim) => { schedule(w, DAY_TICKS, 'rivals', {}); for (const f of Object.values(w.factions)) if (f.kind === 'party' && !f.quest) choose(w, sim, f); };
HANDLERS.rivalback = (w, { party, quest }, sim) => { const f = w.factions[party]; if (f) comeBack(w, sim, f, quest); };
HANDLERS.questend = (w, { quest }, sim) => {
  const q = w.quests[quest]; if (!q) return; const me = w.people[w.player.person]; if (ready(w, q, me.id)) { q.until = w.clock.tick + DAY_TICKS; schedule(w, DAY_TICKS, 'questend', { quest }); return; }   // done, only not reported yet
  if (q.taken[me.id]) { if (!spoiled(q, me.id)) me.guild.rep = Math.max(0, me.guild.rep - 2); sim.news.push({ key: 'quest_late' }); } drop(w, q);
};
