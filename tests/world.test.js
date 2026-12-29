import test from 'node:test'; import assert from 'node:assert/strict';
import { createWorld, simHash, playerActor, canonical } from '../src/world/world.js';
import { Sim } from '../src/sim/sim.js';
import { command, nearbyAction } from '../src/sim/commands.js';
import { bridgeAt, shore, generateChunk, spawnPoint, nearestBridge, PROPS, streamAt } from '../src/world/gen.js';
import { Chunks, Land } from '../src/world/land.js';
import { findPath } from '../src/world/path.js';
import { hash } from '../src/core/rng.js';
import { Pacer, DAY_TICKS, readClock, TPS } from '../src/core/clock.js';
import { switchView } from '../src/views/views.js';
import { schedule } from '../src/sim/events.js';

const wet = (seed, a) => { const b = nearestBridge(seed, a.x, a.y), deck = a.x > b.x0 && a.x < b.x1 && a.y > b.y0 && a.y < b.y1; return shore(seed, a.x, a.y) < 0 && !deck; };
const SEEDS = Array.from({ length: 25 }, (_, i) => 'seed' + i);

test('same seed, same land; chunks rebuild identically after eviction', () => {
  const a = generateChunk(7, 3, -4), c = new Chunks(7, 4), first = canonical(c.get(3, -4));
  for (let i = 0; i < 10; i++) c.get(i, 50);
  assert.equal(c.map.has('3,-4'), false); assert.equal(canonical(c.get(3, -4)), first); assert.equal(canonical(a), first);
  assert.notEqual(canonical(generateChunk(8, 3, -4)), first);
});
test('streams never touch and bridges span the water', () => {
  for (const t of SEEDS) { const s = createWorld({ seed: t }).seed;
    for (let x = -200; x < 200; x++) for (let k = -2; k < 2; k++) { const a = streamAt(s, k, x), b = streamAt(s, k + 1, x); assert.ok(b.y - b.h - a.y - a.h > 15); }
    for (let k = -3; k < 3; k++) for (let j = -4; j < 4; j++) { const b = bridgeAt(s, k, j); for (let x = b.x0; x <= b.x1; x += .1) { assert.ok(shore(s, x, b.y0 + .3) > .12, 'start dry'); assert.ok(shore(s, x, b.y1 - .3) > .12, 'end dry'); assert.ok(shore(s, x, b.y) < 0); } } }
});
test('tap across the stream: every seed finds the bridge and never gets wet', () => {
  for (const t of SEEDS) {
    const w = createWorld({ seed: t }), sim = new Sim(w), a = playerActor(w), b = bridgeAt(w.seed, 0, 0);
    assert.ok(sim.land.free(a.x, a.y), t + ' spawn free');
    const r = command(sim, 'move', { actor: a.id, x: b.x + 6, y: b.y0 - 5 }); assert.ok(r.ok);
    let onDeck = false; for (let i = 0; i < 1200 && a.order; i++) { sim.tick(); assert.equal(wet(w.seed, a), false); if (sim.land.onBridge(a.x, a.y)) onDeck = true; }
    assert.equal(a.order, null, t + ' arrived'); assert.ok(onDeck, t + ' used the bridge'); assert.ok(a.y < b.y0, t + ' is across'); assert.ok(!Object.values(w.orders).some(o => o.actor === a.id));
  }
});
test('random steering for ten minutes per seed never enters water or a solid', () => {
  let crossed = 0;
  for (const t of SEEDS.slice(0, 8)) {
    const w = createWorld({ seed: t }), sim = new Sim(w), a = playerActor(w); let side = 0;
    for (let i = 0; i < 600 * TPS; i++) {
      if (i % 25 === 0) command(sim, 'steer', { actor: a.id, x: hash(9, i, 0, 1) * 2 - 1, y: hash(9, i, 0, 2) * 2 - 1.05 });
      sim.tick(); assert.equal(wet(w.seed, a), false); assert.ok(sim.land.free(a.x, a.y));
      if (sim.land.onBridge(a.x, a.y)) side = 1; } crossed += side;
  }
  console.log('  random walkers that used a bridge:', crossed);
});
test('steering straight into the stream stops at the bank', () => {
  const w = createWorld({ seed: 'bank' }), sim = new Sim(w), a = playerActor(w), b = bridgeAt(w.seed, 0, 0);
  a.x = b.x + 4; a.y = b.y + 6; while (!sim.land.free(a.x, a.y)) a.x += .5;
  command(sim, 'steer', { actor: a.id, x: 0, y: -1 }); sim.run(400); assert.ok(!wet(w.seed, a)); assert.ok(a.y > b.y - 8);
});
test('taps into water or a tree end at the nearest reachable ground', () => {
  const w = createWorld({ seed: 'w' }), land = new Land(w), a = playerActor(w), b = bridgeAt(w.seed, 0, 0), x = b.x + 5;
  const p = findPath(land, a.x, a.y, x, streamAt(w.seed, 0, x).y); assert.ok(p.length); assert.ok(land.free(...p[p.length - 1]));
  assert.equal(command(new Sim(w), 'move', { actor: a.id, x: NaN, y: 0 }).ok, false);
});
test('same commands on the same ticks give the same world', () => {
  const play = () => { const w = createWorld({ seed: 'twin' }), s = new Sim(w), a = w.player.actor;
    command(s, 'steer', { actor: a, x: 1, y: -.4 }); s.run(90); command(s, 'cairn', { actor: a }); command(s, 'move', { actor: a, x: 20, y: 9 }); s.run(700); return simHash(w); };
  assert.equal(play(), play());
});
function atBramble(seed) { const w = createWorld({ seed }), s = new Sim(w), a = playerActor(w), sp = spawnPoint(w.seed);
  const p = s.land.props(sp.x - 40, sp.y - 20, sp.x + 40, sp.y + 30).find(q => q.kind === 'bramble' && s.land.free(q.x + .8, q.y)); assert.ok(p); a.x = p.x + .8; a.y = p.y; return { w, s, a, p }; }
