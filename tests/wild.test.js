import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, playerActor, simHash, addItem } from '../src/world/world.js';
import { Sim } from '../src/sim/sim.js';
import { command, nearbyAction } from '../src/sim/commands.js';
import { pack, problem, unpack } from '../src/save/schema.js';
import { hamletOf } from '../src/world/hamlet.js';
import { densNear, findOf, findsNear, guardOf, stands } from '../src/world/finds.js';
import { findsMorning } from '../src/sim/finds.js';
import { onFall } from '../src/sim/dungeon.js';
import { catchUp, stepNow } from '../src/sim/journey.js';
import { STEPS } from '../src/data/journey.js';
import { FINDS, LOOTS, WARES, FOODS, CAMP_DAYS, NAMES, PLIGHTS, LORE } from '../src/data/wild.js';
import { ITEMS } from '../src/data/items.js';
import { DAY_TICKS } from '../src/core/clock.js';
import { LANGS } from '../src/i18n/i18n.js';
import { findPath } from '../src/world/path.js';
import { dist } from '../src/core/math.js';
import { shore } from '../src/world/gen.js';

import fs from 'node:fs';

const make = (seed = 'seri') => { const w = createWorld({ seed }), sim = new Sim(w), a = playerActor(w), h = hamletOf(w.seed), all = findsNear(w.seed, h.cx, h.cy, 260); return { w, sim, a, h, all, me: w.people[a.person] }; };
const go = ({ sim, a }, f, part, r = 1.25) => { const p = f.parts.find(p => p.kind === part) || f; for (let i = 0; i < 40; i++) { const x = p.x + r * Math.cos(i * .7), y = p.y + r * Math.sin(i * .7); if (sim.land.free(x, y)) { Object.assign(a, { x, y, foe: null, order: null, move: null, pose: null, hp: 999 }); return; } } throw new Error('no room at ' + f.id); };
const calm = (s, kind, plight) => s.all.find(f => f.kind === kind && (!plight || f.plight === plight) && !densNear(s.w, f.x, f.y, 18).some(d => d.key !== f.id));

