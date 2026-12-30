import { createWorld, playerActor } from './world/world.js';
import { Sim } from './sim/sim.js';
import { command, nearbyAction } from './sim/commands.js';
import { onMap, sights } from './ui/map.js';
import { findName, goalSight, goalText, lootText } from './ui/journey.js';
import { catchUp } from './sim/journey.js';
import { findOf, findsNear, stands } from './world/finds.js';
import { nextLeg } from './world/route.js';
import { dist } from './core/math.js';
import { petName } from './sim/pets.js';
import { TALK } from './sim/village.js';
import { danger, hostile, nearestFoe } from './sim/battle.js';
import { levelOfActor, vitals } from './sim/body.js';
import { bedFor, near, spotOf } from './sim/places.js';
import { SPRITES } from './data/manifest.js';
import { Pacer, SPEEDS } from './core/clock.js';
import { Saves, SLOTS, idbStore } from './save/slots.js';
import { pack, unpack } from './save/schema.js';
import { VIEWS, switchView } from './views/views.js';
import { Camera } from './render/camera.js';
import { Renderer } from './render/renderer.js';
import { loadArt } from './render/assets.js';
import { Input } from './input/input.js';
import { UI } from './ui/ui.js';
import { setLang, t } from './i18n/i18n.js';
import { VERSION } from './version.js';

const hallOf = (sim, a) => sim.land.inside(a.x, a.y);
const AUTOSAVE = 180;   // seconds of active play
const OPT = 'takhta.options', LAST = 'takhta.last';

class Game {
  constructor() {
    this.version = VERSION; this.playing = false; this.offline = false; this.prev = {}; this.time = 0; this.active = 0; this.target = null; this.raf = 0; this.timer = 0;
    this.options = { lang: 'ms', saver: false, labels: true, debug: false, goals: true }; try { const o = JSON.parse(localStorage.getItem(OPT)); for (const k in this.options) if (typeof o?.[k] === typeof this.options[k]) this.options[k] = o[k]; } catch { }
    setLang(this.options.lang); this.saves = new Saves(idbStore()); this.pacer = new Pacer(); this.cam = new Camera(); this.view = new Renderer(document.getElementById('world'), this.cam); this.ui = new UI(this);
    this.input = new Input(document.getElementById('world'), { tap: (x, y) => this.tap(x, y), stick: (x, y) => this.steer(x, y), pan: (x, y) => { this.cam.pan(x, y); this.wake(); }, zoom: (k, x, y, now) => { this.cam.zoomBy(k, x, y, now); this.wake(); }, key: c => this.key(c) });
    addEventListener('keydown', e => { if (e.code === 'Escape' && !e.repeat && (this.ui.stack.length ? this.ui.back() : this.playing && (this.openMenu(), true))) e.preventDefault(); });
    addEventListener('resize', () => { this.view.resize(); this.wake(); }); document.addEventListener('visibilitychange', () => document.hidden ? this.sleep() : this.wake()); addEventListener('pagehide', () => this.sleep());
    this.applyOptions();
  }
  async start() {
    await Promise.all([loadArt(k => this.ui.progress(k)), document.fonts.load('500 16px "Alegreya Sans"').catch(() => { })]);
    await this.recover(); let auto = null; try { auto = await this.saves.read('auto'); } catch { /* listed as damaged under Saves */ }
    this.show(auto ? auto.world : createWorld()); await this.ui.title(auto && (await this.saves.list())[0].main); this.serviceWorker();
  }
  /** Puts a world on screen. Everything derived from the last one is dropped. */
  show(world) { this.sim = new Sim(world); this.view.setLand(this.sim.land); this.ui.realm.reset(); this.input.glide = world.views.mode === 'kingdom'; this.prev = {}; this.target = null; this.then = null; this.trip = null; this.guide = null; this.where = undefined; this.risk = this.near = false; this.goal = this.tale = null; this.goalAt = 0; this.pacer.reset(); const v = VIEWS[world.views.mode]; this.cam.restore({ ...world.views.bookmarks[world.views.mode], ...(world.views.bookmarks[world.views.mode].zoom ? {} : { zoom: v.start * (innerWidth < 600 ? .8 : 1) }) }, v.zoom); this.wake(); }
  play(world, fresh) { this.show(world); { const w = this.sim.world, at = onMap(this.sim), town = sights(this.sim)[0]; if (w.views.mode === 'adventure' && w.people[w.player.person].origin !== 'chief' && !Object.keys(w.people[w.player.person].known).length && dist(at.x, at.y, town.x, town.y) > town.near) this.guide = town; }   // newcomers are shown the way to the hamlet
    this.ui.clear(); this.playing = true; this.input.enabled = true; this.active = 0; this.wake(); if (!fresh) this.hint(); }
  /** How to walk, told once. */
  hint() { if (!localStorage.getItem('takhta.hint')) { localStorage.setItem('takhta.hint', '1'); this.ui.toast(t(matchMedia('(pointer: coarse)').matches ? 'hintTouch' : 'hintKeys')); } }

