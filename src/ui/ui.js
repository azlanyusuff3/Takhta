import { LANGS, setLang, t } from '../i18n/i18n.js';
import { btn, h } from './dom.js';
import { openCreator } from './creator.js';
import { openBag } from './bag.js';
import { openTalk } from './talk.js';
import { openBench } from './craft.js';
import { openGuild } from './guild.js';
import { CombatHud } from './combat.js';
import { Realm, openFound, openStore } from './town.js';
import { openMap, sightName } from './map.js';
import { openJournal, openLore, openRoad, openStory } from './journey.js';
import { SPEEDS, readClock } from '../core/clock.js';

const $ = id => document.getElementById(id);
/** A painted sign beside a label that already says the same. */
const sign = k => h('img', { className: 'sign', src: `assets/ui/${k}.webp`, alt: '', draggable: false }), withSign = (k, ...text) => [sign(k), h('span', {}, ...text)];
const FIELDS = 'button, select, input';
export class UI {
  constructor(game) { this.game = game; this.stack = []; this.last = {}; this.bind(); }
  bind() {
    const g = this.game;
    $('pause').onclick = () => g.togglePause(); $('speed').onclick = () => { const s = g.sim.world.clock.speed; g.do('speed', { x: SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length] }); };
    $('menu').onclick = () => g.openMenu(); $('act').onclick = () => g.act(); $('goal').onclick = () => g.openJournal(); $('crown').onclick = () => g.kingdom(); $('chart').onclick = () => g.openMap(); $('bag').onclick = () => g.openBag(); $('follow').onclick = () => g.follow(); $('zin').onclick = () => g.zoom(1.25); $('zout').onclick = () => g.zoom(.8);
    this.fight = new CombatHud(g); this.realm = new Realm(g); this.relabel();
  }
  relabel() { for (const [id, k] of [['menu', 'menu'], ['bag', 'bag'], ['chart', 'mapOf'], ['crown', 'govern'], ['follow', 'follow'], ['zin', 'zoomIn'], ['zout', 'zoomOut'], ['world', 'map']]) $(id).setAttribute('aria-label', t(k)); $('paused').textContent = t('paused'); this.last = {}; this.realm.key = ''; this.fight.relabel(); }
  /** Writes to the page only when something visible changed. */
  hud(s) {
    const set = (k, v, f) => { if (this.last[k] !== v) { this.last[k] = v; f(v); } }, c = readClock(s.tick), z = n => String(n).padStart(2, '0');
    set('day', t('day', { n: c.day }), v => $('day').textContent = v); set('time', z(c.hour) + ':' + z(c.minute - c.minute % 10), v => $('time').textContent = v);
    set('hand', Math.round(c.t * 360 / 3) * 3, v => $('sun').style.transform = `rotate(${v}deg)`);
    set('paused', s.paused, v => { $('pause').dataset.on = v; $('pause').setAttribute('aria-label', t(v ? 'play' : 'pause')); $('paused').hidden = !v; });
    set('speed', s.speed + (s.held ? 'h' : ''), () => { $('speed').textContent = (s.held ? 1 : s.speed) + '×'; $('speed').classList.toggle('held', s.held); $('speed').setAttribute('aria-label', t('speed', { n: s.speed })); });
    set('goal', s.goal || '', v => { $('goal').hidden = !v; $('goal').lastElementChild.textContent = v; $('goal').setAttribute('aria-label', `${t('journal')}: ${v}`); });
    { const a = s.action, i = a && (a.kind ? t('it_' + a.kind).toLowerCase() : a.foe ? t('be_' + a.foe).toLowerCase() : a.name ? t('pl_' + a.name) : a.who ? this.game.sim.world.people[a.who].name : ''); $('act').classList.toggle('hot', !!a?.hot); set('act', a ? a.type + i : '', v => { $('act').hidden = !v; if (v) $('act').textContent = t('do_' + a.type, { i }); }); } set('rest', s.rest || '', v => { $('rest').hidden = !v; if (v) $('rest').textContent = t({ work: 'working', sit: 'studying' }[v] || 'sleeping'); }); this.fight.draw(!!s.fight); set('crown', s.crown + ':' + s.realm, () => { $('crown').hidden = !s.crown; $('crown').setAttribute('aria-pressed', String(s.realm)); $('crown').setAttribute('aria-label', t(s.realm ? 'walkMode' : 'govern')); }); this.realm.draw(); set('follow', s.follow, v => $('follow').hidden = v);
  }
  /** The guide: an arrow at the edge of the screen, or a pin once the place is in view. s: { sight, x, y (on screen), n (steps) } */
  guide(s) {
    const e = $('guide'); if (e.hidden !== !s) e.hidden = !s; if (!s) return; const W = innerWidth, H = innerHeight, L = 58, R = W - 62, T = 178, B = H - 118, on = s.x > L && s.x < R && s.y > T && s.y < B, X = W / 2, Y = (T + B) / 2, dx = s.x - X, dy = s.y - Y, k = on ? 1 : Math.min(dx ? (dx > 0 ? R - X : X - L) / Math.abs(dx) : 9, dy ? (dy > 0 ? B - Y : Y - T) / Math.abs(dy) : 9);
    e.style.transform = `translate(${Math.round(X + dx * k)}px,${Math.round(Y + dy * k)}px)`; e.firstElementChild.style.transform = `rotate(${on ? 90 : Math.round(Math.atan2(dy, dx) * 57.3)}deg)`; const text = `${sightName(s.sight)} · ${s.n}`; if (this.last.guide !== text) { this.last.guide = text; e.lastElementChild.textContent = text; }
  }
  stick(s) { const e = $('stick'); e.hidden = !s; if (s) { e.style.left = s.x + 'px'; e.style.top = s.y + 'px'; e.firstElementChild.style.transform = `translate(${s.dx * 34}px, ${s.dy * 34}px)`; } }
  hush() { const e = $('toast'); if (!e.querySelector('button')) e.hidden = true; }
  toast(text, action) { const e = $('toast'); clearTimeout(this.tt); e.replaceChildren(h('span', {}, text), ...(action ? [btn(action[0], action[1])] : [])); e.hidden = false; if (!action) this.tt = setTimeout(() => e.hidden = true, 3200); }

  /** Real progress of the pictures being read. */
  progress(k) { const e = $('loading'); if (!e) return; e.setAttribute('aria-valuenow', Math.round(k * 100)); e.querySelector('b').style.transform = `scaleX(${k})`; }

  // Panels: a stack, so Back and Escape always return to the previous one.
  open(draw, { closable = true, title = false, kind = '', live = false } = {}) { const from = document.activeElement, at = [...$('panel').querySelectorAll(FIELDS)].indexOf(from); this.stack.push({ draw, closable, title, kind, live, from, at, keys: !!from?.matches?.(':focus-visible') }); return this.paint(); }
  async paint() {
    const top = this.stack.at(-1), box = $('panel'); $('hud').inert = !!top; $('hud').classList.toggle('away', !!this.stack.find(s => s.title)); $('backdrop').hidden = !this.stack.some(s => s.title) && !$('loading'); if (!top) { box.hidden = true; box.replaceChildren(); return; }
    const kids = await top.draw(); if (this.stack.at(-1) !== top) return; $('loading')?.remove(); const parts = top.title ? kids : [kids[0], h('div', { className: 'sysbody' }, kids.slice(1))];
    box.className = top.title ? 'title' : 'framed ' + top.kind; box.replaceChildren(h('div', { className: 'card', role: 'dialog', 'aria-modal': 'true', tabIndex: -1 }, parts)); box.hidden = false; box.firstElementChild.focus({ preventScroll: true });
  }
  back() { const top = this.stack.at(-1); if (!top || !top.closable) return false; this.stack.pop(); top.onback?.(); this.paint().then(() => this.refocus(top)); if (!this.stack.length) this.game.closed(); return true; }
  /** Focus goes back to the control that opened a panel. On the road only for keyboard users, so Space keeps its meaning. */
  refocus(top) { if (this.stack.length) $('panel').querySelectorAll(FIELDS)[top.at]?.focus({ preventScroll: true }); else if (top.keys && top.from?.isConnected) top.from.focus({ preventScroll: true }); }
  clear() { this.stack = []; this.paint(); }
  head(text) { return h('header', {}, h('h2', {}, text), btn('×', () => this.back(), 'x')); }

  title(auto) {
    const g = this.game; return this.open(async () => [h('h1', {}, h('img', { src: 'assets/ui/logo.webp', alt: 'TAKHTA', width: 720, height: 387, draggable: false })), h('p', { className: 'tag' }, t('tagline')),
      auto && btn(withSign('continue', h('b', {}, t('continue')), h('small', {}, `${t('day', { n: auto.day })} · ${auto.name}`)), () => g.load('auto'), 'main'),
      btn(withSign('new', t('newWorld')), () => this.create(), auto ? '' : 'main'), btn(withSign('load', t('load')), () => this.saves('open')), btn(withSign('import', t('import')), () => g.pickFile()), btn(withSign('settings', t('settings')), () => this.settings()), h('div', { className: 'trials' }, btn(t('tryHand'), () => { location.href = './'; }, 'wide'), btn(t('tryTiles'), () => { location.href = 'arkib/petak.html'; }), btn(t('tryFlat'), () => { location.href = 'arkib/cuba.html'; })), h('p', { className: 'ver' }, t('version', { v: g.version }))], { closable: false, title: true });
  }
  menu() {
    const g = this.game, w = g.sim.world; return this.open(() => [this.head(w.name), h('p', { className: 'meta' }, `${t('day', { n: readClock(w.clock.tick).day })} · ${t('seed')} `, h('code', {}, w.seedText)),
      h('div', { className: 'stackmenu' }, btn(withSign('continue', t('resume')), () => this.back(), 'main'), btn(t('saveGame'), () => this.saves('save'), 'main'), btn(withSign('load', t('load')), () => this.saves('open'), 'main'), btn(t('export'), () => g.exportWorld(), 'main'), btn(withSign('import', t('import')), () => g.pickFile(), 'main'), btn(withSign('settings', t('settings')), () => this.settings(), 'main'), btn(t('refresh'), () => g.checkVersion(), 'main'), btn(t('toTitle'), () => g.toTitle(), 'main'))], { kind: 'sys' });
  }
  create() { return openCreator(this); }
  bag(page) { return openBag(this, page); }
  map() { return openMap(this); }
  found() { return openFound(this); }
  store() { return openStore(this); }
  /** Closes everything and hands the world back. */
  clearTo() { while (this.stack.length && this.back()); }
  bench(at) { return openBench(this, at); }
  guild(line) { return openGuild(this, line); }
  story(key) { return openStory(this, key); }
  lore(n, all) { return openLore(this, n, all); }
  journal() { return openJournal(this); }
  talk(who, first) { if (this.game.sim.world.people[who].wild) return openRoad(this, who); return openTalk(this, who, first); }
  /** mode: open, save, or import (text waiting to be put in a slot). */
  saves(mode, pending) {
    const g = this.game; return this.open(async () => {
      const list = (await g.saves.list()).filter(s => mode === 'open' || s.slot !== 'auto'), when = s => s.savedAt ? new Date(s.savedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';
      const line = s => s.bad ? t('bad_' + s.bad) : `${s.name} · ${t('day', { n: s.day })}`;
      return [this.head(t(mode === 'open' ? 'saves' : mode === 'save' ? 'pickSave' : 'pickImport')), h('ul', { className: 'slots' }, list.map(s => h('li', {},
        h('div', {}, h('b', {}, s.slot === 'auto' ? t('slot_auto') : t('slot', { n: s.slot })), h('span', {}, s.main ? line(s.main) : t('empty')), s.main && h('small', {}, when(s.main)), s.aside && h('small', {}, t('aside'))),
        h('div', { className: 'do' }, mode === 'open' ? [s.main && !s.main.bad && btn(t('open'), () => g.load(s.slot), 'main'), s.main?.bad && btn(t('rescue'), () => g.exportRaw(s.slot)), s.backup && !s.backup.bad && btn(t('useBackup'), () => g.load(s.slot, true), 'quiet')]
          : btn(t(s.main ? 'replace' : 'put'), async () => { const name = pending ? pending.world.name : g.sim.world.name; if (s.main && !await this.ask(t('askReplace', { old: s.main.bad ? line(s.main) : s.main.name, new: name }), t('replace'))) return; await (pending ? g.keepImport(s.slot, pending) : g.save(s.slot)); }, 'main')))))];
    }, { kind: 'sys' });
  }
  settings() {
    const g = this.game, o = g.options, sw = k => btn([h('span', {}, t(k)), h('b', { className: 'switch' + (o[k] ? ' on' : '') }, t(o[k] ? 'on' : 'off'))], e => { const i = [...$('panel').querySelectorAll(FIELDS)].indexOf(e.currentTarget); g.option(k, !o[k]); this.paint().then(() => $('panel').querySelectorAll(FIELDS)[i]?.focus({ preventScroll: true })); }, 'opt');
    return this.open(() => [this.head(t('settings')), h('div', { className: 'langs', role: 'group', 'aria-label': t('lang') }, h('span', {}, t('lang')), h('div', { className: 'seg' }, Object.entries(LANGS).map(([k, [n]]) => h('button', { type: 'button', lang: k, 'aria-pressed': String(k === o.lang), onclick: () => { g.option('lang', k); setLang(k); this.relabel(); this.paint().then(() => $('panel').querySelector(`[lang=${k}]`)?.focus({ preventScroll: true })); } }, n)))),
      sw('saver'), sw('labels'), sw('goals'), sw('debug'), h('div', { className: 'two' }, btn(t('refresh'), () => g.checkVersion()), btn(t('back'), () => this.back(), 'main')), h('p', { className: 'meta' }, `${t('version', { v: g.version + (g.build ? ' (' + g.build.slice(0, 6) + ')' : '') })} · ${t(g.offline ? 'offlineYes' : 'offlineNo')}`)], { kind: 'sys' });
  }
  /** Resolves true for yes, or the text key of the extra button; false for Cancel, Back or Escape. */
  ask(text, yes, extra) { return new Promise(done => { const end = v => { const top = this.stack.at(-1); if (top) top.onback = null; done(v); this.stack.pop(); this.paint().then(() => { if (top) this.refocus(top); }); }; this.open(() => [h('header', { className: 'plain' }, h('h2', {}, t('sure'))), h('p', { className: 'ask' }, text), extra && btn(extra, () => end('extra'), 'main'), h('div', { className: 'two' }, btn(t('cancel'), () => end(false)), btn(yes, () => end(true), 'danger'))], { kind: 'sys small' }); this.stack.at(-1).onback = () => done(false); }); }
}
