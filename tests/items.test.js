import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { createWorld, playerActor, addItem, checksum, simHash } from '../src/world/world.js';
import { Sim } from '../src/sim/sim.js'; import { command, nearbyAction } from '../src/sim/commands.js';
import { pack, unpack, problem } from '../src/save/schema.js'; import { attributes, load, pace, wornBy } from '../src/sim/person.js';
import { ANCESTRIES, CLASSES, DEFAULT_HERO, TALENTS } from '../src/data/people.js'; import { ITEMS } from '../src/data/items.js'; import { hash } from '../src/core/rng.js';
const setup = (hero = {}, seed = 'kit') => { const w = createWorld({ seed, hero }), s = new Sim(w), a = playerActor(w); return { w, s, a, do: (c, o) => command(s, c, { actor: a.id, ...o }), find: k => Object.values(w.items).find(i => i.kind === k && i.at.person === a.person) || Object.values(w.items).find(i => i.kind === k && i.at.x !== undefined), worn: () => Object.fromEntries(Object.entries(wornBy(w, a.person)).map(([k, i]) => [k, i.kind])) }; };
const grab = (g, k) => { const i = g.find(k); i.at = { x: g.a.x, y: g.a.y }; assert.ok(g.do('pickup', { item: i.id }).ok); return i; };