  // ---- loop: full rate while something moves, slow for idle water, stopped when paused or hidden
  get running() { const top = this.ui.stack.at(-1); return this.playing && (!top || top.live) && !this.sim.world.clock.paused; }
  wake() { if (document.hidden || this.raf) return; clearTimeout(this.timer); this.timer = 0; if (!this.lastT) this.lastT = performance.now(); this.raf = requestAnimationFrame(n => this.frame(n)); }
  sleep() { cancelAnimationFrame(this.raf); clearTimeout(this.timer); this.raf = this.timer = this.lastT = 0; this.pacer.reset(); this.input.release(); if (this.playing) { this.lastWords(); this.autosave(); } }
  frame(now) {
    this.raf = 0; const dt = Math.min(Math.max(0, (now - this.lastT) / 1000), 1); this.lastT = now; const { sim } = this, w = sim.world, me = playerActor(w), held = !!sim.steer[me.id], rest = me.pose?.until !== undefined && me.pose.act !== 'down';
    if (this.running) {
      // Direct steering is always at 1x, so fast time never throws the player into a river.
      const n = this.pacer.take(dt, held ? 1 : rest ? (me.pose.job ? 1 : me.pose.lesson ? 6 : 45) : w.clock.speed); for (let i = 0; i < n; i++) { this.prev = {}; for (const id in w.actors) { const a = w.actors[id]; this.prev[id] = { x: a.x, y: a.y }; } sim.tick(); if (rest && !me.pose) { this.pacer.reset(); break; } }
      while (sim.news.length) { const s = sim.news.shift(); if (s.key === 'step') { this.goalAt = 0; if (this.options.goals) this.tale = s.step; continue; } if (s.key === 'spotted') { this.goalAt = 0; this.ui.toast(t('nw_spotted', { k: findName(findOf(w.seed, s.find)) })); continue; } this.ui.toast(t('nw_' + s.key, { n: s.name || s.n, k: s.place ? t('mb_' + s.place) : s.k, d: s.deed && t('de_' + s.deed), i: s.dungeon ? t('pl_' + s.dungeon) : s.party ? t('pa_' + s.party) : s.who ? w.people[s.who].name : s.item ? t('it_' + s.item) : s.family ? t('pf_' + s.family + '_grown') === 'pf_' + s.family + '_grown' ? t('pf_' + s.family + '_grey') : t('pf_' + s.family + '_grown') : s.form ? t('pf_' + s.form) : s.pet ? petName(w.pets[s.pet] || { name: '?' }, t) : s.skill ? t('sk_' + s.skill) : s.rank })); if (s.key === 'down') { this.input.release(); this.then = this.trip = null; } if (s.key === 'woke' || s.key === 'paid') this.active = AUTOSAVE; }
      const risk = danger(w); if (risk && !this.risk) { this.trip = null; if (w.clock.speed > 1) { command(sim, 'speed', { x: 1 }); this.ui.toast(t('easyNow')); } } this.risk = risk; this.near = risk || (!hallOf(sim, me) || hallOf(sim, me).cave) && !!nearestFoe(w, me, 9);
      if (this.near && !localStorage.getItem('takhta.hint2')) { localStorage.setItem('takhta.hint2', '1'); this.ui.toast(t('hintFight')); }
      if (held) this.then = this.trip = null; else if (this.then && !me.order) this.arrive(me); else if (this.trip && !me.order && !rest) this.onward(me);
      if (this.target && !me.order) this.target = null; this.time += dt; this.active += dt; if (this.active > AUTOSAVE) this.autosave();
    }
    if (this.tale && this.running && !this.ui.stack.length && !this.near && !rest && !hallOf(sim, me)?.cave && w.views.mode === 'adventure') { const k = this.tale; this.tale = null; this.halt(); this.ui.hush(); this.ui.story(k); }
    this.view.show(sim.sparks.splice(0), this.time);
    const alpha = this.running ? this.pacer.alpha : 1, jump = this.prev[me.id] && Math.abs(this.prev[me.id].y - me.y) + Math.abs(this.prev[me.id].x - me.x) > 4, p = !jump && this.prev[me.id] || me, at = { x: p.x + (me.x - p.x) * alpha, y: p.y + (me.y - p.y) * alpha };
    const realm = w.views.mode === 'kingdom', hall = !realm && sim.land.inside(me.x, me.y); if (hall) { at.x = (at.x + hall.ox + hall.kind.room[0] / 2) / 2 + .3; at.y = (at.y + hall.oy + hall.kind.room[1] / 2) / 2 + .3; }   // small rooms stay near the middle of the screen
    if (realm) this.where = undefined; else { if (this.where !== undefined && this.where !== (sim.land.inside(me.x, me.y)?.id || '')) { this.cam.x = at.x - .45; this.cam.y = at.y - .45; this.cam.follow = true; this.target = null; } this.where = sim.land.inside(me.x, me.y)?.id || ''; }
    // with the bag open, the traveller moves to the part of the screen that is still free
    const sheet = this.ui.stack.at(-1)?.live, side = innerWidth > 700, sx = sheet && side ? 205 / this.cam.zoom / 128 : 0, sy = sheet && !side ? innerHeight * .3 / this.cam.zoom / 64 : 0;
    const moving = this.cam.step(Math.min(dt, .1), { x: at.x - .45 + sx + sy, y: at.y - .45 - sx + sy }), more = this.view.draw(Math.min(dt, .1), this.time, alpha, this.prev, { realm: realm && this.playing ? this.ui.realm.view() : null, pick: this.playing && !hall ? w.views.pick : '', target: this.target, labels: this.playing, max: a => vitals(w, sim, a).hp, foe: a => t('foeOf', { n: a.beast ? t('be_' + a.beast) : w.people[a.person].name, l: levelOfActor(w, a) }), missed: t('dodge') });
    if (this.guide && !hall && dist(me.x, me.y, this.guide.x, this.guide.y) < this.guide.near) this.guide = null;
    if (!this.options.goals) this.goal = null; else if (this.playing && this.time >= (this.goalAt || 0)) { this.goalAt = this.time + 1; this.goal = goalSight(sim); }
    { const G = this.goal, q = this.guide || (G && dist(me.x, me.y, G.x, G.y) >= G.near ? G : null), p = q && !hall && !realm && this.playing && this.cam.toScreen(q.x, q.y); this.ui.guide(p ? { sight: q, x: p[0], y: p[1], n: Math.round(dist(me.x, me.y, q.x, q.y)) } : null); }
    this.action = nearbyAction(sim, me.id); this.ui.hud({ goal: this.options.goals && this.playing && !realm && !this.near ? goalText(w) : '', tick: w.clock.tick, paused: w.clock.paused, speed: w.clock.speed, held: held && w.clock.speed > 1, crown: this.playing && VIEWS.kingdom.allowed(w), realm, fight: this.playing && this.near && !realm, action: this.playing && !realm && !(this.near && ['cairn', 'uncairn', 'clear', 'gather', 'fish', 'pet'].includes(this.action?.type)) ? this.action : null, follow: this.cam.follow, rest: rest && !me.pose?.job && me.pose?.act });
    this.frames = (this.frames || 0) + 1; this.ui.stick(this.input.stick);
    if (moving || more || this.running && (me.moving || held || rest || w.clock.speed > 2 || this.near)) { if (this.options.saver) this.later(33); else this.wake(); } else if (this.running) this.later(this.options.saver ? 160 : realm ? 33 : 66); else this.lastT = 0;
  }
  later(ms) { if (!this.timer && !document.hidden) this.timer = setTimeout(() => { this.timer = 0; this.wake(); }, ms - 8); }

