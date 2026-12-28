// Shared adult skeleton, five heads tall, in one 256 x 256 walk cell with the
// foot anchor at (128, 224). The templates, the placeholder walker and later
// the wearable layers all use these joints and hand sockets.
const AXIS = { SW: [0, 1], SE: [1, 0], NE: [0, -1], NW: [-1, 0] }, RIGHT = { SW: 'NW', SE: 'SW', NE: 'SE', NW: 'NE' };
export function pose(dir, frame) {
  const on = ([x, y]) => [(x - y), (x + y) / 2], F = on(AXIS[dir]), R = on(AXIS[RIGHT[dir]]);
  const p = (fwd, side, up) => [128 + F[0] * fwd + R[0] * side, 224 + F[1] * fwd + R[1] * side - up];
  // stride: + means left foot in front. The lifted foot passes the standing one.
  const s = [22, 0, -22, 0, 0][frame], liftL = frame === 3 ? 13 : 0, liftR = frame === 1 ? 13 : 0, bob = frame % 2 ? 3 : 0;   // frame 4 stands still
  const leg = (side, f, lift) => ({ hip: p(0, side, 92 + bob), knee: p(f * .5 + (lift ? 11 : frame === 4 ? 1 : 4), side, 47 + lift * .8), ankle: p(f - (lift ? 9 : 0), side, 9 + lift), toe: p(f + 11 - (lift ? 9 : 0), side, 3 + lift * .6) });
  const arm = (side, f) => ({ shoulder: p(0, side, 131 + bob), elbow: p(f * .4 - 3, side * 1.15, 106 + bob), hand: p(f * .9 + 3, side * 1.15, 82 + bob) });
  return { neck: p(0, 0, 150 + bob), head: p(2, 0, 171 + bob), headR: 19, pelvis: p(0, 0, 94 + bob), left: { ...leg(-8, s, liftL), ...arm(-16, -s) }, right: { ...leg(8, -s, liftR), ...arm(16, s) }, front: F[1] > 0, forward: F, side: R };
}
