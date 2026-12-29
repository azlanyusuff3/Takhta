// Handheld trial: who says what and what follows. q: what a script may do (main.js). Words are in text.js.
import { SAY } from './text.js';
import { dark, give, note, rest } from './rules.js';

const later = s => s.flags.done ? 'done' : dark(s) ? 'night' : '', line = (id, s) => SAY[id + '_' + later(s)] || SAY[id];
export const TALK = {
  async liora(q) {
    const { say, ask, s } = q, f = s.flags; if (f.done) return say(SAY.liora_after, 'liora'); if (f.won) return TALK.report(q); if (f.job) return say(SAY.liora_wait, 'liora'); await say(f.met ? SAY.liora_early : f.asked ? SAY.liora_again : SAY.liora_ask, 'liora'); f.asked = 1;
    if (await ask([SAY.ask_take, SAY.ask_no], 'liora') !== 0) return say(SAY.liora_no, 'liora'); f.job = 1; note(s, 'job'); q.sound('good'); await say(SAY.liora_take, 'liora'); q.goal();
  },
  async report(q) {
    const { say, s } = q, f = s.flags; await say(SAY.liora_pay, 'liora'); if (!f.done) { f.done = 1; s.gold += 20; give(s, 'ubat', 1); note(s, 'done'); await q.got([['coins', 20], ['ubat', 1]]); } q.save(); await q.bell(2); await say(SAY.end1); const p = await q.arrive('pip'); await say(SAY.end2, 'pip'); await say(SAY.end3, 'liora'); q.leave(p); q.goal(); await q.end();
  },
  async teo(q) { const { say, s } = q; if (!s.flags.job) return say(SAY.teo_idle, 'teo'); await say(SAY.teo_join, 'teo'); s.flags.teo = 1; q.follow(); q.sound('good'); },
  async mate(q) { return q.say(q.s.map === 'padang' && !q.s.flags.won ? SAY.teo_field : SAY.teo_with, 'teo'); },
  async nessa(q) { await q.say(line('nessa', q.s), 'nessa'); note(q.s, 'nessa'); },
  async rosa(q) { await q.say(SAY.rosa, 'rosa'); await TALK.bed(q, SAY.rosa_ask, 'rosa'); },
  async bed(q, text = SAY.bed, who) { const { s, say, ask } = q, n = await ask([SAY.bed_day, SAY.bed_night, SAY.bed_no], who, text); if (n > 1 || n < 0) return; const to = n ? 'malam' : 'pagi'; await q.sleep(() => rest(s, to)); await say(SAY['slept_' + to]); q.save(); },
  async mira(q) { await q.say(SAY.mira, 'mira'); await q.shop(); },
  async other(q, id) { await q.say(line(id, q.s), id); },
};
export const MOMENTS = {
  async opening(q) { await q.pan(); await q.say(SAY.opening); },
  async firstBell(q) { q.s.flags.bell = 1; await q.bell(1); await q.say(SAY.bell); note(q.s, 'bell'); if (!dark(q.s)) await q.say(SAY.bellNessa, 'nessa'); q.save(); },
  /** Meeting the slime. Without the job or without Teo it runs. */
  async slime(q) { const { s, say } = q, f = s.flags; if (!f.job || !f.teo) { f.met = 1; await say(SAY.scare); q.scare(); return; } await say(f.fought ? SAY.retry : SAY.fight); f.fought = 1; const r = await q.battle(['slime', 'anak']); if (r === 'win') { f.won = 1; give(s, 'gel', 2); note(s, 'won'); await say(SAY.won); await q.got([['gel', 2]]); q.goal(); } else if (r === 'lose') { note(s, 'fell'); await say(SAY.fell, 'teo'); } q.save(); },
  async crack(q) { q.sound('bell', .35); await q.say(SAY.crack ?? q.t('crack')); note(q.s, 'crack'); },
};
