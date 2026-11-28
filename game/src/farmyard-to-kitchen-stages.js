// Turkey Trot — the farmyard-to-kitchen stages: parallax scenery, stage
// palettes and pickups. One job: paint the farmyard, the barn, the kitchen
// and the forest gate scrolling past, and scatter the corn and feathers
// worth chasing. Each stage also raises its own landmark in the middle of
// the frame, so the sky band is never empty and the stage change reads.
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
      let corn = 0;
      for (const item of world.pickups) {
        item.x -= speed * dt;
        item.phase += dt * 4;
        if (!item.taken && boxesOverlap(turkeyBox, { x: item.x - 18, y: item.y - 18, w: 36, h: 36 })) {
          item.taken = true;
          if (item.kind === 'corn') {
            gained += CORN_SCORE;
            corn += 1;
          } else {
            gained += FEATHER_SCORE;
            feather = true;
          }
        }
      }
      world.pickups = world.pickups.filter((item) => !item.taken && item.x > -60);
      return { gained, feather, corn };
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

      // Stage landmark in the middle band: a fence line at the farmyard, a
      // barn at the barn, a kitchen house at the kitchen, tall pines at the
      // forest gate. Slow parallax, so it drifts past like the hills.
      world.drawStageScenery(ctx, stage, time);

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
      // Grass tufts along the ground line, full parallax: cheap texture
      // that keeps the bottom edge from reading as a flat brown band.
      const tuftOff = world.scroll % 140;
      ctx.strokeStyle = 'rgba(60, 90, 40, 0.7)';
      ctx.lineWidth = 3;
      for (let x = -tuftOff, i = 0; x < VIEW.width; x += 140, i++) {
        const h = 10 + (i % 3) * 5;
        for (const dx of [-6, 0, 6]) {
          ctx.beginPath();
          ctx.moveTo(x + dx, GROUND_Y);
          ctx.lineTo(x + dx * 1.6, GROUND_Y - h);
          ctx.stroke();
        }
      }
    },

    drawStageScenery(ctx, stage, time) {
      const off = (world.scroll * 0.35) % 900;
      for (let i = -1; i < 2; i++) {
        const x = i * 900 - off + 120;
        if (stage.name === 'THE FARMYARD') {
          // Fence posts and a haystack silhouette, standing on the ground.
          ctx.fillStyle = 'rgba(122, 84, 40, 0.8)';
          for (let p = 0; p < 5; p++) ctx.fillRect(x + p * 46, 512, 10, 110);
          ctx.fillRect(x - 10, 540, 220, 8);
          ctx.fillRect(x - 10, 580, 220, 8);
          ctx.fillStyle = 'rgba(180, 118, 46, 0.85)';
          ctx.beginPath();
          ctx.arc(x + 300, GROUND_Y, 52, Math.PI, 0);
          ctx.fill();
        } else if (stage.name === 'THE BARN') {
          // Red barn with a gambrel roof and a silo beside it.
          ctx.fillStyle = 'rgba(164, 62, 42, 0.9)';
          ctx.fillRect(x, 400, 190, 222);
          ctx.beginPath();
          ctx.moveTo(x - 12, 400);
          ctx.lineTo(x + 95, 330);
          ctx.lineTo(x + 202, 400);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(210, 210, 210, 0.85)';
          ctx.fillRect(x + 210, 380, 56, 242);
          ctx.beginPath();
          ctx.arc(x + 238, 380, 28, Math.PI, 0);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 243, 214, 0.9)';
          ctx.fillRect(x + 78, 460, 34, 40);
        } else if (stage.name === 'THE KITCHEN') {
          // Kitchen house: warm wall, lit windows, chimney with smoke.
          ctx.fillStyle = 'rgba(146, 90, 52, 0.92)';
          ctx.fillRect(x, 430, 220, 192);
          ctx.beginPath();
          ctx.moveTo(x - 12, 430);
          ctx.lineTo(x + 110, 360);
          ctx.lineTo(x + 232, 430);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 210, 62, 0.95)';
          ctx.fillRect(x + 40, 480, 44, 54);
          ctx.fillRect(x + 140, 480, 44, 54);
          ctx.fillStyle = 'rgba(90, 60, 40, 0.95)';
          ctx.fillRect(x + 180, 372, 30, 110);
          // Smoke puffs rising from the chimney, drifting with time.
          ctx.fillStyle = 'rgba(255, 250, 240, 0.55)';
          for (let s = 0; s < 3; s++) {
            const rise = (time * 24 + s * 46) % 138;
            ctx.beginPath();
            ctx.arc(x + 195 + s * 8, 372 - rise, 12 + s * 3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (stage.name === 'THE FOREST GATE') {
          // Tall pines marking the way out.
          for (let p = 0; p < 3; p++) {
            const px = x + p * 90;
            const top = 360 + p * 22;
            ctx.fillStyle = 'rgba(46, 90, 52, 0.9)';
            ctx.beginPath();
            ctx.moveTo(px, top);
            ctx.lineTo(px - 52, GROUND_Y);
            ctx.lineTo(px + 52, GROUND_Y);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = 'rgba(30, 64, 36, 0.9)';
            ctx.fillRect(px - 6, GROUND_Y - 40, 12, 40);
          }
        }
        // Sky landmark for this stage, same slow parallax as the ground one.
        world.drawSkyLandmark(ctx, stage, x, time);
      }
    },

    // Sky landmarks, one per stage, riding the same slow parallax as the
    // ground landmarks: a windmill over the farmyard, a water tower over
    // the barn, pots and pans hanging in the kitchen sky, and the wooden
    // forest-gate arch at the end of the run. They fill the sky band the
    // clouds alone left empty, and each one names its stage at a glance.
    drawSkyLandmark(ctx, stage, x, time) {
      if (stage.name === 'THE FARMYARD') {
        // Windmill: tapered tower with four blades turning in the wind.
        const hubX = x + 330;
        const hubY = 296;
        ctx.fillStyle = 'rgba(122, 84, 40, 0.85)';
        ctx.beginPath();
        ctx.moveTo(hubX - 34, GROUND_Y);
        ctx.lineTo(hubX - 16, hubY + 30);
        ctx.lineTo(hubX + 16, hubY + 30);
        ctx.lineTo(hubX + 34, GROUND_Y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(90, 60, 40, 0.9)';
        ctx.fillRect(hubX - 20, hubY + 30, 40, 10);
        const spin = time * 0.9;
        ctx.strokeStyle = 'rgba(240, 230, 210, 0.9)';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        for (let b = 0; b < 4; b++) {
          const a = spin + (b * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(hubX, hubY);
          ctx.lineTo(hubX + Math.cos(a) * 62, hubY + Math.sin(a) * 62);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(90, 60, 40, 0.95)';
        ctx.beginPath();
        ctx.arc(hubX, hubY, 9, 0, Math.PI * 2);
        ctx.fill();
      } else if (stage.name === 'THE BARN') {
        // Water tower: four legs and a tank high in the sky band.
        const tx = x + 330;
        ctx.strokeStyle = 'rgba(90, 60, 40, 0.85)';
        ctx.lineWidth = 8;
        for (const leg of [-34, 34]) {
          ctx.beginPath();
          ctx.moveTo(tx + leg, GROUND_Y);
          ctx.lineTo(tx + leg * 0.5, 372);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(120, 120, 130, 0.9)';
        ctx.beginPath();
        ctx.ellipse(tx, 336, 52, 40, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(90, 90, 100, 0.9)';
        ctx.beginPath();
        ctx.moveTo(tx - 52, 336);
        ctx.lineTo(tx, 292);
        ctx.lineTo(tx + 52, 336);
        ctx.closePath();
        ctx.fill();
      } else if (stage.name === 'THE KITCHEN') {
        // Pots and pans hung from a beam across the top of the frame,
        // swaying gently: the kitchen reaches into the sky itself.
        const beamY = 118;
        ctx.strokeStyle = 'rgba(90, 60, 40, 0.9)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x, beamY);
        ctx.lineTo(x + 280, beamY);
        ctx.stroke();
        const hang = [
          { dx: 40, len: 52, kind: 'pot' },
          { dx: 140, len: 74, kind: 'pan' },
          { dx: 230, len: 58, kind: 'ladle' },
        ];
        for (const [hi, h] of hang.entries()) {
          const sway = Math.sin(time * 1.2 + hi * 1.7) * 5;
          const hx = x + h.dx + sway;
          const hy = beamY + h.len;
          ctx.strokeStyle = 'rgba(90, 60, 40, 0.9)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x + h.dx, beamY);
          ctx.lineTo(hx, hy);
          ctx.stroke();
          if (h.kind === 'pot') {
            ctx.fillStyle = 'rgba(70, 70, 80, 0.92)';
            ctx.beginPath();
            ctx.ellipse(hx, hy + 14, 24, 16, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(hx - 24, hy, 48, 16);
          } else if (h.kind === 'pan') {
            ctx.fillStyle = 'rgba(50, 50, 58, 0.92)';
            ctx.beginPath();
            ctx.arc(hx, hy + 12, 20, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = 'rgba(200, 200, 210, 0.92)';
            ctx.beginPath();
            ctx.arc(hx, hy + 12, 10, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (stage.name === 'THE FOREST GATE') {
        // The gate itself, as an arch with a sign and two lanterns: the
        // finish line the whole run is about, visible from far away.
        const gx = x + 120;
        ctx.fillStyle = 'rgba(90, 60, 40, 0.92)';
        ctx.fillRect(gx, 392, 18, GROUND_Y - 392);
        ctx.fillRect(gx + 220, 392, 18, GROUND_Y - 392);
        ctx.fillRect(gx - 8, 378, 254, 18);
        ctx.fillStyle = 'rgba(122, 84, 40, 0.95)';
        ctx.fillRect(gx + 52, 408, 152, 40);
        ctx.fillStyle = '#fff3d6';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FOREST GATE', gx + 128, 429);
        for (const lx of [gx + 30, gx + 226]) {
          ctx.fillStyle = 'rgba(255, 210, 62, 0.95)';
          ctx.beginPath();
          ctx.arc(lx, 420 + Math.sin(time * 2 + lx) * 3, 8, 0, Math.PI * 2);
          ctx.fill();
        }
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
