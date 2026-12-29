// Settlements on screen: the land page of the bag, naming a place, the store, and the controls of Kingdom Mode.
import { BUILDINGS } from '../data/village.js';
import { ASK_REP, CLAIM_COST, DIVISIONS, JOBS, PLACED, RULE_KEEP, SEATS, SIGNS, TINTS, WORKS } from '../data/town.js';
import { affords, folkOf, freeBed, goodSpot, grounds, housesOf, misfit, roadLine, roadPlan, sitesOf, spanPlan, stewardOf, stored, townOf } from '../world/town.js';
import { asked, claimable } from '../sim/town.js';
import { itemsOf, wearOf } from '../sim/person.js';
import { crest } from '../render/arms.js';
import { isoX, isoY } from '../render/iso.js';
import { SPRITES } from '../data/manifest.js';
import { playerActor } from '../world/world.js';
import { t } from '../i18n/i18n.js';
import { icon } from './figureview.js';
import { bust } from './talk.js';
import { btn, h, refill } from './dom.js';

const b = (key, label, f, more = {}) => h('button', { type: 'button', 'data-k': key, onclick: f, ...more }, label);
const goods = need => Object.entries(need).map(([k, n]) => `${n} ${t('it_' + k).toLowerCase()}`).join(', '), price = W => [goods(W.need), W.gold && t('gold', { n: W.gold })].filter(Boolean).join(', ');
export const flag = (arms, size = 56) => { const c = crest(arms, size * 2), e = h('canvas', { width: c.width, height: c.height, className: 'crest', 'aria-hidden': 'true' }); e.getContext('2d').drawImage(c, 0, 0); e.style.cssText = `width:${size}px;height:${Math.round(size * 1.24)}px`; return e; };
const pct = s => Math.floor(s.done / s.need * 100), nameOf = p => t('mb_' + (p.kind || 'span'));

/** The bag's page about land: how to come by it, or how one's own place fares. */
export function landPage(ui, show) {
  const g = ui.game, { sim } = g, w = sim.world, a = playerActor(w), me = w.people[a.person], L = townOf(w, me.id), leave = () => { while (ui.stack.length && ui.back()); };
  if (L) { const s = sitesOf(w, L); return [h('div', { className: 'townhead' }, flag(L.arms, 64), h('div', {}, h('b', {}, L.name), h('small', {}, `${t('mb_' + w.places[L.seat].kind)} · ${t('folkN', { n: folkOf(w, L).length })}`), h('small', {}, s.length ? t('sitesN', { n: s.length }) : t('noSites')))), btn(t('govern'), () => { leave(); g.kingdom(); }, 'main'), h('div', { className: 'two' }, btn(t('dgWay'), () => { g.guide = guideTo(L, sim); leave(); }), btn(t('nameIt'), () => openNaming(ui, { name: L.name, arms: L.arms, save: o => g.do('rename', { actor: a.id, ...o }) }))), h('p', { className: 'meta' }, t('landOwn'))]; }
  const way = d => ({ key: d.key, name: t(d.key), x: d.x, y: d.y, near: 4 }), G = grounds(w.seed), ask = asked(w), E = Object.values(w.land).find(q => q.by === 'embun'), here = claimable(sim, a);
  return [h('p', { className: 'meta' }, t('landHow')),
    me.deed ? h('section', { className: 'notice noticebody' }, h('b', {}, t('deedYours', { i: t(me.deed) })), h('small', {}, t('deedGo')), btn(t('dgWay'), () => { g.guide = way(G.deeds.find(d => d.key === me.deed)); leave(); }, 'main'))
      : h('section', { className: 'notice noticebody' }, h('b', {}, t('wayDeed')), h('small', {}, t('wayDeed_d')), ...G.deeds.map(d => h('div', { className: 'plot' }, h('span', {}, t(d.key)), b('look' + d.key, t('lookAt'), () => { g.guide = way(d); leave(); }), b('deed' + d.key, t('buyFor', { n: d.price }), () => { if (g.do('deed', { actor: a.id, key: d.key }).ok) ui.toast(t('deedGot')); show(); }, { disabled: me.gold < d.price })))),
    !me.deed && h('section', { className: 'notice noticebody' }, h('b', {}, t('wayClaim')), h('small', {}, t('wayClaim_d', { i: goods(CLAIM_COST) })), here && h('small', { className: 'bad' }, t('why_' + here)), b('claim', t('claimHere'), () => openFound(ui), { disabled: !!here })),
    !me.deed && E && h('section', { className: 'notice noticebody' }, h('b', {}, t('wayVote')), h('small', {}, ask ? t('voteYes', { i: E.name }) : t('voteNot', { i: E.name, a: Math.min(me.guild?.rep || 0, ASK_REP), b: ASK_REP })), btn(t('dgWay'), () => { g.guide = guideTo(E, sim); leave(); }))];
}
const guideTo = (L, sim) => { const s = sim.land.house(L.seat); return { key: 'town:' + L.id, name: L.name, x: s.door[0], y: s.door[1], near: 1.5, house: s }; };

