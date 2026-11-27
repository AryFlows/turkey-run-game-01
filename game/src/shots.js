// Turkey Trot — screenshot staging for the entry's screenshots.
// One job: drive the game into a frozen, deterministic frame for each shot
// (?shot=title|play|chase|end), using a seeded run and a simple autopilot,
// so the screenshots are real renders of the game's own code. Normal play
// never calls this file: it only runs when the page carries ?shot=.
import { GROUND_Y } from './config.js';

const STEP = 1 / 60;

// Jump when the nearest live obstacle is close enough to need it. The jump
// arc only stays above an obstacle for a short stretch of ground, so the
// trigger is close in: jumping too early lands the turkey on top of the
// obstacle. Wide and tall obstacles (oven) need the double jump instead.
function autopilotStep(game, input) {
  const turkey = game.turkey;
  const ahead = game.obstacles.list
    .filter((ob) => ob.x + ob.w > turkey.x - 40)
    .sort((a, b) => a.x - b.x)[0];
  let jump = false;
  let duck = false;
  if (ahead) {
    const distance = ahead.x - turkey.x;
    const trigger = ahead.kind === 'oven' ? 200 : ahead.kind === 'knife' ? 200 : 155;
    const grounded = turkey.y >= GROUND_Y - 0.5;
    if (grounded && distance < trigger) jump = true;
    // Double jump: still airborne over a wide obstacle and near the top of
    // the arc (vy close to zero). The oven is too tall for one jump, so
    // the second jump has to come before the turkey starts falling onto it.
    // But a double jump carries the turkey far: only take it when the next
    // obstacle after this one is far enough away to land in front of.
    if (!grounded && turkey.jumps === 1 && turkey.vy > -150) {
      const over = turkey.x + 28 > ahead.x - 30 && turkey.x - 26 < ahead.x + ahead.w + 10;
      const sorted = game.obstacles.list
        .filter((ob) => ob.x + ob.w > turkey.x - 40)
        .sort((a, b) => a.x - b.x);
      const next = sorted[1];
      const roomToLand = !next || next.x - turkey.x > 560;
      if (over && roomToLand && (ahead.kind === 'oven' || ahead.w > 80)) jump = true;
    }
    if (ahead.kind === 'hay' && distance < 120 && game.gap < 130) duck = true;
  }
  if (jump) input.setScripted(['jump']);
  else input.setScripted([]);
  input.setScriptedDuck(duck);
  game.update(STEP);
}

function runFor(game, input, seconds, stepFn) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i++) {
    if (game.state !== 'playing') break;
    stepFn(game, input);
  }
}

export function stageShot(game, input, kind, seed) {
  game.seed = seed;
  if (kind === 'title') {
    game.reset(seed);
    game.state = 'title';
    runFor(game, input, 0.6, () => game.update(STEP));
    return;
  }
  game.start();
  if (kind === 'play') {
    // Run clean for a while, then one stumble so the farmer is right on the
    // turkey's tail. Freeze the frame only once the turkey is back on the
    // ground with the next obstacle in sight: a run, a chase and a jump to
    // make, all in one readable frame.
    runFor(game, input, 3.0, autopilotStep);
    game.onHit({ kind: 'fence' });
    const limit = Math.round(9 / STEP);
    for (let i = 0; i < limit; i++) {
      if (game.state !== 'playing') break;
      autopilotStep(game, input);
      const grounded = game.turkey.y >= GROUND_Y - 0.5;
      const ahead = game.obstacles.list
        .filter((ob) => ob.x + ob.w > game.turkey.x - 40)
        .sort((a, b) => a.x - b.x)[0];
      const near = ahead && ahead.x - game.turkey.x > 180 && ahead.x - game.turkey.x < 430;
      if (grounded && near && game.distanceM > 60) break;
    }
    return;
  }
  if (kind === 'chase') {
    runFor(game, input, 3.0, autopilotStep);
    // Two stumbles in a row pull the farmer right onto the turkey's tail.
    game.onHit({ kind: 'fence' });
    runFor(game, input, 0.5, autopilotStep);
    game.onHit({ kind: 'hay' });
    runFor(game, input, 0.4, autopilotStep);
    return;
  }
  if (kind === 'end') {
    // Never jump: the turkey trips over the farm and the farmer catches it.
    runFor(game, input, 25, () => game.update(STEP));
    if (game.state === 'playing') game.endRun('caught');
    return;
  }
  game.state = 'title';
}
