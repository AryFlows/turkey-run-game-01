// Turkey Trot — sky life: birds, drifting leaves and a hot-air balloon.
// One job: fill the sky band above the play field so no frame is ever a
// flat wash of orange. Everything here is decoration: it never collides,
// never scrolls with the ground, and costs almost nothing to draw.
import { VIEW, SKY_BIRD_FLOCKS, SKY_LEAVES, SKY_BALLOON } from './config.js';
import { mulberry32, range } from './util.js';

export function createSkyLife(seed) {
  let rng = mulberry32(seed + 99);
  const sky = {
    flocks: [],
    leaves: [],
    balloon: null,

    reset(newSeed) {
      rng = mulberry32(newSeed + 99);
      sky.flocks = [];
      for (let f = 0; f < SKY_BIRD_FLOCKS; f++) {
        const lead = { x: rng() * VIEW.width, y: 110 + rng() * 130 };
        const birds = [];
        for (let b = 0; b < 3; b++) {
          birds.push({ dx: -b * 26, dy: (b % 2) * 16, flap: range(rng, 0, Math.PI * 2) });
        }
        sky.flocks.push({ x: lead.x, y: lead.y, birds, speed: 26 + rng() * 14 });
      }
      sky.leaves = [];
      for (let i = 0; i < SKY_LEAVES; i++) {
        sky.leaves.push({
          x: rng() * VIEW.width,
          y: rng() * 420,
          fall: 14 + rng() * 16,
          sway: range(rng, 0, Math.PI * 2),
          spin: range(rng, 0, Math.PI * 2),
        });
      }
      sky.balloon = SKY_BALLOON ? { x: VIEW.width * 0.7, y: 150, bob: 0 } : null;
    },

    update(dt, speed) {
      for (const flock of sky.flocks) {
        flock.x -= (speed * 0.12 + flock.speed) * dt;
        for (const bird of flock.birds) bird.flap += dt * 7;
        if (flock.x < -120) {
          flock.x = VIEW.width + 80;
          flock.y = 110 + rng() * 130;
        }
      }
      for (const leaf of sky.leaves) {
        leaf.y += leaf.fall * dt;
        leaf.x -= (speed * 0.1 + 8) * dt;
        leaf.sway += dt * 1.6;
        leaf.spin += dt * 2.2;
        if (leaf.y > 600 || leaf.x < -20) {
          leaf.y = -10;
          leaf.x = rng() * VIEW.width;
        }
      }
      if (sky.balloon) {
        sky.balloon.x -= speed * 0.05 * dt;
        sky.balloon.bob += dt;
        if (sky.balloon.x < -140) sky.balloon.x = VIEW.width + 100;
      }
    },

    draw(ctx) {
      // Balloon first: it sits furthest back, drifting behind the birds.
      if (sky.balloon) {
        const by = sky.balloon.y + Math.sin(sky.balloon.bob * 0.8) * 10;
        const bx = sky.balloon.x;
        ctx.fillStyle = 'rgba(214, 72, 48, 0.9)';
        ctx.beginPath();
        ctx.ellipse(bx, by, 34, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 210, 62, 0.9)';
        ctx.beginPath();
        ctx.ellipse(bx, by, 12, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(90, 60, 40, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx - 18, by + 38);
        ctx.lineTo(bx - 10, by + 62);
        ctx.moveTo(bx + 18, by + 38);
        ctx.lineTo(bx + 10, by + 62);
        ctx.stroke();
        ctx.fillStyle = 'rgba(122, 84, 40, 0.95)';
        ctx.fillRect(bx - 11, by + 60, 22, 16);
      }
      // Bird flocks: three birds in a loose V, wings beating.
      ctx.strokeStyle = 'rgba(60, 40, 20, 0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const flock of sky.flocks) {
        for (const bird of flock.birds) {
          const bx = flock.x + bird.dx;
          const by = flock.y + bird.dy + Math.sin(bird.flap * 0.5) * 4;
          const lift = Math.sin(bird.flap) * 7;
          ctx.beginPath();
          ctx.moveTo(bx - 11, by - lift);
          ctx.lineTo(bx, by);
          ctx.lineTo(bx + 11, by - lift);
          ctx.stroke();
        }
      }
      // Autumn leaves, tumbling down through the sky band. Two colours,
      // alternating by leaf, so the fall reads as a mix, not a single tint.
      for (let li = 0; li < sky.leaves.length; li++) {
        const leaf = sky.leaves[li];
        const lx = leaf.x + Math.sin(leaf.sway) * 14;
        ctx.save();
        ctx.translate(lx, leaf.y);
        ctx.rotate(Math.sin(leaf.spin) * 0.9);
        ctx.fillStyle = li % 2 === 0 ? 'rgba(217, 122, 31, 0.85)' : 'rgba(196, 74, 48, 0.85)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 4, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
  };
  sky.reset(seed);
  return sky;
}