/** Name and banner. save(o) returns { ok }. */
export function openNaming(ui, { name = '', arms = { a: 0, b: 6, div: 1, sign: 0 }, save, first }) {
  const o = { name, arms: { ...arms } }; return ui.open(() => {
    const face = h('div', { className: 'crestbox' }), picks = h('div', { className: 'bagpage' }), set = (k, v) => { o.arms[k] = v; show(); }, tints = k => h('fieldset', {}, h('legend', {}, t('arms_' + k)), h('div', { className: 'swatches' }, TINTS.map((c, i) => { const e = b(k + i, '', () => set(k, i), { 'aria-label': t('pickN', { k: t('arms_' + k), n: i + 1 }), 'aria-pressed': String(o.arms[k] === i) }); e.style.background = c; return e; })));
    const show = () => { refill(face, [flag(o.arms, 96)]); refill(picks, [tints('a'), tints('b'), ...[['div', DIVISIONS], ['sign', SIGNS.length]].map(([k, n]) => h('fieldset', {}, h('legend', {}, t('arms_' + k)), h('div', { className: 'crests' }, Array.from({ length: n }, (_, i) => b(k + i, flag({ ...o.arms, [k]: i }, 38), () => set(k, i), { 'aria-label': t('pickN', { k: t('arms_' + k), n: i + 1 }), 'aria-pressed': String(o.arms[k] === i) })))))]); }; show();
    return [ui.head(t(first ? 'foundTitle' : 'nameIt')), face, h('label', {}, h('span', {}, t('townName')), h('input', { name: 'town', value: o.name, maxLength: 24, autocomplete: 'off', placeholder: t('townNameEg'), oninput: e => { o.name = e.target.value; } })), picks, btn(t(first ? 'raiseTent' : 'doneOk'), () => { if (save({ name: o.name, arms: o.arms }).ok) ui.back(); }, 'main')];
  }, { kind: 'sys' });
}
export function openFound(ui) { const g = ui.game, a = playerActor(g.sim.world); return openNaming(ui, { first: true, save: o => { const r = g.do('found', { actor: a.id, ...o }); if (r.ok) { g.guide = null; ui.toast(t('founded', { i: o.name.trim() })); setTimeout(() => ui.clearTo(), 0); } return r; } }); }

