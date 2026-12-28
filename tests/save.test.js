import test from 'node:test'; import assert from 'node:assert/strict';
import { createWorld, playerActor, simHash, checksum, canonical } from '../src/world/world.js';
import { Sim } from '../src/sim/sim.js';
import { command } from '../src/sim/commands.js';
import { pack, unpack, problem, migrate } from '../src/save/schema.js';
import { Saves } from '../src/save/slots.js';
const mem = () => { const m = new Map(); return { m, get: async k => m.get(k), put: async es => { for (const [k, v] of es) m.set(k, v); } }; };
function busy() { const w = createWorld({ seed: 'busy', name: 'Seri' }), s = new Sim(w), a = playerActor(w); command(s, 'cairn', { actor: a.id });
  const p = s.land.props(a.x - 40, a.y - 20, a.x + 40, a.y + 30).find(q => q.kind === 'bramble' && s.land.free(q.x + .8, q.y)); a.x = p.x + .8; a.y = p.y; command(s, 'clear', { actor: a.id, prop: p.id }); command(s, 'move', { actor: a.id, x: a.x, y: a.y - 40 }); s.run(37); assert.ok(a.order); return { w, s }; }

test('saving mid-journey and loading continues exactly as if never closed', () => {
  const { w, s } = busy(), b = unpack(pack(w)).world; assert.equal(canonical(b), canonical(w)); s.run(9000); new Sim(b).run(9000); assert.equal(simHash(b), simHash(w));
});
test('damaged, edited, foreign and newer files are refused', () => {
  const t = pack(busy().w), f = JSON.parse(t), code = x => { try { unpack(typeof x === 'string' ? x : JSON.stringify(x)); return 'ok'; } catch (e) { return e.code; } };
  assert.equal(code(t), 'ok'); assert.equal(code(t.slice(0, -9)), 'damaged'); assert.equal(code({ app: 'other', world: {} }), 'foreign'); assert.equal(code('null'), 'foreign');
  assert.equal(code({ ...f, world: { ...f.world, name: 'x' } }), 'damaged'); assert.equal(code({ ...f, world: { ...f.world, v: 99 } }), 'newer');
  const bad = change => { const g = structuredClone(f); change(g.world); g.sum = checksum(g.world); return code(g); };
  assert.equal(bad(w => { w.actors[w.player.actor].x = null; }), 'damaged'); assert.equal(bad(w => { w.nextId = 2; }), 'damaged'); assert.equal(bad(w => { w.events = []; }), 'damaged');
  assert.equal(bad(w => { w.orders = {}; }), 'damaged'); assert.equal(bad(w => { w.player.actor = 'a99'; }), 'damaged'); assert.equal(bad(w => { w.clock.speed = 3; }), 'damaged');
  assert.equal(bad(w => { w.events[0].type = 'toString'; }), 'damaged');
});
test('migrations run in order and a missing step is an error', () => {
  const steps = { 1: w => ({ ...w, a: 1 }), 2: w => ({ ...w, b: w.a + 1 }) }; assert.deepEqual(migrate({ v: 1 }, 3, steps), { v: 3, a: 1, b: 2 });
  assert.throws(() => migrate({ v: 1 }, 3, { 1: steps[1] })); assert.throws(() => migrate({ v: 4 }, 3, steps));
});
test('slots: backup of the last save, unreadable saves kept, bad world never written', async () => {
  const st = mem(), sv = new Saves(st), a = createWorld({ name: 'A' }), b = createWorld({ name: 'B' });
  await sv.write('1', a); await sv.write('1', b); assert.equal((await sv.read('1')).world.name, 'B'); assert.equal((await sv.read('1', true)).world.name, 'A');
  assert.throws(() => sv.write('1', { ...b, seed: 'x' })); assert.throws(() => sv.keep('1', '{}')); assert.equal((await sv.read('1')).world.name, 'B');
  st.m.set('2', 'garbage'); assert.equal((await sv.list())[2].main.bad, 'damaged'); await sv.write('2', a); assert.equal(st.m.get('2.unreadable'), 'garbage'); assert.equal((await sv.read('2')).world.name, 'A');
  assert.equal(await sv.read('5'), null);
});
test('a failed write leaves the old save and later saves still work', async () => {
  const st = mem(), sv = new Saves(st); await sv.write('auto', createWorld({ name: 'A' })); const put = st.put; st.put = async () => { throw new Error('full'); };
  await assert.rejects(sv.write('auto', createWorld({ name: 'B' }))); st.put = put; assert.equal((await sv.read('auto')).world.name, 'A'); await sv.write('auto', createWorld({ name: 'C' })); assert.equal((await sv.read('auto')).world.name, 'C');
});
test('a fresh world is small and sound', () => { const w = createWorld(); assert.equal(problem(w), ''); console.log('  new save bytes', pack(w).length); });
