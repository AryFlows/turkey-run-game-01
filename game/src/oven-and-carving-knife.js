// Turkey Trot — the oven and the carving knife, with the fences, hay bales,
// pumpkins and pots around them. One job: spawn fair jumps, scroll them,
// draw them, and tell the game when the turkey clips one.
import { GROUND_Y, OBSTACLES, VIEW, SPAWN_GAP_MIN, SPAWN_GAP_MAX, PAIR_GAP_PX, PAIR_CHANCE, MIN_SPAWN_GAP_PX } from './config.js';
import { mulberry32, pickWeighted, range, boxesOverlap } from './util.js';

// Which kinds appear in each stage, and how often.
const STAGE_TABLES = [
  { from: 0, kinds: ['fence', 'hay', 'pumpkin'] },
  { from: 400, kinds: ['fence', 'hay', 'pumpkin', 'knife', 'pot'] },
  { from: 900, kinds: ['fence', 'hay', 'knife', 'oven', 'pot'] },
];

export function createObstacles(seed) {
  let rng = mulberry32(seed);
  const field = {
    list: [],
    spawnIn: 1.1,

    reset(newSeed) {
      rng = mulberry32(newSeed);
      field.list = [];
      field.spawnIn = 1.1;
    },

    update(dt, speed, distanceM) {
      field.spawnIn -= dt;
      if (field.spawnIn <= 0) {
        field.spawn(distanceM);
        // Spacing is in seconds, not pixels: a jump carries the turkey
        // 0.78 s of travel, and a double jump longer still, so the gap
        // between obstacles must always outlast one jump, at any speed, or
        // the turkey can land on the next obstacle before it can jump again.
        field.spawnIn = range(rng, SPAWN_GAP_MIN, SPAWN_GAP_MAX);
      }
      for (const ob of field.list) {
        ob.x -= speed * dt;
        if (ob.kind === 'knife') ob.phase += dt * 3.2;
        if (ob.kind === 'oven') ob.phase += dt * 5;
      }
      field.list = field.list.filter((ob) => ob.x + ob.w > -80);
    },

    spawn(distanceM) {
      let table = STAGE_TABLES[0];
      for (const entry of STAGE_TABLES) {
        if (distanceM >= entry.from) table = entry;
      }
      const kinds = table.kinds.map((kind) => ({ kind, weight: OBSTACLES[kind].weight }));
      const picked = pickWeighted(rng, kinds).kind;
      const shape = OBSTACLES[picked];
      // Keep a minimum gap to the rightmost obstacle on screen: a pair
      // member spawns 520 px behind its partner, and without this the next
      // regular spawn could land almost on top of it — two obstacles a
      // jump apart with no room to land between them. That killed the v2
      // autopilot three times in 66 m. Ovens and knives need a wider gap
      // than the rest: the turkey lands ~300 px past the obstacle it just
      // jumped, and an oven or knife needs the full 200 px trigger distance
      // to rise above its 158 px top — a 420 px gap left the turkey
      // taking off at ~100 px and dying on the ascent.
      let needGap = picked === 'oven' || picked === 'knife' ? 560 : MIN_SPAWN_GAP_PX;
      // Anything spawning after an oven needs 700 px: the oven is only
      // cleared by a double jump, which carries the turkey ~430 px past
      // it, and the next obstacle still needs its full trigger distance
      // in front of it. Two ovens 560 px apart were unjumpable either
      // way — single jump dies on the back edge, double jump lands on
      // the next oven.
      let rightmost = null;
      for (const ob of field.list) {
        if (!rightmost || ob.x > rightmost.x) rightmost = ob;
      }
      if (rightmost && rightmost.kind === 'oven') needGap = Math.max(needGap, 700);
      let spawnX = VIEW.width + 40;
      for (const ob of field.list) {
        if (ob.x + needGap > spawnX) spawnX = ob.x + needGap;
      }
      field.list.push({
        kind: picked,
        x: spawnX,
        w: shape.w,
        h: shape.h,
        phase: range(rng, 0, Math.PI * 2),
        hit: false,
      });
      // Pairs: a second small obstacle a jump past the first, so the screen
      // holds two things to dodge at once. Never pair behind an oven or a
      // knife — the double jump over those needs clear landing room.
      const small = ['fence', 'hay', 'pumpkin', 'pot'];
      if (distanceM >= 400 && small.includes(picked) && rng() < PAIR_CHANCE) {
        const second = small[Math.floor(rng() * small.length)];
        const secondShape = OBSTACLES[second];
        field.list.push({
          kind: second,
          x: spawnX + PAIR_GAP_PX,
          w: secondShape.w,
          h: secondShape.h,
          phase: range(rng, 0, Math.PI * 2),
          hit: false,
        });
      }
    },

    // Collision box for one obstacle. The knife bobs, so its box rides low
    // only while the blade is down; the oven's flames are drawn, not solid.
    // The knife's tip is thin, so its box starts a little below the point.
    boxOf(ob) {
      if (ob.kind === 'knife') {
        const drop = Math.max(0, Math.sin(ob.phase)) * 46;
        return { x: ob.x + 4, y: GROUND_Y - ob.h + drop + 12, w: ob.w - 8, h: ob.h - drop - 12 };
      }
      return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
    },

    // First un-hit obstacle overlapping the turkey's box, or null.
    checkHit(turkeyBox) {
      for (const ob of field.list) {
        if (ob.hit) continue;
        if (boxesOverlap(turkeyBox, field.boxOf(ob))) {
          ob.hit = true;
          return ob;
        }
      }
      return null;
    },

    draw(ctx, time) {
      for (const ob of field.list) field.drawOne(ctx, ob, time);
    },

    drawOne(ctx, ob, time) {
      const top = GROUND_Y - ob.h;
      ctx.save();
      if (ob.kind === 'fence') {
        ctx.fillStyle = '#8a6d3b';
        ctx.fillRect(ob.x, top, 5, ob.h);
        ctx.fillRect(ob.x + ob.w - 5, top, 5, ob.h);
        ctx.fillStyle = '#a8874f';
        ctx.fillRect(ob.x - 4, top + 12, ob.w + 8, 8);
        ctx.fillRect(ob.x - 4, top + 40, ob.w + 8, 8);
      } else if (ob.kind === 'hay') {
        ctx.fillStyle = '#d9a441';
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - ob.h / 2 + 8, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b4762e';
        ctx.lineWidth = 3;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(ob.x + ob.w / 2, GROUND_Y - ob.h / 2 + 8, 18 + Math.abs(i) * 9, 0.3 * i, Math.PI - 0.3 * i);
          ctx.stroke();
        }
      } else if (ob.kind === 'pumpkin') {
        ctx.fillStyle = '#e07a2e';
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b45a1b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - ob.h / 2, ob.w / 4, ob.h / 2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#5d8a3c';
        ctx.fillRect(ob.x + ob.w / 2 - 3, top - 6, 6, 12);
        ctx.fillStyle = '#1c1410';
        ctx.beginPath();
        ctx.arc(ob.x + ob.w / 2 - 10, GROUND_Y - ob.h / 2 - 4, 3, 0, Math.PI * 2);
        ctx.arc(ob.x + ob.w / 2 + 10, GROUND_Y - ob.h / 2 - 4, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (ob.kind === 'knife') {
        const drop = Math.max(0, Math.sin(ob.phase)) * 46;
        const bladeTop = top + drop;
        // A wooden beam across the top of the frame, so the rope hangs
        // from something instead of from nowhere — and a soft shadow on
        // the ground, so the blade reads as a thing in the world.
        ctx.fillStyle = '#6b4a26';
        ctx.fillRect(ob.x - 16, 0, ob.w + 32, 10);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w / 2, GROUND_Y + 6, 42, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#4a2f1d';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ob.x + ob.w / 2, 0);
        ctx.lineTo(ob.x + ob.w / 2, bladeTop);
        ctx.stroke();
        ctx.fillStyle = '#dfe6ee';
        ctx.beginPath();
        ctx.moveTo(ob.x + 4, bladeTop);
        ctx.lineTo(ob.x + ob.w - 4, bladeTop);
        ctx.lineTo(ob.x + ob.w / 2, bladeTop + ob.h - drop - 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#4a2f1d';
        ctx.fillRect(ob.x + 2, bladeTop - 12, ob.w - 4, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(ob.x + 9, bladeTop + 8, 4, ob.h - drop - 30);
      } else if (ob.kind === 'oven') {
        ctx.fillStyle = '#5b5b66';
        ctx.fillRect(ob.x, top, ob.w, ob.h);
        ctx.fillStyle = '#3f3f48';
        ctx.fillRect(ob.x + 8, top + 10, ob.w - 16, 54);
        const flame = 0.6 + 0.4 * Math.sin(ob.phase);
        ctx.fillStyle = '#ff5a1f';
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w / 2, top + 34, 26 * flame, 18 * flame, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff9d00';
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w / 2, top + 38, 15 * flame, 11 * flame, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c8ccd4';
        ctx.fillRect(ob.x + 10, top + 78, ob.w - 20, 6);
        ctx.fillStyle = '#2e2a26';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(ob.x + 30 + i * 34, top + 108, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ff5a1f';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HOT!', ob.x + ob.w / 2, top + 140);
      } else if (ob.kind === 'pot') {
        ctx.fillStyle = '#3d3d46';
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w / 2, top + 14, ob.w / 2, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(ob.x, top + 14, ob.w, ob.h - 14);
        ctx.fillStyle = '#7fb069';
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w / 2, top + 12, ob.w / 2 - 8, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  };
  return field;
}
