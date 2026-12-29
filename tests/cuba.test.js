import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/cuba/game.js';
import { CHORES, FOES, HEROES, PLACES, ROADS, SCENES } from '../src/cuba/data.js';

const ids = [...Object.keys(SCENES), ...Object.keys(CHORES).map(k => 'chore:' + k)];
/** Plays one fight with plain sense: shield when it hurts, otherwise the strongest ready skill. */
const fight = (s, f) => { const F = G.begin(s, f); for (let i = 0; i < 400 && !G.over(F); i++) { const q = G.actor(F); if (!q) { G.answer(s, F); continue; } const low = F.heroes.some(h => h.hp > 0 && h.hp < h.max * .4), K = HEROES[q.k].skills, pick = low && s.potion ? 'potion' : (low && K.find(a => a.heal && !(q.cd[a.k] > 0)) || F.turn % 3 === 1 && K.find(a => a.guard && !(q.cd[a.k] > 0)) || (F.foes.filter(e => e.hp > 0).length > 1 && K.find(a => a.all && !(q.cd[a.k] > 0))) || K[0]).k; assert.ok(G.act(s, F, pick)); } assert.ok(G.over(F)); return [G.finish(s, F), G.over(F)]; };
/** Plays a scene to its end. */
const play = (s, id, pick) => { let won = 0, lost = 0; for (let i = 0; id && i < 12; i++) { const S = G.sceneOf(id), l = S.choices.map((c, n) => n).filter(n => G.can(s, S.choices[n])); assert.ok(l.length, id + ' leaves a way out'); const r = G.choose(s, id, pick(l, id)); assert.ok(r); if (r.fight) { const [to, how] = fight(s, r.fight); how === 'win' ? won++ : lost++; if (how === 'win') G.apply(s, r.fight.eff); id = to; } else id = r.to === 'akhir' ? (s.done = true, null) : r.to; } return { won, lost }; };

test('every scene leads somewhere that exists, and every choice says or does something', () => {
  for (const id of ids) { const S = G.sceneOf(id); assert.ok(S.title && S.text.length && S.back, id); if (S.at) assert.ok(PLACES[S.at]); for (const c of S.choices) { assert.ok(c.say || c.fight || c.to || c.dice, id + ': ' + c.t); for (const to of [c.to, c.fight?.win, c.fight?.lose]) if (to && to !== 'akhir') assert.ok(SCENES[to], to); for (const k of c.fight?.foes || []) assert.ok(FOES[k]); } assert.ok(S.choices.some(c => !c.need), id + ' has a free choice'); }
  for (const r of ROADS) for (const p of r) assert.ok(PLACES[p]);
});
test('60 random lives reach the first throne, and a save in the middle changes nothing', () => {
  let days = 0, lost = 0; for (let n = 0; n < 60; n++) {
    let s = { ...G.START(), seed: 1000 + n * 77 }, r = n * 13 + 5; const pick = l => { r = (r * 48271) % 2147483647; return l[r % l.length]; }; play(s, 'loceng', pick);
    for (let i = 0; i < 200 && !s.done; i++) {
      s = JSON.parse(JSON.stringify(s)); if (s.slot > 2 || G.pass(s)) { const m = G.nightScene(s); if (m) { play(s, m, pick); s.seen[m] = 1; } delete s.late; G.sleep(s); }
      while (s.gold > 12 && s.potion < 3 && G.buy(s, 'potion')); if (s.food < 2) G.buy(s, 'food'); G.buy(s, 'sword');
      const at = G.goalOf(s), l = Object.keys(PLACES).filter(k => G.open(s, k)), to = i % 3 && at ? at[2] : pick(l); s.at = to; const id = to === 'seri' ? pick([...G.waiting(s, 'seri'), null]) : G.arrive(s, to); if (id) lost += play(s, id, pick).lost;
      assert.ok(s.gold >= 0 && s.food >= 0 && s.potion >= 0 && s.party.every(k => s.hp[k] >= 1));
    } assert.ok(s.done, 'life ' + n + JSON.stringify(s) + lost); days += s.day; assert.ok(G.ending(s).length >= 4);
  } console.log(`# days ${(days / 60).toFixed(1)}, fights lost ${(lost / 60).toFixed(1)} per life`);
});
test('a shield halves, a stunned foe waits, a cooldown holds', () => {
  const s = { ...G.START(), seed: 5 }, F = G.begin(s, { foes: ['goblin'] }); assert.equal(G.act(s, F, 'tahan').length, 1); const say = F.foes[0].next.n, was = F.heroes[0].hp; G.answer(s, F); assert.equal(F.heroes[0].hp, was - Math.ceil(say / 2)); assert.equal(G.act(s, F, 'tahan'), null);
  s.party.push('teo'); s.hp.teo = 22; const T = G.begin(s, { foes: ['wolf'] }); G.act(s, T, 'tebas'); G.act(s, T, 'kaki'); const hp = T.heroes.map(q => q.hp).join(); G.answer(s, T); assert.equal(T.heroes.map(q => q.hp).join(), hp);
});