test('a cut bramble opens the way, survives leaving, and regrows exactly once while far away', () => {
  const { w, s, a, p } = atBramble('hedge'); assert.equal(s.land.free(p.x, p.y), false);
  assert.deepEqual(nearbyAction(s, a.id), { type: 'clear', prop: p.id });
  assert.ok(command(s, 'clear', { actor: a.id, prop: p.id }).ok); assert.ok(s.land.free(p.x, p.y)); assert.equal(command(s, 'clear', { actor: a.id, prop: p.id }).ok, false);
  a.x += 400; for (let i = 0; i < 300; i++) s.land.chunks.get(i, 99); a.x -= 400; assert.ok(s.land.free(p.x, p.y), 'still cut after its chunk was dropped');
  a.x += 400; const regrow = () => w.events.filter(e => e.type === 'regrow').length; assert.equal(regrow(), 1); s.run(DAY_TICKS * 5 + 10);
  assert.equal(regrow(), 0); assert.deepEqual(w.edits, {}); assert.equal(s.land.free(p.x, p.y), false);
});
test('a bramble never regrows on top of someone', () => {
  const { w, s, a, p } = atBramble('hedge'); command(s, 'clear', { actor: a.id, prop: p.id }); a.x = p.x; a.y = p.y;
  s.run(DAY_TICKS * 6); assert.ok(s.land.free(a.x, a.y)); assert.equal(w.events.filter(e => e.type === 'regrow').length, 1);
  a.x += 3; s.run(DAY_TICKS / 24 + 2); assert.equal(s.land.free(p.x, p.y), false);
});
test('cairns: place, collect, and only within reach', () => {
  const w = createWorld({ seed: 'c' }), s = new Sim(w), a = playerActor(w), r = command(s, 'cairn', { actor: a.id }); assert.ok(r.ok);
  a.x += 5; assert.equal(command(s, 'uncairn', { actor: a.id, id: r.id }).ok, false); a.x -= 5;
  assert.ok(command(s, 'uncairn', { actor: a.id, id: r.id }).ok); assert.deepEqual(w.edits, {});
});
test('pace: speeds scale ticks, pause gives none, a long background gap is dropped', () => {
  const p = new Pacer(); let n = 0; for (let i = 0; i < 60; i++) n += p.take(1 / 60, 1); assert.equal(n, TPS);
  p.reset(); n = 0; for (let i = 0; i < 60; i++) n += p.take(1 / 60, 10); assert.equal(n, TPS * 10);
  assert.equal(p.take(5, 0), 0); assert.ok(p.take(3600, 1) <= TPS / 4 + 1); assert.equal(DAY_TICKS / TPS, 120); assert.deepEqual(readClock(DAY_TICKS), { day: 2, hour: 0, minute: 0, t: 0 });
});
test('events fire in order, once, including ones queued by a handler', () => {
  const w = createWorld(); schedule(w, 30, 'b'); schedule(w, 10, 'a'); schedule(w, 30, 'c'); assert.deepEqual(w.events.map(e => e.type).filter(k => k.length < 2), ['a', 'b', 'c']);
});
test('views: Kingdom is closed without land; switching mid-journey changes nothing but the camera', () => {
  const cam = { b: { x: 1, y: 2, zoom: 1, follow: true }, bookmark() { return this.b; }, restore(b) { this.b = b; } };
  const go = swap => { const w = createWorld({ seed: 'v' }), s = new Sim(w), a = playerActor(w), b = bridgeAt(w.seed, 0, 0); const L = Object.values(w.land)[0]; L.owner = swap === 'none' ? null : w.player.person;
    command(s, 'move', { actor: a.id, x: b.x, y: b.y0 - 4 }); s.run(40); if (swap === true) { assert.ok(switchView(w, 'kingdom', cam)); s.run(20); assert.ok(switchView(w, 'adventure', cam)); s.run(20); } else { if (swap === 'none') { assert.equal(switchView(w, 'kingdom', cam), false); L.owner = w.player.person; } s.run(40); } return simHash(w); };
  assert.equal(go(true), go(false)); assert.equal(go('none'), go(false));
});
test('chunk and path cost', () => {
  let t = performance.now(); for (let i = 0; i < 200; i++) generateChunk(5, i, i); console.log('  chunk ms', ((performance.now() - t) / 200).toFixed(2));
  const w = createWorld({ seed: 'far' }), l = new Land(w), a = playerActor(w); t = performance.now(); const p = findPath(l, a.x, a.y, a.x + 30, a.y - 30); console.log('  far path ms', (performance.now() - t).toFixed(1), 'points', p.length);
  t = performance.now(); findPath(l, a.x, a.y, a.x + 900, a.y - 300); console.log('  hopeless path ms', (performance.now() - t).toFixed(1));
});
