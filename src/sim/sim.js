import { Land } from '../world/land.js';
import { runDue } from './events.js';
import { movement } from './movement.js';
import { routine } from './routine.js';
import { battle } from './battle.js';
import { getUp, rest } from './village.js';
import { band } from './dungeon.js';
import { pets } from './pets.js';
import { guild } from './guild.js';
import { load } from './person.js';
import { folk } from './town.js';
import { finds } from './finds.js';
import './nature.js';

/** Systems run in this order on every tick. Later batches add theirs here
 *  (schedules, combat, economy...). None may touch the DOM, camera or real time. */
export const SYSTEMS = [routine, folk, movement, band, battle, guild, pets, rest, finds];

/** Runs one world. The only thing that advances world.clock.tick. */
export class Sim {
  constructor(world) { this.world = world; this.land = new Land(world); this.steer = {}; this.pace = {};   // pace: remembered until belongings change
    this.news = []; this.sparks = []; this.vital = {}; }   // sparks: things to show once, never saved. vital: remembered like pace
  rouse(w, a, sim) { getUp(w, a, sim); }
  /** Gear, level or titles of this person changed. */
  changed(person) { delete this.pace[person]; delete this.vital[this.world.people[person]?.actor]; }
  space(person) { return load(this.world, person); }
  tick() {
    this.world.clock.tick++;
    runDue(this.world, this);
    for (const s of SYSTEMS) s(this.world, this);
  }
  run(n) { for (let i = 0; i < n; i++) this.tick(); }
}