test('something to find is never far, and never in water or on settled ground', () => {
  for (const seed of ['seri', 'bulan', 'k3']) { const { w, sim, h, all } = make(seed), kinds = new Set(all.map(f => f.kind)); assert.deepEqual([...kinds].sort(), Object.keys(FINDS).sort()); let near = 0, n = 0;
    for (let x = -80; x <= 80; x += 16) for (let y = -80; y <= 80; y += 16) { n++; if (all.some(f => dist(h.cx + x, h.cy + y, f.x, f.y) < 30)) near++; } assert.ok(near / n > .9, `${seed} ${near}/${n}`);
    for (const f of all) { assert.ok(shore(w.seed, f.x, f.y) > .8); assert.equal(findOf(w.seed, f.id).kind, f.kind); } assert.ok(sim.land.props(all[0].x - 4, all[0].y - 4, all[0].x + 4, all[0].y + 4).some(p => p.find === all[0].id)); }
});
test('treasure can be walked up to, and is given once, also after a reload', () => {
  const s = make(), { w, sim, a, me } = s; for (const f of s.all.filter(f => FINDS[f.kind].chest).slice(0, 14)) { const p = f.parts.find(p => p.kind === 'chest'); assert.ok([0, 1, 2, 3, 4, 5, 6, 7].some(i => sim.land.free(p.x + 1.1 * Math.cos(i * .785), p.y + 1.1 * Math.sin(i * .785))), f.id); }
  const f = calm(s, 'cache'); go(s, f, 'chest'); assert.equal(nearbyAction(sim, a.id).type, 'loot'); const gold = me.gold, r = command(sim, 'loot', { actor: a.id }); assert.ok(r.ok && me.gold === gold + r.gold && r.things.length); const again = unpack(pack(w)).world, t = new Sim(again); assert.equal(command(t, 'loot', { actor: a.id }).why, 'empty_chest'); assert.equal(again.people[me.id].gold, me.gold); assert.equal(problem(w), '');
});
test('a camp keeps its chest until the last goblin falls, and is taken again after some days', () => {
  const s = make(), { w, sim, a } = s, f = calm(s, 'camp'); go(s, f, 'chest'); assert.equal(command(sim, 'loot', { actor: a.id }).why, 'guarded'); sim.run(20); const L = w.lairs[f.id]; assert.ok(L.out.length >= 3);
  for (const id of [...L.out]) { const b = w.actors[id]; a.hp = 999; b.hp = .1; b.x = a.x + .8; b.y = a.y; command(sim, 'attack', { actor: a.id, foe: id }); for (let i = 0; i < 200 && w.actors[id]; i++) { a.hp = 999; sim.tick(); } } assert.ok(w.finds[f.id].won !== undefined); go(s, f, 'chest'); assert.ok(command(sim, 'loot', { actor: a.id }).ok); assert.equal(guardOf(w, f), null); w.clock.tick += (CAMP_DAYS + 1) * DAY_TICKS; findsMorning(w); assert.ok(guardOf(w, f)); assert.equal(w.finds[f.id].open, undefined);
});
test('stones and shrines', () => {
  const s = make(), { w, sim, a, me } = s, f = calm(s, 'stone'); go(s, f, 'pillar'); assert.deepEqual(command(sim, 'readstone', { actor: a.id }).lore, 0); assert.equal(command(sim, 'readstone', { actor: a.id }).ok, false); assert.equal(me.lore, 1);
  const q = calm(s, 'shrine'); go(s, q, 'crystal'); a.hp = 3; a.mp = 0; assert.ok(command(sim, 'pray', { actor: a.id }).ok); assert.ok(a.hp > 30 && a.mp > 10); assert.equal(command(sim, 'pray', { actor: a.id }).why, 'prayed'); assert.ok(s.all.filter(f => FINDS[f.kind].read).length >= LORE);
});
test('people by the road ask, thank once and move on without a trace', () => {
  const s = make(), { w, sim, a, me } = s; for (const [plight, need] of [['hungry', 'bread'], ['hurt', 'potion_red'], ['bard']]) {
    const f = calm(s, 'stranger', plight); go(s, f, null, 1.3); sim.run(20); const who = w.finds[f.id].who, p = w.people[who]; assert.equal(p.wild, f.id); assert.equal(problem(w), ''); assert.ok(command(sim, 'talk', { actor: a.id, who }).ok);
    for (const i of Object.values(w.items)) if (i.at.person === me.id && !i.at.slot && ITEMS[i.kind].heal | FOODS.includes(i.kind) | i.kind === 'potion_red') delete w.items[i.id]; if (need) { assert.equal(command(sim, 'aid', { actor: a.id, who }).ok, false); addItem(w, need, { person: me.id }); }
    const gold = me.gold, r = command(sim, 'aid', { actor: a.id, who }); assert.ok(r.ok, r.why); assert.equal(me.gold, gold + r.gold); if (plight !== 'hurt') assert.ok(w.finds[r.tip].heard !== undefined); assert.equal(command(sim, 'aid', { actor: a.id, who }).ok, false);
    a.x += 60; while (!sim.land.free(a.x, a.y)) a.x++; sim.run(40); assert.equal(w.people[who], undefined); assert.equal(me.known[who], undefined); assert.ok(!Object.values(w.items).some(i => i.at.person === who)); assert.equal(problem(w), ''); a.hp = 999; }
});
test('a pedlar sells each thing once and has others some days later', () => {
  const s = make(), { w, sim, a, me } = s, f = calm(s, 'pedlar'); go(s, f, null, 1.3); sim.run(20); const who = w.finds[f.id].who; me.gold = 500; let kind; for (const k of WARES) { const r = command(sim, 'barter', { actor: a.id, who, kind: k }); if (r.ok) { kind = k; break; } } assert.ok(kind); assert.ok(me.gold < 500); assert.equal(command(sim, 'barter', { actor: a.id, who, kind }).why, 'gone'); assert.equal(problem(w), ''); me.gold = 0; assert.ok(WARES.every(k => !command(sim, 'barter', { actor: a.id, who, kind: k }).ok));
});
test('settled land swallows what stood there', () => { const s = make(), { w, all } = s, f = all[3]; w.plots.x = { x: f.x, y: f.y }; assert.equal(stands(w, f), false); });
test('the story moves by what the world shows, gives its reward once, and skips what is done', () => {
  const { w, sim, a, h, me } = make(); assert.equal(stepNow(w).key, 'arrive'); Object.assign(a, { x: h.cx, y: h.cy }); while (!sim.land.free(a.x, a.y)) a.x += .5; sim.run(20); assert.equal(stepNow(w).key, 'mira'); assert.ok(sim.news.some(n => n.key === 'step'));
  const pots = () => Object.values(w.items).filter(i => i.kind === 'potion_red' && i.at.person === me.id).reduce((n, i) => n + i.n, 0), was = pots(); me.known[Object.values(w.people).find(p => p.who === 'mira').id] = 1; sim.run(60); assert.equal(pots(), was + 2); assert.equal(stepNow(w).key, 'fight'); const t = new Sim(unpack(pack(w)).world); t.run(40); assert.equal(stepNow(t.world).key, 'fight'); me.wins = 3; catchUp(w); assert.equal(stepNow(w).key, 'guild');
  w.journey.n = 7; w.dungeons.dg0.found = false; sim.run(20); assert.ok(w.dungeons.dg0.found);
});
test('the same world with the same visits stays the same', () => { const run = () => { const s = make('sama'); for (const f of s.all.slice(0, 5)) { go(s, f, null, 2.4); s.sim.run(60); } return simHash(s.w); }; assert.equal(run(), run()); });
test('bad finds in a save are refused', () => { const bad = f => { const { w } = make(); f(w); return problem(w); }; assert.ok(bad(w => { w.finds['w999999,1x'] = {}; })); assert.ok(bad(w => { w.journey.n = 99; })); assert.ok(bad(w => { w.people[w.player.person].wild = 'w0,0'; })); });
test('every find, step, need and ware has its words in both languages', () => { for (const [l, [, T]] of Object.entries(LANGS)) { const need = [...Object.keys(FINDS).map(k => 'fd_' + k), ...Array.from({ length: NAMES }, (_, i) => 'fa_' + i), ...Array.from({ length: LORE }, (_, i) => 'lore_' + i), ...STEPS.flatMap(s => ['st_' + s.key, `st_${s.key}_d`, `st_${s.key}_e`]), ...PLIGHTS.flatMap(p => ['pl_' + p, 'ty_' + p, 'aid_' + p]), ...[...WARES, ...FOODS, ...LOOTS.flat(), ...STEPS.flatMap(s => Object.keys(s.gives || {}))].map(k => 'it_' + k)]; for (const k of need) assert.ok(T[k], l + ' ' + k); } });
test('a real version 8 save opens with its village, the story at the right step, and runs on', () => { const text = fs.readFileSync(new URL('./fixtures/save-v8.json', import.meta.url), 'utf8'), old = JSON.parse(text).world, w = unpack(text).world; assert.equal(old.v, 8); assert.equal(w.v, 9); assert.deepEqual(Object.keys(w.land), Object.keys(old.land)); assert.equal(simHash(w), simHash(unpack(text).world)); assert.ok(w.journey.n < STEPS.length); new Sim(w).run(1200); assert.equal(problem(w), ''); });
