// Work benches and the creatures that live with you.
import { FAMILIES, RECIPES, RUNES } from '../data/craft.js';
import { levelOf } from '../data/combat.js';
import { count, fineChance, hasAll } from '../sim/craft.js';
import { formOf, growth, pastureOf, petName } from '../sim/pets.js';
import { vitals } from '../sim/body.js';
import { wornBy } from '../sim/person.js';
import { art } from '../render/fight.js';
import { sprite } from '../render/assets.js';
import { playerActor } from '../world/world.js';
import { dist } from '../core/math.js';
import { t } from '../i18n/i18n.js';
import { icon } from './figureview.js';
import { btn, h, refill } from './dom.js';

const goods = (w, me, need) => h('small', { className: 'goodsline' }, Object.entries(need).map(([k, n]) => { const have = count(w, me, k); return h('span', { className: have >= n ? 'ok' : 'bad' }, `${t('it_' + k)} ${t('haveOf', { a: have, b: n })}`); }));
/** What can be made here. Making closes the book: the work itself is seen in the room. */
export function openBench(ui, at) {
  const g = ui.game, w = g.sim.world, a = playerActor(w), p = w.people[a.person], leave = r => { if (r.ok) ui.back(); };
  return ui.open(() => { const box = h('div', { className: 'bagpage' }), weapon = wornBy(w, p.id).main;
    const list = at === 'rune' ? Object.entries(RUNES).map(([k, R]) => h('li', {}, icon(weapon?.kind || 'shard', 44), h('div', {}, h('b', {}, t('ru_' + k)), h('small', {}, t(`ru_${k}_d`)), goods(w, p.id, R.need)), h('button', { type: 'button', 'data-k': 'rune' + k, disabled: !weapon || !hasAll(w, p.id, R.need), onclick: () => leave(g.do('rune', { actor: a.id, rune: k })) }, t('make'))))
      : Object.entries(RECIPES).filter(([, R]) => R.at === at).map(([k, R]) => h('li', {}, icon(R.out, 44), h('div', {}, h('b', {}, t('it_' + R.out) + (R.n > 1 ? ` ×${R.n}` : '')), h('small', {}, t(`it_${R.out}_d`)), goods(w, p.id, R.need)), h('button', { type: 'button', 'data-k': 'make' + k, 'aria-label': `${t('make')} ${t('it_' + R.out)}`, disabled: !hasAll(w, p.id, R.need), onclick: () => leave(g.do('craft', { actor: a.id, recipe: k })) }, t('make'))));
    refill(box, [at === 'forge' && h('p', { className: 'meta' }, t('fineOdds', { n: Math.round(fineChance(p) * 100) })), at === 'rune' && h('p', { className: 'meta' }, weapon ? t('runeOnto', { i: t('it_' + weapon.kind) }) : t('runeNone')), h('ul', { className: 'goods' }, list)]); return [ui.head(t('st_' + at)), box]; }, { kind: 'sheet' });
}
/** A creature's picture, in the colours it wears now. */
function face(p) { const F = formOf(p), q = sprite(art(F.beast) + '_f0', 1), c = h('canvas', { width: 128, height: 128, 'aria-hidden': 'true', className: 'bust' }), g = c.getContext('2d'), k = 112 / Math.max(70, q.h * .82) * Math.min(1, .7 + F.size * .25); c.style.cssText = 'width:64px;height:64px'; const glow = { fire: '#f0a064', frost: '#a8e0f4', shadow: '#a58cc8' }[p.form]; if (glow) { g.fillStyle = glow; g.fillRect(0, 0, 128, 128); } g.imageSmoothingQuality = 'high'; g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, 64 + q.x * k, 116 + q.y * k, q.w * k, q.h * k); return c; }
export function petsPart(ui, show) {
  const g = ui.game, w = g.sim.world, a = playerActor(w), me = w.people[a.person], all = Object.values(w.pets), now = w.clock.tick, go = (c, more) => { const r = g.do(c, { actor: a.id, ...more }); show(); return r; }, close = () => { while (ui.stack.length && ui.back()); }, name = p => petName(p, t), [px, py] = pastureOf(w, g.sim.land), here = dist(a.x, a.y, px, py) < 12;
  const card = p => { const F = formOf(p), b = w.actors[p.actor], v = b && vitals(w, g.sim, b), rides = a.riding === p.id, ways = growth(w, p), from = p.parents.map(id => w.pets[id]).filter(Boolean);
    const input = h('input', { value: p.name, maxLength: 16, placeholder: t(`pf_${p.family}_${p.form}`), 'aria-label': t('rename'), onchange: e => { g.do('call', { pet: p.id, name: e.target.value }); } });
    return h('li', { className: 'notice mate' }, face(p), h('div', {}, input, h('small', {}, [t(`pf_${p.family}_${p.form}`), t('lv', { n: levelOf(p.xp) }), p.nursing > now ? t('petNursing') : p.restUntil > now ? t('petRest') : t(p.place === 'with' ? 'petWith' : 'petPasture')].join(' · ')), v && h('div', { className: 'life' }, h('i', { style: `width:${b.hp / v.hp * 100}%` })), h('small', {}, `${t('trust', { n: p.trust })} · ${t('petWins', { n: p.wins })}`), from.length === 2 && h('small', {}, t('parentsOf', { a: name(from[0]), b: name(from[1]) }))),
      h('nav', { className: 'chips' }, h('button', { type: 'button', 'data-k': 'feed' + p.id, onclick: () => { const r = go('feed', { pet: p.id }); if (r.ok) ui.toast(t('fedNow', { n: r.trust })); } }, t('feed')), F.ride && p.place === 'with' && !rides && btn(t('ride'), () => { if (go('ride').ok) close(); }), rides && btn(t('do_ride'), () => go('ride')), btn(t(p.place === 'with' ? 'toPasture' : 'takeAlong'), () => go('stable', { pet: p.id, place: p.place === 'with' ? 'pasture' : 'with' })), btn(t('release'), async () => { if (await ui.ask(t('releaseAsk', { i: name(p) }), t('release')) === true) go('release', { pet: p.id }); })),
      ways.length > 0 && h('div', { className: 'step2' }, h('ul', {}, Object.entries(ways[0].need).map(([k, n]) => h('li', { className: ways[0].now[k] >= n ? 'ok' : '' }, t('ndp_' + k, { a: Math.min(n, ways[0].now[k]), b: n })))), ways.length > 1 && h('small', {}, t('growOnce')), h('nav', { className: 'chips' }, ways.map(q => h('button', { type: 'button', 'data-k': 'grow' + p.id + q.to, disabled: !q.ok, title: q.core ? t('ndp_core', { i: t('it_' + q.core) }) : '', onclick: () => go('evolve', { pet: p.id, to: q.to }) }, t('growTo', { i: t(`pf_${p.family}_${q.to}`) }), q.core && h('small', {}, t('ndp_core', { i: t('it_' + q.core) })))))));
  };
  const pairs = all.flatMap((p, i) => all.slice(i + 1).filter(q => q.family === p.family && [p, q].every(o => o.place === 'pasture' && o.trust >= 60 && o.form !== FAMILIES[o.family].young && !(o.nursing > now))).map(q => [p, q])).slice(0, 3);
  return [h('h3', {}, t('pets')), all.length ? h('ul', { className: 'notices' }, all.map(card)) : [h('p', { className: 'meta' }, t('petsNone')), ...Object.entries(FAMILIES).map(([k, F]) => h('p', { className: 'meta' }, t('petLikes', { i: t(`pf_${k}_${F.first}`), f: Object.keys(F.foods).map(f => t('it_' + f)).join(', ') })))],
    all.length > 1 && h('p', { className: 'meta' }, t('breedHelp')), here && pairs.map(([p, q]) => h('div', { className: 'two' }, btn(`${t('breed')}: ${name(p)} + ${name(q)}`, () => go('breed', { pets: [p.id, q.id] })), me.talent === 'fusion' && btn(`${t('fuse')}: ${name(p)} + ${name(q)}`, async () => { if (await ui.ask(t('fuseAsk', { a: name(p), b: name(q) }), t('fuse')) === true) go('fuse', { pets: [p.id, q.id] }); }))),
    all.length > 0 && btn(t('mp_pasture') + ' · ' + t('guideOn'), () => { g.guide = { key: 'pasture', x: px, y: py, near: 3 }; close(); })].flat(2).filter(Boolean);
}