/** The chest in the ruler's house: goods and coins in and out. */
export function openStore(ui) {
  const g = ui.game, w = g.sim.world, a = playerActor(w), me = w.people[a.person], L = townOf(w, me.id), s = w.places[L.seat]; let side = 'in'; return ui.open(() => {
    const box = h('div', { className: 'bagpage' }), go = (c, more) => { g.do(c, { actor: a.id, ...more }); show(); };
    const show = () => { const list = side === 'in' ? itemsOf(w, a.person).filter(i => !i.at.slot && i.kind !== 'parcel') : Object.values(w.items).filter(i => i.at.place === L.seat); refill(box, [h('div', { className: 'meta stats' }, h('span', {}, t('yourGold', { n: me.gold })), h('span', {}, t('coffer', { n: s.gold }))), h('div', { className: 'four' }, [10, 50, -10, -50].map(n => b('c' + n, t(n > 0 ? 'putGold' : 'takeGold', { n: Math.abs(n) }), () => go('coffer', { n }), { disabled: n > 0 ? me.gold < n : s.gold < -n }))),
      h('nav', { className: 'tabs' }, ['in', 'out'].map(k => b('tab' + k, t('store_' + k), () => { side = k; show(); }, { 'aria-current': k === side ? 'page' : undefined }))), list.length ? h('ul', { className: 'goods' }, list.map(i => h('li', {}, icon(i.kind, 44), h('div', {}, h('b', {}, t('it_' + i.kind) + (i.n > 1 ? ` ×${i.n}` : ''))), b((side === 'in' ? 'stow' : 'fetch') + i.id, t(side === 'in' ? 'stow' : 'fetch'), () => go(side === 'in' ? 'stow' : 'fetch', { item: i.id }))))) : h('p', { className: 'meta' }, t(side === 'in' ? 'empty_bag' : 'store_empty'))]); }; show();
    return [ui.head(t('storeOf', { i: L.name })), box];
  }, { kind: 'sheet' });
}
export const folkSays = (w, p, turn) => { const L = w.land[p.town]; if (!L.owner) return t(L.ask ? 'fs_ask' : 'fs_free_' + turn % 3, { i: L.name }); return t(sitesOf(w, L).length && p.job === 'builder' ? 'fs_build' : p.job === 'idle' ? 'fs_idle' : `fs_${turn % 4}`, { i: L.name }); };

