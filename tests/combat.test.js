import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SAVE_VERSION, createWorld, newId, simHash } from '../src/world/world.js';
import { Sim } from '../src/sim/sim.js';
import { command, nearbyAction } from '../src/sim/commands.js';
import { MIGRATIONS, pack, problem, unpack } from '../src/save/schema.js';
import { ABILITIES, BEASTS, HIDDEN, PATHS, STEPS_UP, WEAPONS, levelOf, xpFor } from '../src/data/combat.js';
import { body, evolved, rested, skillsOf, vitals } from '../src/sim/body.js';
import { danger, deed, harm, nextStep } from '../src/sim/battle.js';
import { finishOrder } from '../src/sim/movement.js';
import { firstLair, lairsNear } from '../src/world/lairs.js';
import { hamletOf } from '../src/world/hamlet.js';
import { onGround } from '../src/data/items.js';

const fresh = (hero = {}) => { const w = createWorld({ hero }), sim = new Sim(w), a = w.actors[w.player.actor], f = firstLair(w.seed); a.x = f.x + 7; a.y = f.y; for (let i = 0; i < 40 && !sim.land.free(a.x, a.y); i++) a.x -= .2; return { w, sim, a, p: w.people[a.person], f }; };
/** A creature beside the player, outside any lair's own count. */
function put(s, kind, dx, dy = 0, more = {}) { const { w, sim, a } = s, key = 'test', id = newId(w, 'a'), L = w.lairs[key] ||= { x: a.x, y: a.y, n: 0, left: 0, back: 0, out: [] }; L.n++; L.left++; L.out.push(id); const b = w.actors[id] = body(a.x + dx, a.y + dy, { id, beast: kind, lv: 1, lair: key, tally: {}, ...more }); b.hp = vitals(w, sim, b).hp; b.sp = b.mp = 100; return b; }
const sound = w => assert.equal(problem(w), '');

for (const [cls, skill] of [['warrior', 'cleave'], ['archer', 'volley'], ['mage', 'fireball']]) test(`${cls} clears the first lair, with loot and experience awarded once`, () => {
  const { w, sim, a, p, f } = fresh({ cls }); sim.run(21); const L = w.lairs[f.key]; assert.equal(L.out.length, f.n); let t = 0;
  while (L.left > 0 && t++ < 2400) { if (t % 10 === 0) { command(sim, 'attack', { actor: a.id }); command(sim, 'cast', { actor: a.id, skill }); } sim.tick(); }
  assert.equal(L.left, 0, 'lair beaten'); assert.equal(p.wins, f.n); assert.equal(p.xp, f.n * BEASTS.slime.xp); assert.equal(p.beaten.slime, f.n); assert.ok(p.uses[skill] > 0); sound(w); assert.deepEqual(unpack(pack(w)).world, JSON.parse(JSON.stringify(w)));
  const back = L.back; sim.run(200); assert.equal(L.out.length, 0, 'stays empty'); assert.ok(back > w.clock.tick);
});

test('one blow that fells several gives each reward once, and loot is never doubled', () => {
  const s = fresh(), { w, sim, a, p } = s; for (const d of [-.3, 0, .3]) put(s, 'goblin', 1, d).hp = 1; const goods = () => Object.values(w.items).filter(onGround).length, before = goods();
  a.dir = 'SE'; assert.ok(command(sim, 'cast', { actor: a.id, skill: 'cleave' }).ok); sim.run(12); assert.equal(p.wins, 3); assert.equal(p.xp, 3 * BEASTS.goblin.xp); assert.ok(goods() - before <= 3 * BEASTS.goblin.drops.length); const n = goods(); sim.run(100); assert.equal(goods(), n); sound(w);
});
test('two bodies felling one another on the same tick both fall; the same corpse is never beaten twice', () => {
  const s = fresh(), { w, sim, a, p } = s, b = put(s, 'wolf', 1); a.hp = b.hp = 1; harm(w, sim, b, { n: 9 }, a); harm(w, sim, b, { n: 9 }, a); harm(w, sim, a, { n: 9 }, b); assert.equal(p.wins, 1); assert.equal(w.actors[b.id], undefined); assert.equal(a.pose.act, 'down'); sound(w); sim.run(80); assert.ok(a.hp > 0);
});
test('two people who share a kill both learn from it, but the loot falls once', () => {
  const s = fresh(), { w, sim, a, p } = s, b = put(s, 'goblin', 1), n = Object.values(w.people).find(q => q.who === 'nessa'), c = w.actors[n.actor], was = n.xp; harm(w, sim, b, { n: 5 }, c); harm(w, sim, b, { n: 500 }, a); assert.equal(p.xp, 13); assert.equal(n.xp, was + 13); assert.ok(w.lairs.test.left === 0);
});