test('every ancestry and class starts sound, dressed and armed, on dry finds', () => {
  for (const ancestry in ANCESTRIES) for (const cls in CLASSES) { const g = setup({ ancestry, cls }, ancestry + cls); assert.equal(problem(g.w), ''); assert.equal(g.worn().main, CLASSES[cls].main); assert.equal(g.w.people[g.a.person].gold, 12); for (const i of Object.values(g.w.items)) if (i.at.x) assert.ok(g.s.land.free(i.at.x, i.at.y)); }
});
test('swap sword, cloak and boots during a journey: the walk and the person are untouched', () => {
  const run = swap => { const g = setup(); for (const k of ['cloak_moss', 'cloak_teal', 'boots_travel']) grab(g, k); addItem(g.w, 'dagger', { person: g.a.person }); const who = () => JSON.stringify({ ...g.w.people[g.a.person], xp: 0 }), gear = () => Object.values(g.w.items).filter(i => !g.w.people[i.at.person]?.wild).length, p = who(), n = gear(); g.do('move', { x: g.a.x - 9, y: g.a.y + 4 }); const path = [];
    for (let i = 0; i < 80; i++) { g.s.tick(); path.push(g.a.x, g.a.y); if (swap) for (const k of [['cloak_moss', 'cloak_teal'], ['boots_travel', 'boots_worn'], ['dagger', 'sword_rusty']]) assert.ok(g.do('equip', { item: g.find(k[i % 2]).id }).ok); }
    assert.equal(who(), p); assert.equal(gear(), n); assert.equal(problem(g.w), ''); return path; };
  assert.deepEqual(run(true), run(false));
});
test('wrong slots, other people\'s things and nonsense are refused without any change', () => {
  const g = setup(), before = simHash(g.w), sword = g.find('sword_rusty').id, bread = g.find('bread').id, far = g.find('cloak_moss').id;
  assert.equal(g.do('equip', { item: sword, slot: 'head' }).why, 'wrong_slot'); assert.equal(g.do('equip', { item: bread }).why, 'wrong_slot'); assert.equal(g.do('equip', { item: far }).why, 'not_yours'); assert.equal(g.do('equip', { item: 'toString' }).why, 'not_yours'); assert.equal(g.do('drop', { item: far }).why, 'not_yours'); assert.equal(g.do('pickup', { item: sword }).why, 'gone'); g.w.items[far].at = { x: g.a.x + 5, y: g.a.y }; assert.equal(g.do('pickup', { item: far }).why, 'far'); assert.equal(g.do('unequip', { item: bread }).why, 'not_yours'); assert.equal(problem(g.w), '');
});
test('two-handed things free both hands, and a shield puts them away', () => {
  const g = setup({ cls: 'guardian' }); const st = addItem(g.w, 'staff_ash', { person: g.a.person }); assert.ok(g.do('equip', { item: st }).ok); assert.equal(g.worn().main, 'staff_ash'); assert.equal(g.worn().off, undefined);
  assert.ok(g.do('equip', { item: Object.values(g.w.items).find(i => i.kind === 'buckler' && i.at.person).id }).ok); assert.equal(g.worn().main, undefined); assert.equal(g.worn().off, 'buckler');
});
test('a full pack refuses more, and nothing is lost when a swap does not fit', () => {
  const g = setup({ cls: 'guardian' }), me = g.a.person; while (load(g.w, me).used < 12) addItem(g.w, 'ring_brass', { person: me }); const h = simHash(g.w), extra = addItem(g.w, 'dagger', { x: g.a.x, y: g.a.y }), sword = g.find('sword_rusty');
  assert.equal(g.do('pickup', { item: extra }).why, 'full'); delete g.w.items[extra]; assert.equal(g.do('unequip', { item: sword.id }).why, 'full'); assert.equal(sword.at.slot, 'main');
  const ring = Object.values(g.w.items).find(i => i.kind === 'ring_brass' && i.at.person); delete g.w.items[ring.id]; const staff = addItem(g.w, 'staff_ash', { person: me }); assert.equal(g.do('equip', { item: staff }).why, 'full', 'sword and shield need two places, one is free'); assert.deepEqual([g.worn().main, g.worn().off], ['sword_rusty', 'buckler']); assert.equal(problem(g.w), '');
  assert.equal(load(setup({ talent: 'storage' }).w, 'p1').room, 22); const k = setup(), p = grab(k, 'pack_canvas'); k.do('equip', { item: p.id }); assert.equal(load(k.w, k.a.person).room, 20);
});
test('drop and pick up: same object, saved once, wherever the save happens', () => {
  const g = setup(), i = g.find('sword_rusty'); assert.ok(g.do('drop', { item: i.id }).ok); assert.equal(g.worn().main, undefined); const act = nearbyAction(g.s, g.a.id); assert.deepEqual(act, { type: 'pickup', item: i.id, kind: 'sword_rusty' });
  const b = unpack(pack(g.w)).world, s = new Sim(b); assert.equal(Object.values(b.items).filter(x => x.kind === 'sword_rusty' && !x.at.place).length, 1); assert.ok(command(s, 'pickup', { ...act, actor: g.a.id }).ok); assert.equal(command(s, 'pickup', { ...act, actor: g.a.id }).why, 'gone'); const c = unpack(pack(b)).world; assert.equal(c.items[i.id].at.person, g.a.person); assert.equal(Object.keys(c.items).length, Object.keys(g.w.items).length);
});
test('stacks and coins merge without making or losing any', () => {
  const g = setup(), me = g.a.person, b = addItem(g.w, 'bread', { x: g.a.x, y: g.a.y }, 5); g.do('pickup', { item: b }); assert.equal(g.find('bread').n, 7); assert.equal(g.w.items[b], undefined); const c = addItem(g.w, 'coins', { x: g.a.x, y: g.a.y }, 9); g.do('pickup', { item: c }); assert.equal(g.w.people[me].gold, 21); assert.equal(g.do('pickup', { item: c }).ok, false); assert.equal(g.w.people[me].gold, 21);
});
test('a thousand random swaps, drops, pickups and reloads keep every object exactly once', () => {
  let g = setup({ cls: 'guardian' }); for (const i of Object.values(g.w.items)) if (i.at.x !== undefined && i.kind !== 'coins') i.at = { x: g.a.x, y: g.a.y }; const count = w => Object.values(w.items).map(i => i.id + i.kind + i.n).sort().join(), all = count(g.w);
  for (let n = 0; n < 1000; n++) { const ids = Object.keys(g.w.items), item = ids[Math.floor(hash(3, n, 0, 1) * ids.length)]; if (g.w.items[item].kind === 'coins') continue; command(g.s, ['equip', 'unequip', 'drop', 'pickup'][Math.floor(hash(3, n, 0, 2) * 4)], { actor: g.a.id, item }); if (n % 50 === 0) { const w = unpack(pack(g.w)).world; g = { w, s: new Sim(w), a: playerActor(w) }; } assert.equal(problem(g.w), ''); } assert.equal(count(g.w), all);
});
test('attributes, weight and pace', () => {
  const g = setup({ ancestry: 'dwarf', cls: 'warrior', trait: 'brawny' }), p = g.w.people[g.a.person]; assert.deepEqual(attributes(p), { str: 8, agi: 4, vit: 7, mind: 5, will: 5, cha: 5 }); const v = pace(g.w, p.id); for (let i = 0; i < 9; i++) addItem(g.w, 'buckler', { person: p.id }); g.w.people[p.id].trait = 'curious'; for (let i = 0; i < 9; i++) addItem(g.w, 'buckler', { person: p.id }); assert.ok(load(g.w, p.id).over); assert.ok(pace(g.w, p.id) < v * .7);
});
test('a version 1 save opens with the same world, clothes on, and once only', () => {
  const text = fs.readFileSync(new URL('./fixtures/save-v1.json', import.meta.url), 'utf8'), old = JSON.parse(text).world, w = unpack(text).world, again = unpack(text).world; assert.equal(checksum(w), checksum(again)); assert.equal(w.v, 9); assert.equal(problem(w), '');
  const a = playerActor(w), b = old.actors[old.player.actor]; assert.deepEqual([a.id, a.x, a.y, a.order, w.clock.tick, w.name], [b.id, b.x, b.y, b.order, old.clock.tick, 'Dunia Lama']); assert.deepEqual(w.edits, old.edits); assert.deepEqual(w.events.filter(e => old.events.some(o => o.id === e.id)), old.events); assert.equal(w.people[a.person].name, 'Azlan'); assert.equal(wornBy(w, a.person).main.kind, 'sword_rusty'); const n = Object.keys(w.items).length; assert.equal(Object.keys(unpack(pack(w)).world.items).length, n); new Sim(w).run(2000); assert.equal(problem(w), '');
});
test('saves with impossible belongings are refused', () => {
  const bad = f => { const w = structuredClone(setup({ cls: 'guardian' }).w); f(w, Object.values(w.items).filter(i => i.at.person === w.player.person || i.at.x !== undefined)); return problem(w); }, of = (l, k) => l.find(i => i.kind === k);
  assert.ok(bad((w, l) => { of(l, 'sword_rusty').at.slot = 'head'; })); assert.ok(bad((w, l) => { of(l, 'cloak_moss').at = { person: 'p99' }; })); assert.ok(bad((w, l) => { of(l, 'bread').n = 0; })); assert.ok(bad((w, l) => { of(l, 'bread').kind = 'constructor'; })); assert.ok(bad((w, l) => { of(l, 'sword_rusty').kind = 'staff_ash'; })); assert.ok(bad(w => { w.people[w.player.person].look.hair = 99; })); assert.ok(bad(w => { w.people[w.player.person].gold = -1; })); assert.ok(bad((w, l) => { l[0].at.x = 1; }));
  for (const k in ITEMS) assert.ok(ITEMS[k].worth || k === 'parcel'); assert.ok(TALENTS[DEFAULT_HERO.talent].live);
});