/* ---------- Kingdom Mode ---------- */
export class Realm {
  constructor(game) { this.game = game; this.box = document.getElementById('realm'); this.tool = null; this.page = null; this.key = ''; }
  get w() { return this.game.sim.world; } get L() { return townOf(this.w, this.w.player.person); } get me() { return this.w.player.actor; } get on() { return this.w.views.mode === 'kingdom'; }
  reset() { this.tool = null; this.page = null; this.key = ''; }
  pick(id) { this.w.views.pick = id || ''; this.page = null; this.game.wake(); }
  /** What the renderer shows on the ground. */
  view() { const { L, tool: T } = this; if (!L) return null; const r = { L }; if (T) { const c = this.check(); if (T.k === 'house') r.ghost = { kind: T.kind, x: T.x, y: T.y, why: c.why }; if (T.k === 'road' && T.a) r.road = { tiles: roadLine(...T.a, ...(T.b || T.a)), why: c.why }; if (T.k === 'span' && T.x !== undefined) r.span = c; } return r; }
  /** Whether the thing in hand can be built; asked again only when something changed. */
  check() {
    const { w, L, tool: T } = this, land = this.game.sim.land, sig = JSON.stringify([T, Object.keys(w.places).length, Object.keys(L.roads).length, Object.keys(w.spans).length, stored(w, L, 'wood'), stored(w, L, 'stone'), stored(w, L, 'iron_bar')]); if (this.sig === sig) return this.result; this.sig = sig; let r = { why: 'choose_spot' };
    if (T.k === 'house') r = { why: misfit(w, land, L, T.kind, T.x, T.y) || (affords(w, L, WORKS[T.kind]) ? '' : 'no_goods') }; if (T.k === 'span' && T.x !== undefined) { r = spanPlan(w, land, L, T.x, T.y); r.why ||= affords(w, L, WORKS.span) ? '' : 'no_goods'; }
    if (T.k === 'road' && T.a) { const tiles = roadLine(...T.a, ...(T.b || T.a)); r = T.off ? { why: tiles.some(([x, y]) => L.roads[x + ',' + y]) ? '' : 'nothing', cost: 0 } : roadPlan(w, land, L, tiles); } return this.result = r;
  }
  start(tool) { this.tool = tool; this.page = null; if (tool.k === 'house') { const s = goodSpot(this.w, this.game.sim.land, this.L, tool.kind); [tool.x, tool.y] = s || [Math.round(this.L.x), Math.round(this.L.y)]; const [W, D] = BUILDINGS[tool.kind].size, low = innerWidth > 900 ? 0 : innerHeight * .2 / this.game.cam.zoom / 64; Object.assign(this.game.cam, { x: tool.x + W / 2 + low, y: tool.y + D / 2 + low, follow: false }); } this.w.views.pick = ''; this.game.wake(); }
  tap(px, py) {
    const g = this.game, { cam } = g, [x, y] = cam.toWorld(px, py), T = this.tool, w = this.w; if (T) { if (T.k === 'house') { const [W, D] = BUILDINGS[T.kind].size; T.x = Math.round(x - W / 2); T.y = Math.round(y - D / 2); } else if (T.k === 'span') { T.x = x; T.y = y; } else if (!T.a) T.a = [Math.floor(x), Math.floor(y)]; else T.b = [Math.floor(x), Math.floor(y)]; g.wake(); return; }
    let hit = '', best = 26; for (const p of Object.values(w.people)) { const a = w.actors[p.actor]; if (p.id === w.player.person || !a || !p.town || g.sim.land.inside(a.x, a.y)) continue; const [sx, sy] = cam.toScreen(a.x, a.y), d = Math.hypot(px - sx, (py - sy + 40 * cam.zoom) * .7); if (d < best) { best = d; hit = p.id; } }
    if (!hit) for (const q of [...g.sim.land.houses].filter(q => q.place.town).sort((p, q) => q.x1 + q.y1 - p.x1 - p.y1)) { const top = SPRITES[q.place.kind].h * .7; for (let up = 0; up <= top && !hit; up += 24) { const [u, v] = cam.toWorld(px, py + up * cam.zoom); if (u > q.x0 && u < q.x1 && v > q.y0 && v < q.y1) hit = q.id; } }
    if (!hit) for (const s of Object.values(w.spans)) if (Math.abs(x - s.x) < 1.3 && Math.abs(y - s.y) < 3) hit = s.id; this.pick(hit);
  }
  confirm() {
    const g = this.game, T = this.tool, actor = this.me, c = this.check(); if (c.why) return g.ui.toast(t('why_' + c.why)); let r;
    if (T.k === 'house') r = g.do('build', { actor, kind: T.kind, x: T.x, y: T.y }); else if (T.k === 'span') r = g.do('span', { actor, x: T.x, y: T.y }); else { const [x0, y0] = T.a, [x1, y1] = T.b || T.a; r = g.do(T.off ? 'unroad' : 'road', { actor, x0, y0, x1, y1 }); if (r.ok) { this.tool = { k: 'road', off: T.off, a: T.off ? null : T.b || T.a }; return; } }
    if (r.ok) { this.tool = null; this.pick(r.place || r.id); }
  }
  /** Called every frame; rebuilds only when something it shows has changed. */
  draw() {
    const { box, w, on } = this; if (box.hidden === on) { box.hidden = !on; document.getElementById('hud').classList.toggle('realm', on); if (!on) { box.replaceChildren(); this.key = ''; } } if (!on) return; const L = this.L; if (!L) return; const p = w.places[w.views.pick], q = w.people[w.views.pick], S = w.places[L.seat], sites = sitesOf(w, L);
    const key = JSON.stringify([this.tool, this.tool && this.check().why, this.page, w.views.pick, L.name, L.arms, L.rule, L.log, ['wood', 'stone', 'iron_bar', 'iron_ore'].map(k => stored(w, L, k)), S.gold, S.up, S.kind, sites.map(s => Math.floor(s.work.done)), folkOf(w, L).map(f => f.job), p && [p.keeper, p.gold, p.site], q?.job, p?.town && Object.values(w.items).filter(i => i.at.place === p.id).map(i => i.n + i.id)]); if (key === this.key) return; this.key = key;
    const res = (k, n) => h('span', { title: t('it_' + k) }, icon(k, 26), h('b', {}, n), h('i', { className: 'sr' }, t('it_' + k)));
    const body = this.tool ? this.tooling() : this.page ? this[this.page]() : w.views.pick ? this.chosen() : null, scroll = box.querySelector('.rbody')?.scrollTop || 0;
    refill(box, [h('div', { className: 'rtop' }, flag(L.arms, 26), h('b', { className: 'rname' }, L.name), res('coins', S.gold), res('wood', stored(w, L, 'wood')), res('stone', stored(w, L, 'stone')), res('iron_bar', stored(w, L, 'iron_bar'))), body && h('div', { className: 'rbody card' }, body), h('nav', { className: 'rbar' }, [['build', 'M4 20V10l8-6 8 6v10zM10 20v-6h4v6'], ['folk', 'M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-4 2.500-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M17 14c3 .5 5 2.500 5 6'], ['order', 'M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4']].map(([k, d]) => { const e = b('r' + k, '', () => { this.tool = null; w.views.pick = ''; this.page = this.page === k ? null : k; }, { 'aria-pressed': String(this.page === k) }), v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); v.setAttribute('viewBox', '0 0 24 24'); v.setAttribute('aria-hidden', 'true'); l.setAttribute('d', d); v.append(l); e.append(v, h('span', {}, t('rm_' + k))); e.addEventListener('click', () => this.game.wake()); return e; }))]); const n = box.querySelector('.rbody'); if (n) n.scrollTop = scroll;
  }
  top(title) { return h('header', {}, h('h2', {}, title), b('rclose', '×', () => { this.tool = null; this.page = null; this.w.views.pick = ''; this.game.wake(); }, { className: 'x', 'aria-label': t('close') })); }
  tooling() { const T = this.tool, c = this.check(), wait = c.why === 'choose_spot', name = T.k === 'house' ? t('mb_' + T.kind) : t(T.off ? 'offRoad' : T.k === 'road' ? 'mb_road' : 'mb_span'), cost = T.k === 'house' ? price(WORKS[T.kind]) : T.k === 'span' ? price(WORKS.span) : T.off ? '' : t('roadCost', { n: c.cost ?? 0 }); return [this.top(name), h('p', { className: 'meta' }, cost), h('p', { className: c.why && !wait ? 'bad' : 'meta', role: 'status' }, c.why && !wait ? t('why_' + c.why) : t(wait ? 'tap_' + T.k : T.k === 'road' && !T.b ? 'tap_road2' : 'fits')), h('div', { className: 'two' }, b('rgo', t(T.off ? 'takeUp' : 'buildIt'), () => this.confirm(), { className: 'main', disabled: !!c.why }), b('rno', t('cancel'), () => { this.tool = null; this.game.wake(); }))]; }
  build() {
    const { w, L } = this, s = w.places[L.seat], to = SEATS[SEATS.indexOf(s.kind) + 1], row = (k, W, f, note, off) => h('li', {}, h('div', {}, h('b', {}, t('mb_' + k)), h('small', {}, W ? price(W) : note), W && note && h('small', {}, note)), b('b' + k, t('pickIt'), f, { disabled: off }));
    return [this.top(t('rm_build')), h('ul', { className: 'goods works' }, PLACED.map(k => row(k, WORKS[k], () => this.start({ k: 'house', kind: k }), t(`mb_${k}_d`), !affords(w, L, WORKS[k]))), row('road', null, () => this.start({ k: 'road' }), t('mb_road_d')), row('span', WORKS.span, () => this.start({ k: 'span' }), t('mb_span_d'), !affords(w, L, WORKS.span)),
      to && row(to, WORKS[to], () => { if (this.game.do('raise', { actor: this.me }).ok) this.pick(L.seat); }, t('needFolk', { a: folkOf(w, L).length, b: WORKS[to].folk }), !!s.up || folkOf(w, L).length < WORKS[to].folk || !affords(w, L, WORKS[to]))), b('boff', t('offRoad'), () => this.start({ k: 'road', off: true }))];
  }
  folk() { const { w, L } = this; return [this.top(t('folkN', { n: folkOf(w, L).length })), h('p', { className: 'meta' }, t(freeBed(w, L) ? 'bedsFree' : 'bedsFull')), h('ul', { className: 'goods' }, folkOf(w, L).map(p => h('li', { className: 'who' }, bust({ ancestry: p.ancestry, look: p.look, wear: wearOf(w, p.id) }, 44), h('div', {}, h('b', {}, p.name), h('small', {}, t('jb_' + p.job))), b('w' + p.id, t('giveJob'), () => this.pick(p.id)))))]; }
  order() {
    const { w, L } = this, g = this.game, s = stewardOf(w, L), R = L.rule, sw = k => b('o' + k, [h('span', {}, t('ro_' + k)), h('b', {}, t(R[k] ? 'on' : 'off'))], () => { g.do('standing', { actor: this.me, [k]: !R[k] }); }, { className: 'opt', 'aria-pressed': String(R[k]) });
    return [this.top(t('rm_order')), h('p', { className: s ? 'meta' : 'bad' }, s ? t('stewardIs', { i: s.name }) : t('stewardNone')), sw('hands'), sw('homes'), h('div', {}, h('p', { className: 'meta' }, t('ro_keep')), h('nav', { className: 'chips' }, RULE_KEEP.map(n => b('k' + n, String(n), () => g.do('standing', { actor: this.me, keep: n }), { 'aria-pressed': String(R.keep === n) })))), h('h3', {}, t('townLog')), h('ul', { className: 'log' }, L.log.map(l => h('li', {}, `${t('day', { n: l.d })} · ${t('tl_' + l.e, { n: l.n, k: l.k && t('mb_' + l.k), j: l.j && t('jb_' + l.j) })}`))), b('oname', t('nameIt'), () => { g.halt(); openNaming(g.ui, { name: L.name, arms: L.arms, save: o => g.do('rename', { actor: this.me, ...o }) }); })];
  }
  /** Whatever is chosen: a house, a bridge, work in progress or somebody. */
  chosen() {
    const { w, L } = this, g = this.game, id = w.views.pick, p = w.places[id] || w.spans[id], who = w.people[id]; if (who && who.town === L.id) return [this.top(who.name), h('div', { className: 'say' }, bust({ ancestry: who.ancestry, look: who.look, wear: wearOf(w, id) }, 64), h('p', {}, `${t('an_' + who.ancestry)} · ${t('jb_' + who.job)}`)), h('nav', { className: 'chips wrap' }, Object.keys(JOBS).map(j => b('j' + j, t('jb_' + j), () => g.do('appoint', { actor: this.me, who: id, job: j }), { 'aria-pressed': String(who.job === j) }))), h('small', { className: 'meta' }, t(`jb_${who.job}_d`))];
    if (!p || p.town !== L.id) return [this.top(p ? nameOf(p) : who ? who.name : '—'), h('p', { className: 'meta' }, t('notYours'))]; const W = p.site || p.up, seat = id === L.seat, stock = p.w && !p.site && !seat ? Object.values(w.items).filter(i => i.at.place === id) : [], keeps = Object.keys(JOBS).find(j => JOBS[j].keeps === p.kind), idle = folkOf(w, L).filter(f => f.job !== 'steward' && !JOBS[f.job].keeps);
    return [this.top(p.up ? t('growing', { a: nameOf(p), b: t('mb_' + p.up.to) }) : nameOf(p)), W && h('div', { className: 'life', role: 'img', 'aria-label': pct(W) + '%' }, h('i', { style: `width:${pct(W)}%` })), W && h('p', { className: 'meta' }, t(folkOf(w, L).some(f => f.job === 'builder') ? 'atWork' : 'noBuilders', { n: pct(W) })),
      keeps && !p.site && (p.keeper ? h('p', { className: 'meta' }, t('keptBy', { i: w.people[p.keeper].name })) : h('div', {}, h('p', { className: 'bad' }, t('needKeeper')), h('nav', { className: 'chips wrap' }, idle.map(f => b('a' + f.id, f.name, () => g.do('appoint', { actor: this.me, who: f.id, job: keeps })))))), keeps && p.keeper && h('p', { className: 'meta' }, t('till', { n: p.gold })), stock.length > 0 && h('div', { className: 'stock' }, stock.map(i => h('span', { title: t('it_' + i.kind) }, icon(i.kind, 34), h('b', {}, i.n), h('i', { className: 'sr' }, t('it_' + i.kind))))),
      h('div', { className: 'two' }, p.w ? b('gothere', t('walkThere'), () => { const q = g.sim.land.house(id); g.travel({ key: id, name: nameOf(p), x: q.door[0], y: q.door[1], near: 1, house: q }); g.ui.toast(t('onTheWay')); }) : null, !seat || p.up ? b('raze', t(W ? 'callOff' : 'takeDown'), () => { g.ui.ask(t(W ? 'askCallOff' : 'askTakeDown', { i: nameOf(p) }), t(W ? 'callOff' : 'takeDown')).then(y => { if (y) g.do('raze', { actor: this.me, id }); }); }) : null)];
  }
}