  // ---- playing
  do(type, args = {}) { const r = command(this.sim, type, args); if (!r.ok) this.ui.toast(t('why_' + r.why)); this.wake(); return r; }
  steer(sx, sy) {
    if (!this.sim) return; if (this.sim.world.views.mode === 'kingdom') { if (sx !== null && this.playing) { this.cam.pan(-sx * 46, -sy * 46); this.wake(); } return; } const actor = this.sim.world.player.actor; if (sx === null || !this.playing) { command(this.sim, 'steer', { actor, x: 0, y: 0 }); return; }
    // screen direction to tile direction; length is kept so a light push walks slowly
    const l = Math.hypot(sx, sy), u = sx / 2 + sy, v = sy - sx / 2, m = Math.hypot(u, v) || 1; command(this.sim, 'steer', { actor, x: u / m * l, y: v / m * l }); this.cam.follow = true; this.target = null; this.wake();
  }
  /** A tap on somebody, a door or your own bed walks there and then does the obvious thing. Anywhere else is just a place to walk to. */
  tap(px, py) {
    if (this.sim.world.views.mode === 'kingdom') return this.ui.realm.tap(px, py);
    const { sim, cam } = this, w = sim.world, me = playerActor(w), hall = sim.land.inside(me.x, me.y), [x, y] = cam.toWorld(px, py); this.then = this.trip = null; const walk = (X, Y) => { const r = this.do('move', { actor: me.id, x: X, y: Y }); if (r.ok) { this.target = r.to; cam.follow = true; } return r.ok; };
    let hit = null; for (const o of Object.values(w.actors)) if (o !== me && sim.land.inside(o.x, o.y) === hall) { const q = o.pose || o, [sx, sy] = cam.toScreen(q.x, q.y), z = cam.zoom; if (Math.abs(px - sx) < Math.max(22, 26 * z) && py < sy + 8 && py > sy - Math.max(44, 108 * z) && (!hit || o.x + o.y > hit.x + hit.y)) hit = o; }
    if (hit && hostile(w, me, hit)) { this.do('attack', { actor: me.id, foe: hit.id }); cam.follow = true; this.target = null; return; } if (hit && !hit.person) hit = null;
    if (!hall) for (const m of sim.land.mouths) { const [sx, sy] = cam.toScreen(...m.door), z = cam.zoom; if (Math.abs(px - sx) < 75 * z && py < sy && py > sy - 150 * z) { this.then = { type: 'delve', key: m.key }; if (near(me, { x: m.door[0], y: m.door[1] }, .6)) return this.arrive(me); return walk(...m.door); } }
    if (hit) { this.then = { type: 'talk', who: hit.person, tries: 0 }; if (near(me, hit, TALK)) return this.arrive(me); return this.approach(hit, walk); }
    if (hall?.cave && hall.kind.gate !== null && Math.abs(x - hall.ox - hall.kind.gate) < .9 && y < hall.oy + .6 && y > hall.oy - 3.2) { this.then = { type: 'deeper' }; return walk(hall.ox + hall.kind.gate, hall.oy + .7); }
    if (hall) { const door = hall.ox + hall.kind.door, end = hall.oy + hall.kind.room[1]; if (Math.abs(x - door) < .9 && y > end - 1 && y < end + 1.2) return walk(door, end - .2);   // the mat, or the dark just outside it
      const b = hall.cave ? -1 : bedFor(w, hall, me.person), s = b >= 0 && spotOf(sim.land, hall, 'bed' + b); if (s && Math.abs(x - s.sx) < .6 && y > s.sy - 1.4 && y < s.sy + 1) { this.then = { type: 'sleep' }; if (near(me, s, 1)) return this.arrive(me); return walk(s.x, s.y); } }
    if (hall?.place.kind === 'guild') { const r = spotOf(sim.land, hall, 'read'); if (x > r.x - 2.4 && x < r.x + 1.2 && y < hall.oy + .7 && y > hall.oy - 2.4) { this.then = { type: 'board' }; if (near(me, r, .4)) return this.arrive(me); return walk(r.x, r.y); } }
    if (!hall) for (const h of [...sim.land.houses].sort((p, q) => q.x1 + q.y1 - p.x1 - p.y1)) { const top = SPRITES[h.place.kind].h * .75; for (let up = 0; up <= top; up += 24) { const [u, v] = cam.toWorld(px, py + up * cam.zoom); if (u > h.x0 && u < h.x1 && v > h.y0 && v < h.y1) { this.then = h.place.site ? { type: 'labour' } : { type: 'enter', place: h.id }; if (near(me, { x: h.door[0], y: h.door[1] }, .5)) return this.arrive(me); return walk(...h.door); } } }
    if (!hall) for (const f of findsNear(w.seed, x, y, 6)) if (stands(w, f)) for (const p of f.parts) if (['chest', 'pillar', 'crystal'].includes(p.kind)) { const [sx, sy] = cam.toScreen(p.x, p.y), z = cam.zoom; if (Math.abs(px - sx) < Math.max(22, 32 * z) && py < sy + 12 && py > sy - Math.max(40, 90 * z)) { this.then = { type: 'find' }; const l = dist(me.x, me.y, p.x, p.y); if (l < 1.3) return this.arrive(me); const at = [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.14].map(r => { const q = Math.atan2(me.y - p.y, me.x - p.x) + r; return [p.x + Math.cos(q) * .95, p.y + Math.sin(q) * .95]; }).find(q => sim.land.free(...q, .24)); return walk(...(at || [p.x, p.y])); } }
    walk(x, y);
  }
  /** Stops in front of somebody, on this side of a counter. */
  approach(o, walk) { const [fx, fy] = { SW: [0, 1], SE: [1, 0], NE: [0, -1], NW: [-1, 0] }[o.dir]; for (const r of [1.62, 1.1]) for (const [u, v] of [[fx, fy], [fy, fx], [-fy, -fx], [-fx, -fy]]) if (this.sim.land.free(o.x + u * r, o.y + v * r, .24)) return walk(o.x + u * r, o.y + v * r); return walk(o.x, o.y); }
  arrive(me) {
    const n = this.then; this.then = null; if (!n) return; if (n.type === 'talk') { const o = this.sim.world.actors[this.sim.world.people[n.who].actor]; if (!near(me, o, TALK)) { if (n.tries++ < 3 && this.sim.land.inside(o.x, o.y) === this.sim.land.inside(me.x, me.y)) { this.then = n; this.approach(o, (x, y) => this.do('move', { actor: me.id, x, y })); } return; } }
    if (n.type === 'find') { const x = nearbyAction(this.sim, me.id); if (['loot', 'readstone', 'pray'].includes(x?.type)) this.act(x); return; }
    this.act(n);
  }
  /** Between walking and ruling. Only cameras and controls change: orders, journeys and time go on. */
  kingdom() {
    const w = this.sim.world, to = w.views.mode === 'kingdom' ? 'adventure' : 'kingdom', first = !w.views.bookmarks.kingdom; if (!switchView(w, to, this.cam)) return; this.input.release(); if (to === 'adventure') { delete this.sim.steer[w.player.actor]; } this.input.glide = to === 'kingdom'; this.ui.realm.reset(); this.where = undefined;
    if (to === 'adventure') { const a = playerActor(w); if (this.cam.follow) { this.cam.x = a.x - .45; this.cam.y = a.y - .45; } } else if (first) { const L = Object.values(w.land).find(q => q.owner === w.player.person); this.cam.x = L.x + 1; this.cam.y = L.y + 1; if (!localStorage.getItem('takhta.hint3')) { localStorage.setItem('takhta.hint3', '1'); this.ui.toast(t('hintRealm')); } } this.lastT = 0; this.wake();
  }
  /** Walks to a place on the map, leg by leg. Any tap or push of the stick takes over. */
  travel(to) { const me = playerActor(this.sim.world); this.guide = to; this.then = null; this.trip = { to, last: null, slow: 0 }; this.cam.follow = true; if (me.order) this.do('stop', { actor: me.id }); this.wake(); }
  onward(me) {
    const T = this.trip, { sim } = this, hall = sim.land.inside(me.x, me.y); if (hall) { if (hall.id === T.to.house?.id) { this.trip = null; return; } this.do('leave', { actor: me.id }); return; }
    if (dist(me.x, me.y, T.to.x, T.to.y) < Math.min(1, T.to.near)) { this.trip = this.guide = null; return; } T.slow = T.last && dist(me.x, me.y, ...T.last) < 1.5 ? T.slow + 1 : 0; T.last = [me.x, me.y];
    if (T.slow > 1) { this.trip = null; if (dist(me.x, me.y, T.to.x, T.to.y) < 4) this.guide = null; else this.ui.toast(t('tripStuck')); return; } const p = nextLeg(sim.world.seed, me, T.to), r = command(sim, 'move', { actor: me.id, x: p.x, y: p.y }); if (r.ok) this.target = r.to; else T.slow = 9;
  }
  act(n = this.action) { if (!n) return; this.trip = null; const r = this.do(n.type, { ...n, actor: this.sim.world.player.actor }); if (r.ok && n.type === 'talk') { this.halt(); this.ui.hush(); this.ui.talk(n.who, r.first); } if (r.ok && n.type === 'board') { this.halt(); this.ui.hush(); this.ui.guild(); } if (r.ok && n.type === 'bench') { this.halt(); this.ui.hush(); this.ui.bench(n.station); } if (r.ok && n.type === 'settle') { this.halt(); this.ui.hush(); this.ui.found(); } if (r.ok && n.type === 'store') { this.halt(); this.ui.hush(); this.ui.store(); } if (r.ok && n.type === 'enter' && this.sim.world.places[n.place]?.town) this.sim.world.views.pick = n.place; if (r.ok && n.type === 'pet') { this.input.release(); this.input.enabled = false; this.ui.hush(); this.ui.bag('bandTab'); } if (r.liking) this.ui.toast(t('liking', { n: Math.min(99, r.liking) })); if (r.got) this.ui.toast(n.type === 'reel' ? t('caught', { i: t('it_' + r.got).toLowerCase() }) : '+ ' + t('it_' + r.got)); if (r.ok && n.type === 'mend') this.ui.hush(); if (n.type === 'readstone' && r.ok) { this.halt(); this.ui.hush(); this.ui.lore(r.lore, r.all); } if (n.type === 'pray' && r.ok) this.ui.toast(t('prayDone')); if (n.type === 'loot' && r.ok) this.ui.toast(lootText(r)); else if (r.gold) this.ui.toast(t('gotGold', { n: r.gold })); }
  attack() { const r = this.do('attack', { actor: this.sim.world.player.actor }); if (r.ok) { this.then = this.trip = this.target = null; this.cam.follow = true; } }
  drink() { const w = this.sim.world, i = Object.values(w.items).find(q => q.kind === 'potion_red' && q.at.person === w.player.person); if (i) this.do('use', { actor: w.player.actor, item: i.id }); }
  togglePause() { this.do('pause', { on: !this.sim.world.clock.paused }); this.pacer.reset(); }
  follow() { this.cam.follow = true; this.wake(); }
  zoom(k) { this.cam.zoomBy(k); this.wake(); }
  key(c) {
    const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(c); if (i >= 0) { this.do('speed', { x: SPEEDS[i] }); return true; }
    const k = ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB'].indexOf(c); if (k >= 0) { document.querySelectorAll('#skills button')[k]?.click(); return true; }
    const f = { KeyJ: () => this.attack(), KeyK: () => this.do('dodge', { actor: this.sim.world.player.actor }), KeyQ: () => this.drink(), Space: () => this.togglePause(), KeyE: () => this.act(), KeyI: () => this.openBag(), KeyM: () => this.openMap(), KeyL: () => this.openJournal(), KeyR: () => this.kingdom(), KeyF: () => this.follow(), Equal: () => this.zoom(1.25), NumpadAdd: () => this.zoom(1.25), Minus: () => this.zoom(.8), NumpadSubtract: () => this.zoom(.8) }[c]; if (f) f(); return !!f;
  }
  openBag() { this.input.release(); this.input.enabled = false; this.ui.hush(); this.ui.bag(); }
  openMap() { this.trip = null; this.halt(); this.ui.hush(); this.ui.map(); }
  openJournal() { this.trip = null; this.halt(); this.ui.hush(); this.ui.journal(); }
  openMenu() { this.halt(); this.ui.hush(); this.ui.menu(); }
  halt() { this.input.release(); this.input.enabled = false; this.pacer.reset(); }
  closed() { if (this.playing) { this.input.enabled = true; this.pacer.reset(); this.lastT = 0; this.wake(); } }

