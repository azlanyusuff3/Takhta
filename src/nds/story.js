// Handheld trial: who says what and what follows. q: what a script may do (main.js). Words are in text.js.
import { SAY } from './text.js';
import { dark, give, note, rest } from './rules.js';

/** The newest words somebody has for where the story stands. */
const line = (id, s) => { const f = s.flags; for (const k of [f.end2 && 'end2', dark(s) && 'night', f.ch2 && 'ch2', f.done && 'done']) if (k && SAY[id + '_' + k]) return SAY[id + '_' + k]; return SAY[id]; };
export const TALK = {
  async liora(q) {
    const { say, ask, s } = q, f = s.flags; if (f.end2) return say(SAY.liora_end2, 'liora'); if (f.guard) return TALK.report2(q); if (f.ch2) return say(SAY.liora_ch2, 'liora'); if (f.done) return say(SAY.liora_after, 'liora'); if (f.won) return TALK.report(q); if (f.job) return say(SAY.liora_wait, 'liora'); await say(f.met ? SAY.liora_early : f.asked ? SAY.liora_again : SAY.liora_ask, 'liora'); f.asked = 1;
    if (await ask([SAY.ask_take, SAY.ask_no], 'liora') !== 0) return say(SAY.liora_no, 'liora'); f.job = 1; note(s, 'job'); q.sound('good'); await say(SAY.liora_take, 'liora'); q.goal();
  },
  async report(q) {
    const { say, s } = q, f = s.flags; await say(SAY.liora_pay, 'liora'); if (!f.done) { f.done = 1; s.gold += 20; give(s, 'ubat', 1); note(s, 'done'); await q.got([['coins', 20], ['ubat', 1]]); } q.save(); await q.bell(2); await say(SAY.end1); const p = await q.arrive('pip'); await say(SAY.end2, 'pip'); await say(SAY.end3, 'liora'); q.leave(p); q.goal(); await q.end();
  },
  async report2(q) {
    const { say, s } = q, f = s.flags; await say(SAY.liora_pay2, 'liora'); if (!f.end2) { f.end2 = 1; s.gold += 40; give(s, 'ubat', 2); note(s, 'end2'); await q.got([['coins', 40], ['ubat', 2]]); } q.save(); await q.bell(1); await say(SAY.shard); await say(SAY.shard2, 'liora'); q.goal(); await q.end();
  },
  async borin(q) { const { say, s } = q; if (s.flags.sharp) return say(SAY.borin_sharp, 'borin'); if (!s.bag.bijih) return say(line('borin', s), 'borin'); await say(SAY.borin_ore, 'borin'); s.bag.bijih--; s.flags.sharp = 1; note(s, 'sharp'); q.sound('good'); q.save(); },
  async bront(q) { const f = q.s.flags; await q.say(f.end2 || !f.ch2 ? line('bront', q.s) : f.guard ? SAY.bront_guard : f.krik ? SAY.bront_krik : f.seen ? SAY.bront_seen : SAY.bront_ch2, 'bront'); },
  async krik(q) { const { s, say } = q, f = s.flags; if (!f.krik) return MOMENTS.goblins(q); if (f.krik === 2 && !s.took.krik) { s.took.krik = 1; await say(SAY.krik_friend, 'krik'); give(s, 'madu', 1); await q.got([['madu', 1]]); return; } await say(f.guard ? SAY.krik_end : SAY.krik, 'krik'); },
  async kok(q) { return q.s.flags.krik ? q.say(SAY.kok, 'kok') : MOMENTS.goblins(q); },
  async salma(q) { const { s, say } = q; if (s.flags.end2) return say(SAY.salma_end2, 'salma'); if (s.took.salma) return say(SAY.salma_again, 'salma'); await say(SAY.salma, 'salma'); s.took.salma = 1; give(s, 'madu', 1); await q.got([['madu', 1]]); },
  async teo(q) { const { say, s } = q; if (!s.flags.job) return say(SAY.teo_idle, 'teo'); await say(SAY.teo_join, 'teo'); s.flags.teo = 1; q.follow(); q.sound('good'); },
  async mate(q, id) { if (id === 'nessa') return q.say(q.s.map === 'jambatan' && !q.s.flags.guard ? SAY.nessa_bridge : SAY.nessa_with, 'nessa'); if (q.s.map === 'jambatan') return q.say(SAY.teo_bridge, 'teo'); return q.say(q.s.map === 'padang' && !q.s.flags.won ? SAY.teo_field : SAY.teo_with, 'teo'); },
  async nessa(q) { await q.say(line('nessa', q.s), 'nessa'); note(q.s, 'nessa'); },
  async rosa(q) { await q.say(line('rosa', q.s), 'rosa'); await TALK.bed(q, SAY.rosa_ask, 'rosa'); },
  async bed(q, text = SAY.bed, who) { const { s, say, ask } = q, n = await ask([SAY.bed_day, SAY.bed_night, SAY.bed_no], who, text); if (n > 1 || n < 0) return; const to = n ? 'malam' : 'pagi'; await q.sleep(() => rest(s, to)); await say(SAY['slept_' + to]); if (to === 'pagi' && s.flags.done && !s.flags.ch2) { s.flags.ch2 = 1; await q.arrive('nessa'); await say(SAY.wake2, 'nessa'); s.flags.nes = 1; q.follow('nessa'); note(s, 'ch2'); q.sound('good'); q.goal(); } q.save(); },
  async mira(q) { await q.say(line('mira', q.s), 'mira'); await q.shop(); },
  async other(q, id) { await q.say(line(id, q.s), id); },
};
export const MOMENTS = {
  async opening(q) { await q.pan(); await q.say(SAY.opening); },
  async firstBell(q) { q.s.flags.bell = 1; await q.bell(1); await q.say(SAY.bell); note(q.s, 'bell'); if (!dark(q.s)) await q.say(SAY.bellNessa, 'nessa'); q.save(); },
  /** Meeting the slime. Without the job or without Teo it runs. */
  async slime(q) { const { s, say } = q, f = s.flags; if (!f.job || !f.teo) { f.met = 1; await say(SAY.scare); q.scare(); return; } await say(f.fought ? SAY.retry : SAY.fight); f.fought = 1; const r = await q.battle(['slime', 'anak']); if (r === 'win') { f.won = 1; give(s, 'gel', 2); note(s, 'won'); q.gone(); await say(SAY.won); await q.got([['gel', 2]]); q.goal(); } else if (r === 'lose') { note(s, 'fell'); await say(SAY.fell, 'teo'); } q.save(); },
  /** The way east is shut until the guild sends somebody. */
  async shut(q) { q.back(-1, 0); await q.say(SAY.bront_shut, 'bront'); },
  /** Halfway over the stone bridge. */
  async bridge(q) {
    const { s, say } = q, f = s.flags; if (!f.krik) { await q.quake(); q.back(-4, 0); f.seen = 1; note(s, 'seen'); await say(SAY.shake); q.goal(); return q.save(); } await say(f.stood ? SAY.guard_again : SAY.guardian); f.stood = 1; const r = await q.battle(['penjaga']);
    if (r === 'win') { f.guard = 1; give(s, 'serpih', 1); note(s, 'guard'); await say(SAY.guard_won); await q.got([['serpih', 1]]); q.goal(); } else if (r === 'lose') await say(SAY.guard_lost, 'teo'); else q.back(-4, 0); q.save();
  },
  /** Two hungry thieves: bread, a fight, or another time. */
  async goblins(q) {
    const { s, say, ask } = q, f = s.flags; f.seen = 1; await say(SAY.goblins, 'krik'); const has = s.bag.roti > 0, n = await ask([...(has ? [`${SAY.gob_bread} (${s.bag.roti})`] : []), SAY.gob_fight, SAY.gob_leave], 'krik'), pick = has ? n : n + 1; if (pick === 2) { if (!has) await say(SAY.gob_none); return; }
    if (pick === 0) { s.bag.roti--; f.krik = 2; note(s, 'fed'); q.sound('good'); await say(SAY.fed, 'krik'); } else { const r = await q.battle(['goblin', 'pelontar']); if (r === 'lose') { await say(SAY.fell, 'teo'); return q.save(); } if (r !== 'win') return q.save(); f.krik = 1; note(s, 'beat'); await say(SAY.beaten, 'krik'); } await say(SAY.krik_tells, 'krik'); q.goal(); q.save();
  },
  async crack(q) { q.sound('bell', .35); await q.say(SAY.crack ?? q.t('crack')); note(q.s, 'crack'); },
};
