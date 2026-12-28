import { Land } from '../world/land.js';
import { runDue } from './events.js';
import { movement } from './movement.js';
import { routine } from './routine.js';
import { rest } from './village.js';
import './nature.js';

/** Systems run in this order on every tick. Later batches add theirs here
 *  (schedules, combat, economy...). None may touch the DOM, camera or real time. */
export const SYSTEMS = [routine, movement, rest];

/** Runs one world. The only thing that advances world.clock.tick. */
export class Sim {
  constructor(world) { this.world = world; this.land = new Land(world); this.steer = {}; this.pace = {};   // pace: remembered until belongings change
    this.news = []; }
  tick() {
    this.world.clock.tick++;
    runDue(this.world, this);
    for (const s of SYSTEMS) s(this.world, this);
  }
  run(n) { for (let i = 0; i < n; i++) this.tick(); }
}