  // ---- worlds and saves
  remember() { const v = this.sim.world.views; v.bookmarks[v.mode] = this.cam.bookmark(); }
  /** The page may be killed before a database write ends, so also leave a copy that is written at once. */
  lastWords() { this.remember(); try { localStorage.setItem(LAST, pack(this.sim.world)); } catch { try { localStorage.removeItem(LAST); } catch { } } }
  async recover() {
    try { const text = localStorage.getItem(LAST); if (!text) return; const last = unpack(text); let auto = null; try { auto = await this.saves.read('auto'); } catch { } if (!auto || last.savedAt > auto.savedAt) await this.saves.keep('auto', text); localStorage.removeItem(LAST); } catch (e) { console.warn('No emergency copy used', e); }
  }
  async autosave() { this.active = 0; this.remember(); try { await this.saves.write('auto', this.sim.world); } catch (e) { console.error(e); this.ui.toast(t('saveFail')); } }
  async save(slot) { this.remember(); try { await this.saves.write(slot, this.sim.world); this.ui.back(); this.ui.toast(t('saved')); } catch (e) { console.error(e); this.ui.toast(t('saveFail')); } }
  /** Leaving a world that lives only in the autosave needs a clear yes. */
  async mayLeave(nextId) {
    if (this.playing) await this.autosave(); const list = await this.saves.list(), auto = list[0].main; if (!auto || auto.bad || auto.id === nextId || list.slice(1).some(s => s.main?.id === auto.id)) return true;
    const a = await this.ui.ask(t('askLeave', { name: auto.name }), t('goOn'), t('saveFirst')); if (a !== 'extra') return a;
    const free = SLOTS.slice(1).find(s => !list.find(l => l.slot === s).main); if (free) { await this.saves.keep(free, await this.saves.raw('auto')); this.ui.toast(t('saved')); return true; }
    this.show((await this.saves.read('auto')).world); this.ui.saves('save'); return false;
  }
  fail(e) { console.warn(e); this.ui.toast(t('loadFail', { why: t('bad_' + (e.code || 'damaged')).toLowerCase() })); }
  async load(slot, backup = false) { try { const s = await this.saves.read(slot, backup); if (s && (slot === 'auto' || await this.mayLeave(s.world.id))) this.play(s.world); } catch (e) { this.fail(e); } }
  async create(o) { const w = createWorld({ ...o, id: crypto.randomUUID?.() || 'w' + Date.now() + Math.random() }); if (!await this.mayLeave(w.id)) return; catchUp(w); const tell = this.options.goals; this.play(w, tell); this.autosave(); if (tell) { this.halt(); this.ui.story('prologue'); this.ui.stack.at(-1).onback = () => this.hint(); } }
  async toTitle() { await this.autosave(); this.playing = false; this.halt(); this.ui.clear(); await this.ui.title((await this.saves.list())[0].main); }
  download(text, name) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); this.ui.toast(t('exported')); }
  exportWorld() { this.remember(); const w = this.sim.world; this.download(pack(w), `takhta-${w.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'world'}-${new Date().toISOString().slice(0, 10)}.json`); }
  async exportRaw(slot) { this.download(await this.saves.raw(slot), `takhta-slot-${slot}-original.json`); }
  pickFile() { const i = document.getElementById('file'); i.value = ''; i.onchange = async () => { if (!i.files[0]) return; try { const text = await i.files[0].text(), { world } = unpack(text); this.ui.saves('import', { text, world }); } catch (e) { this.fail(e); } }; i.click(); }
  async keepImport(slot, { text }) { try { const { world } = unpack(text); if (!await this.mayLeave(world.id)) return; await this.saves.keep(slot, pack(world)); this.play(world); this.ui.toast(t('saved')); } catch (e) { e.code ? this.fail(e) : (console.error(e), this.ui.toast(t('saveFail'))); } }

  // ---- options and offline
  option(k, v) { this.options[k] = v; try { localStorage.setItem(OPT, JSON.stringify(this.options)); } catch { } this.applyOptions(); }
  applyOptions() { const o = this.options; Object.assign(this.view.opt, { labels: o.labels, debug: o.debug, dpr: o.saver ? 1.25 : 2 }); this.view.resize(); this.wakeIfReady(); }
  wakeIfReady() { if (this.sim) this.wake(); }
  async serviceWorker() {
    const sw = navigator.serviceWorker; if (!sw || location.pathname.includes('/arkib/')) return; const had = !!sw.controller; let reloading = false;
    const ask = () => { if (!sw.controller) return; const c = new MessageChannel(); c.port1.onmessage = e => { this.build = e.data; }; sw.controller.postMessage('version', [c.port2]); };
    sw.addEventListener('controllerchange', () => { if ((had || this.updating) && !reloading) { reloading = true; location.reload(); } else ask(); });
    try {
      // 'none': always ask the server, never the browser's own copy of the file list
      const r = this.reg = await sw.register(new URL('../sw.js', import.meta.url), { updateViaCache: 'none' }); sw.ready.then(() => { this.offline = true; ask(); });
      const offer = s => { if (!this.updating) this.ui.toast(t('newVersion'), [t('update'), () => this.activate(s)]); };
      if (r.waiting && had) offer(r.waiting); r.addEventListener('updatefound', () => { const s = r.installing; s?.addEventListener('statechange', () => { if (s.state === 'installed' && sw.controller) offer(s); }); });
    } catch (e) { console.warn('Offline copy unavailable', e); }
  }
  /** Saves, then lets the downloaded version take over; the page reloads by itself. */
  async activate(worker) { this.updating = true; if (this.playing) { this.lastWords(); await this.autosave(); } worker.postMessage('activate'); }
  /** Menu button: look for a new version now and switch to it. */
  async checkVersion() {
    if (this.updating) return; if (!this.reg || navigator.onLine === false) return this.ui.toast(t('checkFail')); this.updating = true; this.ui.toast(t('checking'));
    try {
      await this.reg.update(); const s = this.reg.installing;
      if (s) await new Promise((ok, bad) => { const see = () => s.state === 'installed' || s.state === 'activated' ? ok() : s.state === 'redundant' && bad(new Error('install failed')); s.addEventListener('statechange', see); see(); });
      if (this.reg.waiting) return await this.activate(this.reg.waiting); this.ui.toast(`${t('latest')} (${VERSION})`);
    } catch (e) { console.warn('Version check failed', e); this.ui.toast(t('checkFail')); }
    this.updating = false;
  }
}
const game = new Game(); globalThis.takhta = game; game.start();
