// Turkey Trot — the world: parallax scenery, stage palettes and pickups.
// One job: paint the farmyard, the barn, the kitchen and the forest gate
// scrolling past, and scatter the corn and feathers worth chasing.
import { GROUND_Y, STAGES, VIEW, CORN_SCORE, FEATHER_SCORE } from './config.js';
import { mulberry32, range, boxesOverlap } from './util.js';

export function createWorld(seed) {
  let rng = mulberry32(seed);
  const world = {
    scroll: 0,
    clouds: [],
    pickups: [],
    pickupIn: 1.6,
    banner: '',
    bannerT: 0,

    reset(newSeed) {
      rng = mulberry32(newSeed);
      world.scroll = 0;
      world.pickups = [];
      world.pickupIn = 1.6;
      world.banner = '';
      world.bannerT = 0;
      world.clouds = [];
      for (let i = 0; i < 7; i++) {
        world.clouds.push({ x: rng() * VIEW.width, y: 40 + rng() * 130, s: 0.6 + rng() * 0.9 });
      }
    },

    stageFor(distanceM) {
      let stage = STAGES[0];
      for (const entry of STAGES) {
        if (distanceM >= entry.from) stage = entry;
      }
      return stage;
    },

    update(dt, speed, distanceM, turkeyBox) {
      world.scroll += speed * dt;
      for (const cloud of world.clouds) {
        cloud.x -= speed * 0.12 * dt;
        if (cloud.x < -160) {
          cloud.x = VIEW.width + 40;
          cloud.y = 40 + rng() * 130;
        }
      }
      const stage = world.stageFor(distanceM);
      if (stage.name !== world.banner && world.bannerT <= 0) {
        world.banner = stage.name;
        world.bannerT = 2.4;
      }
      if (world.bannerT > 0) world.bannerT -= dt;

      world.pickupIn -= dt;
      if (world.pickupIn <= 0) {
        const kind = rng() < 0.16 ? 'feather' : 'corn';
        world.pickups.push({
          kind,
          x: VIEW.width + 40,
          y: kind === 'feather' ? GROUND_Y - 150 - rng() * 60 : GROUND_Y - 46,
          taken: false,
          phase: range(rng, 0, Math.PI * 2),
        });
        world.pickupIn = range(rng, 1.2, 2.6);
      }
      let gained = 0;
      let feather = false;
      for (const item of world.pickups) {
        item.x -= speed * dt;
        item.phase += dt * 4;
        if (!item.taken && boxesOverlap(turkeyBox, { x: item.x - 18, y: item.y - 18, w: 36, h: 36 })) {
          item.taken = true;
          if (item.kind === 'corn') gained += CORN_SCORE;
          else {
            gained += FEATHER_SCORE;
            feather = true;
          }
        }
      }
      world.pickups = world.pickups.filter((item) => !item.taken && item.x > -60);
      return { gained, feather };
    },

    drawBackground(ctx, distanceM, time) {
      const stage = world.stageFor(distanceM);
      const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      sky.addColorStop(0, stage.sky[0]);
      sky.addColorStop(1, stage.sky[1]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 2);

      // Sun.
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(1120, 84, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 243, 196, 0.5)';
      ctx.beginPath();
      ctx.arc(1120, 84, 58, 0, Math.PI * 2);
      ctx.fill();

      // Clouds, slow parallax.
      ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
      for (const cloud of world.clouds) {
        ctx.beginPath();
        ctx.ellipse(cloud.x, cloud.y, 56 * cloud.s, 20 * cloud.s, 0, 0, Math.PI * 2);
        ctx.ellipse(cloud.x + 40 * cloud.s, cloud.y + 6, 40 * cloud.s, 16 * cloud.s, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Far hills and trees, mid parallax.
      const hillOff = (world.scroll * 0.25) % 420;
      ctx.fillStyle = 'rgba(122, 90, 40, 0.55)';
      for (let i = -1; i < 4; i++) {
        const hx = i * 420 - hillOff;
        ctx.beginPath();
        ctx.ellipse(hx + 210, GROUND_Y + 4, 230, 92, 0, Math.PI, 0);
        ctx.fill();
      }
      const treeOff = (world.scroll * 0.5) % 360;
      for (let i = -1; i < 5; i++) {
        const tx = i * 360 - treeOff + 90;
        ctx.fillStyle = '#6e4a26';
        ctx.fillRect(tx - 4, GROUND_Y - 96, 8, 96);
        ctx.fillStyle = stage.name === 'THE KITCHEN' ? '#c96a2e' : '#b4762e';
        ctx.beginPath();
        ctx.arc(tx, GROUND_Y - 118, 34, 0, Math.PI * 2);
        ctx.arc(tx - 24, GROUND_Y - 96, 22, 0, Math.PI * 2);
        ctx.arc(tx + 24, GROUND_Y - 96, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ground.
      ctx.fillStyle = stage.ground;
      ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
      ctx.fillStyle = stage.grass;
      ctx.fillRect(0, GROUND_Y, VIEW.width, 12);
      // Dirt texture dashes, full parallax.
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      const dashOff = world.scroll % 90;
      for (let x = -dashOff; x < VIEW.width; x += 90) {
        ctx.fillRect(x, GROUND_Y + 34, 34, 5);
        ctx.fillRect(x + 46, GROUND_Y + 62, 22, 4);
      }
    },

    drawPickups(ctx) {
      for (const item of world.pickups) {
        const bob = Math.sin(item.phase) * 5;
        if (item.kind === 'corn') {
          ctx.save();
          ctx.translate(item.x, item.y + bob);
          ctx.fillStyle = '#ffd23e';
          ctx.beginPath();
          ctx.ellipse(0, 0, 12, 17, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#d9a41f';
          ctx.lineWidth = 2;
          for (let i = -1; i <= 1; i++) {
            ctx.beginPath();
            ctx.moveTo(i * 6 - 4, -12);
            ctx.lineTo(i * 6 + 4, 12);
            ctx.stroke();
          }
          ctx.fillStyle = '#7fb069';
          ctx.beginPath();
          ctx.ellipse(-8, 12, 8, 5, -0.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(item.x, item.y + bob);
          ctx.rotate(Math.sin(item.phase * 0.7) * 0.3);
          ctx.fillStyle = '#fff3c4';
          ctx.beginPath();
          ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#d9a441';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.lineTo(0, 18);
          ctx.stroke();
          ctx.restore();
        }
      }
    },
  };
  world.reset(seed);
  return world;
}
