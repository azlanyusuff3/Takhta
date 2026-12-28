export const TPS = 20;            // simulation ticks per real second at 1x
export const DT = 1 / TPS;
export const DAY_TICKS = 120 * TPS; // two real minutes a day at 1x
export const SPEEDS = [1, 2, 5, 10];
export const START_TICK = Math.round(DAY_TICKS * 8 / 24); // day 1, 08:00
export function readClock(tick) {
  const m = Math.floor((tick % DAY_TICKS) / DAY_TICKS * 1440);
  return { day: Math.floor(tick / DAY_TICKS) + 1, hour: Math.floor(m / 60), minute: m % 60, t: (tick % DAY_TICKS) / DAY_TICKS };
}

/** Turns real frame time into whole ticks. Long gaps (background, sleep) are
 *  dropped, never simulated, so a closed or hidden game does not move on. */
export class Pacer {
  constructor(maxFrame = .25) { this.max = maxFrame; this.acc = 0; }
  reset() { this.acc = 0; }
  take(seconds, speed) {
    if (!(speed > 0)) { this.acc = 0; return 0; }
    this.acc += Math.min(Math.max(seconds, 0), this.max) * speed * TPS;
    const n = Math.floor(this.acc + 1e-9); this.acc -= n; return n;
  }
  get alpha() { return this.acc; }
}
