// Turkey Trot — the turkey double jump: physics, drawing and the run cycle.
// One job: know where the turkey is, how it moves, and what it looks like.
// The bird draws bigger than its collision box on purpose: a generous
// hitbox keeps a narrow escape fair while the turkey reads at a glance.
import { GRAVITY, GROUND_Y, JUMP_SPEED, DOUBLE_JUMP_SPEED, PLAYER_X, COLOURS, TURKEY_SCALE } from './config.js';

export function createTurkey() {
  const turkey = {
    x: PLAYER_X,
    y: GROUND_Y,
    vy: 0,
    w: 62,
    h: 58,
    jumps: 0,
    ducking: false,
    stumble: 0,
    shield: 0,
    runPhase: 0,
    facing: 1,
    puffs: [],

    reset() {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.jumps = 0;
      turkey.ducking = false;
      turkey.stumble = 0;
      turkey.shield = 0;
      turkey.runPhase = 0;
      turkey.puffs = [];
    },

    // Feet-on-ground box, shrunk while ducking so low cover hides the bird.
    box() {
      if (turkey.ducking) return { x: turkey.x - 26, y: turkey.y - 30, w: 56, h: 30 };
      return { x: turkey.x - 26, y: turkey.y - 56, w: 54, h: 56 };
    },

    jump() {
      if (turkey.jumps === 0 && turkey.y >= GROUND_Y - 0.5) {
        turkey.vy = -JUMP_SPEED;
        turkey.jumps = 1;
        turkey.spawnPuffs(3, GROUND_Y - 4);
        return true;
      }
      if (turkey.jumps === 1) {
        turkey.vy = -DOUBLE_JUMP_SPEED;
        turkey.jumps = 2;
        turkey.spawnPuffs(2, turkey.y + 20);
        return true;
      }
      return false;
    },

    // Dust puffs at the feet: takeoff kicks up dust, a hard landing too.
    // Pure motion feel — they never collide with anything.
    spawnPuffs(count, y) {
      for (let i = 0; i < count; i++) {
        turkey.puffs.push({
          x: turkey.x - 20 + i * 16 + (i % 2) * 8,
          y,
          r: 5 + (i % 3) * 3,
          life: 0.45,
        });
      }
    },

    update(dt, duckHeld) {
      turkey.ducking = duckHeld && turkey.y >= GROUND_Y - 0.5;
      const falling = turkey.vy;
      turkey.vy += GRAVITY * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= GROUND_Y) {
        if (falling > 500) turkey.spawnPuffs(4, GROUND_Y - 4);
        turkey.y = GROUND_Y;
        turkey.vy = 0;
        turkey.jumps = 0;
      }
      if (turkey.stumble > 0) turkey.stumble -= dt;
      if (turkey.shield > 0) turkey.shield -= dt;
      turkey.runPhase += dt * (turkey.y >= GROUND_Y - 0.5 ? 11 : 4);
      for (const puff of turkey.puffs) {
        puff.life -= dt;
        puff.r += dt * 26;
        puff.y -= dt * 12;
      }
      turkey.puffs = turkey.puffs.filter((puff) => puff.life > 0);
    },

    draw(ctx, time) {
      const squash = turkey.ducking ? 0.55 : 1;
      const airborne = turkey.y < GROUND_Y - 0.5;
      const legSwing = airborne ? 0.5 : Math.sin(turkey.runPhase) * 0.9;
      const flicker = turkey.shield > 0 && Math.floor(time * 10) % 2 === 0;

      // Dust puffs, drawn in world space before the scaled bird.
      for (const puff of turkey.puffs) {
        ctx.fillStyle = `rgba(210, 190, 160, ${Math.max(0, puff.life * 1.4)})`;
        ctx.beginPath();
        ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      // Drawn bigger than the collision box, feet kept on the ground: the
      // translate sits one scaled body above the feet, not at the body.
      ctx.translate(turkey.x, turkey.y + 8 - TURKEY_SCALE * (30 * squash + 8));
      ctx.scale(TURKEY_SCALE, TURKEY_SCALE);
      if (turkey.stumble > 0) ctx.rotate(Math.sin(time * 30) * 0.06);
      if (flicker) ctx.globalAlpha = 0.55;

      // Fanned tail feathers.
      for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.rotate(i * 0.38);
        ctx.fillStyle = [COLOURS.tailC, COLOURS.tailA, COLOURS.tailB, COLOURS.tailA, COLOURS.tailC][i + 2];
        ctx.beginPath();
        ctx.ellipse(-26, -16, 9, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Body.
      ctx.fillStyle = COLOURS.turkeyBody;
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 26 * squash, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLOURS.turkeyLight;
      ctx.beginPath();
      ctx.ellipse(6, 8, 20, 14 * squash, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wing, flapping a little while airborne.
      const wingLift = airborne ? -0.5 : Math.sin(turkey.runPhase) * 0.12;
      ctx.save();
      ctx.translate(-4, -4);
      ctx.rotate(wingLift);
      ctx.fillStyle = COLOURS.turkeyDark;
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 11, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Legs.
      ctx.strokeStyle = COLOURS.beak;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const swing = legSwing * side;
        ctx.beginPath();
        ctx.moveTo(side * 8, 22 * squash);
        ctx.lineTo(side * 8 + swing * 10, 30 * squash + 8);
        ctx.stroke();
      }

      // Neck and head.
      ctx.fillStyle = COLOURS.turkeyBody;
      ctx.beginPath();
      ctx.ellipse(24, -26 * squash, 10, 18 * squash, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLOURS.turkeyLight;
      ctx.beginPath();
      ctx.arc(30, -42 * squash, 11, 0, Math.PI * 2);
      ctx.fill();

      // Beak, wattle and eye.
      ctx.fillStyle = COLOURS.beak;
      ctx.beginPath();
      ctx.moveTo(38, -44 * squash);
      ctx.lineTo(50, -40 * squash);
      ctx.lineTo(38, -37 * squash);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = COLOURS.wattle;
      ctx.beginPath();
      ctx.ellipse(36, -34 * squash, 4, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c1410';
      ctx.beginPath();
      ctx.arc(33, -45 * squash, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Golden shield shimmer while a feather protects the bird.
      if (turkey.shield > 0) {
        ctx.strokeStyle = 'rgba(255, 210, 62, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -6, 52, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },
  };
  return turkey;
}
