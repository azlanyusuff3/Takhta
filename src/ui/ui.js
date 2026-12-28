import { LANGS, setLang, t } from '../i18n/i18n.js';
import { SPEEDS, readClock } from '../core/clock.js';

const $ = id => document.getElementById(id);
/** Small element builder. Text only ever goes in as text, so names cannot inject markup. */
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else if (v !== undefined) e.setAttribute(k, v);
  e.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false)); return e;
}
const btn = (label, onclick, cls = '') => h('button', { type: 'button', className: cls, onclick }, label);

export class UI {
  constructor(game) { this.game = game; this.stack = []; this.last = {}; this.bind(); }
  bind() {
    const g = this.game;
    $('pause').onclick = () => g.togglePause(); $('speed').onclick = () => { const s = g.sim.world.clock.speed; g.do('speed', { x: SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length] }); };
    $('menu').onclick = () => g.openMenu(); $('act').onclick = () => g.act(); $('follow').onclick = () => g.follow(); $('zin').onclick = () => g.zoom(1.25); $('zout').onclick = () => g.zoom(.8);
    this.relabel();
  }
  relabel() { for (const [id, k] of [['menu', 'menu'], ['follow', 'follow'], ['zin', 'zoomIn'], ['zout', 'zoomOut'], ['world', 'map']]) $(id).setAttribute('aria-label', t(k)); $('paused').textContent = t('paused'); this.last = {}; }
  /** Writes to the page only when something visible changed. */
  hud(s) {
    const set = (k, v, f) => { if (this.last[k] !== v) { this.last[k] = v; f(v); } }, c = readClock(s.tick), z = n => String(n).padStart(2, '0');
    set('day', t('day', { n: c.day }), v => $('day').textContent = v); set('time', z(c.hour) + ':' + z(c.minute - c.minute % 10), v => $('time').textContent = v);
    set('hand', Math.round(c.t * 360 / 3) * 3, v => $('sun').style.transform = `rotate(${v}deg)`);
    set('paused', s.paused, v => { $('pause').dataset.on = v; $('pause').setAttribute('aria-label', t(v ? 'play' : 'pause')); $('paused').hidden = !v; });
    set('speed', s.speed + (s.held ? 'h' : ''), () => { $('speed').textContent = (s.held ? 1 : s.speed) + '×'; $('speed').classList.toggle('held', s.held); $('speed').setAttribute('aria-label', t('speed', { n: s.speed })); });
    set('act', s.action ? s.action.type : '', v => { $('act').hidden = !v; if (v) $('act').textContent = t('do_' + v); }); set('follow', s.follow, v => $('follow').hidden = v);
  }
  stick(s) { const e = $('stick'); e.hidden = !s; if (s) { e.style.left = s.x + 'px'; e.style.top = s.y + 'px'; e.firstElementChild.style.transform = `translate(${s.dx * 34}px, ${s.dy * 34}px)`; } }
  hush() { const e = $('toast'); if (!e.querySelector('button')) e.hidden = true; }
  toast(text, action) { const e = $('toast'); clearTimeout(this.tt); e.replaceChildren(h('span', {}, text), ...(action ? [btn(action[0], action[1])] : [])); e.hidden = false; if (!action) this.tt = setTimeout(() => e.hidden = true, 3200); }

  // Panels: a stack, so Back and Escape always return to the previous one.
  open(draw, { closable = true, title = false } = {}) { this.stack.push({ draw, closable, title, from: document.activeElement }); return this.paint(); }
  async paint() {
    const top = this.stack.at(-1), box = $('panel'); $('hud').inert = !!top; $('hud').classList.toggle('away', !!this.stack.find(s => s.title)); if (!top) { box.hidden = true; box.replaceChildren(); return; }
    const kids = await top.draw(); if (this.stack.at(-1) !== top) return;
    box.className = top.title ? 'title' : ''; box.replaceChildren(h('div', { className: 'card', role: 'dialog', 'aria-modal': 'true', tabIndex: -1 }, kids)); box.hidden = false; box.firstElementChild.focus({ preventScroll: true });
  }
  back() { const top = this.stack.at(-1); if (!top || !top.closable) return false; this.stack.pop(); top.onback?.(); this.paint(); if (!this.stack.length) this.game.closed(); else top.from?.isConnected && top.from.focus(); return true; }
  clear() { this.stack = []; this.paint(); }
  head(text) { return h('header', {}, h('h2', {}, text), btn('×', () => this.back(), 'x')); }

  title(auto) {
    const g = this.game; return this.open(async () => [h('h1', {}, 'TAKHTA'), h('p', { className: 'tag' }, t('tagline')),
      auto && btn([h('b', {}, t('continue')), h('small', {}, `${auto.name} · ${t('day', { n: auto.day })}`)], () => g.load('auto'), 'main'),
      btn(t('newWorld'), () => this.create(), auto ? '' : 'main'), btn(t('load'), () => this.saves('open')), btn(t('import'), () => g.pickFile()), btn(t('settings'), () => this.settings())], { closable: false, title: true });
  }
  menu() {
    const g = this.game, w = g.sim.world; return this.open(() => [this.head(w.name), h('p', { className: 'meta' }, `${t('day', { n: readClock(w.clock.tick).day })} · ${t('seed')} `, h('code', {}, w.seedText)),
      btn(t('resume'), () => this.back(), 'main'), h('div', { className: 'two' }, btn(t('saveGame'), () => this.saves('save')), btn(t('load'), () => this.saves('open')), btn(t('export'), () => g.exportWorld()), btn(t('import'), () => g.pickFile())), btn(t('settings'), () => this.settings()), btn(t('refresh'), () => g.checkVersion()), btn(t('toTitle'), () => g.toTitle())]);
  }
  create() {
    const dice = () => Math.random().toString(36).slice(2, 8), f = { name: '', player: '', seed: dice() };
    const field = (k, label, ph, help, more) => h('label', {}, h('span', {}, label), h('div', { className: 'row' }, h('input', { value: f[k], placeholder: ph, maxLength: k === 'player' ? 24 : 40, autocomplete: 'off', oninput: e => f[k] = e.target.value }), more), help && h('small', {}, help));
    return this.open(() => [this.head(t('newWorld')), h('form', { onsubmit: e => { e.preventDefault(); this.game.create({ name: f.name.trim() || t('defWorld'), playerName: f.player.trim() || t('defPlayer'), seed: f.seed.trim() || dice() }); } },
      field('name', t('worldName'), t('defWorld')), field('player', t('playerName'), t('defPlayer')), field('seed', t('seed'), '', t('seedHelp'), btn(t('dice'), () => { f.seed = dice(); this.paint(); })), h('button', { className: 'main' }, t('begin')))]);
  }
  /** mode: open, save, or import (text waiting to be put in a slot). */
  saves(mode, pending) {
    const g = this.game; return this.open(async () => {
      const list = (await g.saves.list()).filter(s => mode === 'open' || s.slot !== 'auto'), when = s => s.savedAt ? new Date(s.savedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';
      const line = s => s.bad ? t('bad_' + s.bad) : `${s.name} · ${t('day', { n: s.day })}`;
      return [this.head(t(mode === 'open' ? 'saves' : mode === 'save' ? 'pickSave' : 'pickImport')), h('ul', { className: 'slots' }, list.map(s => h('li', {},
        h('div', {}, h('b', {}, s.slot === 'auto' ? t('slot_auto') : t('slot', { n: s.slot })), h('span', {}, s.main ? line(s.main) : t('empty')), s.main && h('small', {}, when(s.main)), s.aside && h('small', {}, t('aside'))),
        h('div', { className: 'do' }, mode === 'open' ? [s.main && !s.main.bad && btn(t('open'), () => g.load(s.slot)), s.main?.bad && btn(t('rescue'), () => g.exportRaw(s.slot)), s.backup && !s.backup.bad && btn(t('useBackup'), () => g.load(s.slot, true), 'quiet')]
          : btn(t(s.main ? 'replace' : 'put'), async () => { const name = pending ? pending.world.name : g.sim.world.name; if (s.main && !await this.ask(t('askReplace', { old: s.main.bad ? line(s.main) : s.main.name, new: name }), t('replace'))) return; await (pending ? g.keepImport(s.slot, pending) : g.save(s.slot)); })))))];
    });
  }
  settings() {
    const g = this.game, o = g.options, sw = k => btn([h('span', {}, t(k)), h('b', {}, t(o[k] ? 'on' : 'off'))], () => { g.option(k, !o[k]); this.paint(); }, 'opt');
    return this.open(() => [this.head(t('settings')), h('label', {}, h('span', {}, t('lang')), h('select', { onchange: e => { g.option('lang', e.target.value); setLang(e.target.value); this.relabel(); this.paint(); } }, Object.entries(LANGS).map(([k, [n]]) => h('option', { value: k, selected: k === o.lang }, n)))),
      sw('saver'), sw('labels'), sw('debug'), btn(t('refresh'), () => g.checkVersion()), h('p', { className: 'meta' }, `${t('version', { v: g.version + (g.build ? ' (' + g.build.slice(0, 6) + ')' : '') })} · ${t(g.offline ? 'offlineYes' : 'offlineNo')}`)]);
  }
  /** Resolves true for yes, or the text key of the extra button; false for Cancel, Back or Escape. */
  ask(text, yes, extra) { return new Promise(done => { const end = v => { const top = this.stack.at(-1); if (top) top.onback = null; done(v); this.stack.pop(); this.paint(); }; this.open(() => [h('p', { className: 'ask' }, text), extra && btn(extra, () => end('extra'), 'main'), btn(yes, () => end(true), extra ? '' : 'main'), btn(t('cancel'), () => end(false), 'quiet')]); this.stack.at(-1).onback = () => done(false); }); }
}