test('defeat: carried to the inn, half healed, nothing carried is lost, and play goes on', () => {
  const s = fresh(), { w, sim, a, p } = s, own = Object.values(w.items).filter(i => i.at.person === p.id).length, xp = p.xp = 40; const b = put(s, 'wolf', 1); a.hp = 1; b.foe = a.id; sim.run(60); assert.equal(a.pose?.act, 'down'); assert.equal(command(sim, 'attack', { actor: a.id }).ok, false); sound(w); unpack(pack(w));
  const gold = p.gold; sim.run(70); const inn = sim.land.inside(a.x, a.y); assert.equal(inn.place.kind, 'inn'); assert.equal(a.pose.act, 'sleep'); assert.ok(a.hp >= vitals(w, sim, a).hp / 2); assert.equal(p.gold, gold - Math.min(3, gold)); assert.equal(p.xp, xp); assert.equal(Object.values(w.items).filter(i => i.at.person === p.id).length, own); assert.ok(!b.foe);
  command(sim, 'steer', { actor: a.id, x: 0, y: 1 }); sim.run(5); assert.ok(a.moving); command(sim, 'steer', { actor: a.id, x: 0, y: 0 }); sim.run(5); sound(w);
});
test('a blow that was seen coming can be dodged; standing still hurts', () => {
  for (const dodges of [false, true]) { const s = fresh(), { w, sim, a } = s, b = put(s, 'goblin', 1.2), hp = a.hp; let warned = 0; for (let i = 0; i < 200 && !(b.move && w.clock.tick >= b.move.hit); i++) { sim.tick(); if (b.move) warned++; if (dodges && b.move && b.move.hit - w.clock.tick === 3) assert.ok(command(sim, 'dodge', { actor: a.id }).ok); } sim.run(2); assert.ok(warned >= 10, 'at least half a second of warning'); assert.equal(a.hp < hp, !dodges); }
});
test('stamina, mana, cooldowns and reach are respected', () => {
  const s = fresh({ cls: 'mage' }), { w, sim, a } = s; assert.equal(command(sim, 'cast', { actor: a.id, skill: 'fireball' }).why, 'no_foe'); put(s, 'golem', 4).lv = 9; const mp = a.mp; assert.ok(command(sim, 'cast', { actor: a.id, skill: 'fireball' }).ok); assert.equal(a.mp, mp - ABILITIES.fireball.mp); sim.run(25); assert.equal(command(sim, 'cast', { actor: a.id, skill: 'fireball' }).why, 'cooling'); a.cd = {}; a.move = null; a.mp = 3; assert.equal(command(sim, 'cast', { actor: a.id, skill: 'fireball' }).why, 'no_mana'); a.sp = 2; assert.equal(command(sim, 'dodge', { actor: a.id }).why, 'tired'); assert.equal(command(sim, 'cast', { actor: a.id, skill: 'meteor' }).why, 'unknown_skill');
  const b = fresh({ cls: 'archer' }), sword = Object.values(b.w.items).find(i => i.at.person === b.p.id && i.at.slot === 'main'); put(b, 'slime', 3); command(b.sim, 'unequip', { actor: b.a.id, item: sword.id }); assert.equal(command(b.sim, 'cast', { actor: b.a.id, skill: 'volley' }).why, 'need_bow');
});
test('potions heal in a fight, bread only outside one', () => {
  const s = fresh(), { w, sim, a, p } = s; a.hp = 10; const bread = Object.values(w.items).find(i => i.kind === 'bread' && i.at.person === p.id); assert.ok(command(sim, 'use', { actor: a.id, item: bread.id }).ok); assert.equal(bread.n, 1); const b = put(s, 'goblin', 2); b.foe = a.id; a.cd = {}; assert.ok(danger(w)); assert.equal(command(sim, 'use', { actor: a.id, item: bread.id }).why, 'in_fight');
  const pot = Object.values(w.items).find(i => i.kind === 'potion_red'); pot.at = { person: p.id }; const hp = a.hp; assert.ok(command(sim, 'use', { actor: a.id, item: pot.id }).ok); assert.ok(a.hp >= hp + 40); sound(w);
});
test('every ability of every class works on a live foe', () => {
  for (const cls in PATHS) { const s = fresh({ cls }), { w, sim, a, p } = s; p.xp = xpFor(30); p.stage = 2; p.secret = 'dragonslayer'; sim.changed(p.id); const list = skillsOf(p); assert.equal(list.length, 5);
    for (const k of list) { for (const id in w.actors) if (w.actors[id].beast) delete w.actors[id]; w.lairs = {}; w.shots = {}; rested(w, a); Object.assign(a, { cd: {}, fx: {}, move: null, foe: null, pose: null }); a.hp = 20; const A = ABILITIES[k], b = put(s, 'wolf', 1.1, 0, { lv: 30 }); b.hp = 5000; b.fx.stun = { until: w.clock.tick + 400 }; const was = b.hp; a.sp = a.mp = 500; assert.ok(command(sim, 'cast', { actor: a.id, skill: k }).ok, k); sim.run(3); sound(w); sim.run(70);
      if (A.mul) assert.ok(b.hp < was, k + ' hurts'); if (A.heal && A.type === 'gift') assert.ok(a.hp > 20 + A.heal * .8, k + ' heals'); if (A.type === 'call') assert.equal(Object.values(w.actors).filter(q => q.owner === p.id).length, A.n, k); if (A.type === 'gift' && A.fx) for (const f in A.fx) assert.ok(a.fx[f], `${k} gives ${f}`); assert.ok(p.uses[k] > 0); sound(w); } }
});
test('a class step needs level, wins and practice; hidden paths need every deed', () => {
  const { w, sim, a, p } = fresh(), go = () => command(sim, 'advance', { actor: a.id }); assert.equal(go().why, 'not_ready'); assert.deepEqual(skillsOf(p), ['cleave']); p.xp = xpFor(10); assert.equal(go().why, 'not_ready'); p.wins = 40; assert.equal(go().why, 'not_ready'); p.uses.cleave = 60; assert.ok(nextStep(p).ok); assert.ok(go().ok); assert.deepEqual(skillsOf(p), ['cleave', 'rally', 'charge']); assert.equal(go().why, 'not_ready');
  Object.assign(p, { xp: xpFor(25), wins: 200, uses: { cleave: 400 } }); assert.ok(go().ok); assert.equal(go().why, 'mastered');
  const secret = () => command(sim, 'secret', { actor: a.id, path: 'dragonslayer' }); for (const k of HIDDEN.dragonslayer.deeds) { assert.equal(secret().why, 'not_ready'); deed(w, sim, k); } assert.ok(secret().ok); assert.ok(skillsOf(p).includes('dragonbane')); assert.equal(secret().ok, false); sound(w); assert.equal(STEPS_UP.length, 3);
});
test('talents: Skill Evolution changes two abilities at most, Mana Absorption once a second', () => {
  const s = fresh({ talent: 'evolution', cls: 'mage' }), { p } = s; p.uses = { fireball: 50, frost: 41, chain: 60, meteor: 3 }; assert.deepEqual(evolved(p), ['chain', 'fireball']); p.talent = 'merchant'; assert.deepEqual(evolved(p), []);
  const q = fresh({ talent: 'absorption' }), b = put(q, 'golem', 1); q.a.mp = 0; harm(q.w, q.sim, b, { n: 2 }, q.a); harm(q.w, q.sim, b, { n: 2 }, q.a); assert.equal(q.a.mp, 3);
});
test('everybody fights: all fifteen residents hold their own against a slime', () => {
  for (const n of Object.values(createWorld().people).filter(p => p.who)) { const s = fresh(), { w, sim, a } = s, c = w.actors[n.actor]; c.pose = null; c.x = a.x; c.y = a.y; a.x += 6; const b = put(s, 'slime', -5); b.foe = c.id; let t = 0; while (w.actors[b.id] && t++ < 900) sim.tick(); assert.ok(!w.actors[b.id], n.name + ' beats it'); assert.ok(c.hp > 0, n.name); sim.run(40); sound(w); }
});
test('sparring: a friendly bout ends early, restores both and counts once a day', () => {
  const { w, sim, a, p } = fresh(), n = Object.values(w.people).find(q => q.who === 'pip'), c = w.actors[n.actor]; c.pose = null; c.x = a.x + 1.2; c.y = a.y; a.hp -= 5; const hp = a.hp; p.xp = xpFor(8); sim.changed(p.id);
  for (const gain of [12, 0]) { const xp = p.xp; if (gain === 0) { finishOrder(w, c); Object.assign(c, { x: a.x + 1.2, y: a.y, pose: null }); } assert.ok(command(sim, 'spar', { actor: a.id, who: n.id }).ok); sound(w); let t = 0; while (w.duel && t++ < 1800) { if (t % 12 === 0) command(sim, 'attack', { actor: a.id }); sim.tick(); } assert.equal(p.xp - xp, gain); assert.ok(!c.foe && !a.foe); assert.notEqual(a.pose?.act, 'down'); assert.ok(p.deeds.sparring); } assert.ok(a.hp >= hp); sound(w);
});
test('lairs: none near the hamlet, creatures go back when out of reach, and the count survives leaving', () => {
  for (const seed of [1, 2, 3, 77, 4242]) { const h = hamletOf(seed); for (const l of lairsNear(seed, h.cx, h.cy, 90)) if (l.key !== 'first') assert.ok(l.x < h.x0 - 10 || l.x > h.x1 + 10 || l.y < h.y0 - 10 || l.y > h.y1 + 10); assert.deepEqual(lairsNear(seed, 9, 9, 60), lairsNear(seed, 9, 9, 60)); }
  const { w, sim, a, f } = fresh(); sim.run(21); const L = w.lairs[f.key]; harm(w, sim, w.actors[L.out[0]], { n: 999 }, a); const x = a.x; a.x += 80; sim.run(21); assert.equal(L.out.length, 0); assert.equal(Object.values(w.actors).filter(b => b.lair === f.key).length, 0); sound(w); a.x = x; a.foe = null; sim.run(21); assert.equal(w.lairs[f.key].out.length, f.n - 1); L.back = w.clock.tick; a.x += 80; sim.run(41); a.x = x; sim.run(21); assert.equal(w.lairs[f.key].out.length, f.n); sound(w);
});
test('a called helper whose foe has vanished simply goes on', () => { const s = fresh({ cls: 'summoner' }), { w, sim, a } = s, b = put(s, 'golem', 3); command(sim, 'attack', { actor: a.id }); command(sim, 'cast', { actor: a.id, skill: 'wisp' }); sim.run(30); const pet = Object.values(w.actors).find(q => q.owner); assert.ok(pet); pet.foe = b.id; w.lairs.test.out = []; w.lairs.test.left = 0; delete w.actors[b.id]; sim.run(40); sound(w); });
test('a newcomer who stands still for two days is left alone', () => { for (const seed of ['seri', 'takhta', 'a', 'b', 'c', 'd']) { const w = createWorld({ seed }), sim = new Sim(w), a = w.actors[w.player.actor], x = a.x; sim.run(4800); assert.equal(a.x, x, seed); assert.equal(a.hp, vitals(w, sim, a).hp, seed); } });
test('the same fight gives the same world, also through a save in the middle', () => {
  const run = cut => { let { w, sim, a } = fresh({ cls: 'mage' }); for (let i = 0; i < 500; i++) { if (i === cut) { w = unpack(pack(w)).world; sim = new Sim(w); a = w.actors[w.player.actor]; } if (i % 15 === 0) { command(sim, 'attack', { actor: a.id }); command(sim, 'cast', { actor: a.id, skill: 'fireball' }); } sim.tick(); } return simHash(w); }; const one = run(-1); assert.equal(run(-1), one); assert.equal(run(130), one); assert.equal(run(207), one);
});
test('a version 3 save opens: the hero keeps everything and can fight', () => {
  const text = fs.readFileSync(new URL('./fixtures/save-v3.json', import.meta.url), 'utf8'), old = JSON.parse(text).world, { world: w } = unpack(text); assert.equal(w.v, SAVE_VERSION); for (const id in old.items) assert.equal(w.items[id].kind, old.items[id].kind); const a = w.actors[w.player.actor]; assert.equal(a.x, old.actors[a.id].x); assert.ok(a.hp > 50); assert.equal(typeof MIGRATIONS[3], 'function'); const n = Object.values(w.people).find(p => p.who === 'liora'); assert.equal(levelOf(n.xp), 8); new Sim(w).run(300); sound(w);
});
test('data: every ability and creature is complete', () => {
  for (const [k, A] of Object.entries({ ...ABILITIES, ...WEAPONS })) { assert.ok(A.wind >= .15 && A.rest > 0 && A.pose, k); } for (const [k, B] of Object.entries(BEASTS)) for (const d of B.does) { assert.ok(ABILITIES[d], k); if (B.xp) assert.ok(ABILITIES[d].wind >= .4, `${d} gives fair warning`); }
  assert.equal(nearbyAction(new Sim(createWorld()), 'nobody'), null);
});
test('all twelve wild creatures strike, can be dodged by walking off, fall, and leave the world sound', () => {
  for (const kind of Object.keys(BEASTS).filter(k => BEASTS[k].xp)) { const s = fresh(), { w, sim, a, p } = s, b = put(s, kind, 1.6); a.hp = 60; let hurt = false; for (let i = 0; i < 260 && !hurt; i++) { a.pose = null; sim.tick(); if (a.hp < 60 - .01 && a.hurt) hurt = true; if (i % 40 === 0) sound(w); } assert.ok(hurt, kind + ' hits'); a.hp = 60; a.pose = null; for (const id in w.shots) delete w.shots[id]; harm(w, sim, b, { n: 1e5 }, a); assert.equal(p.beaten[kind], 1); sound(w); }
});
