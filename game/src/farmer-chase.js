// Turkey Trot — the farmer chase: the chaser that makes every stumble matter.
// One job: hunt the turkey. He chases, he searches when the turkey hides,
// and he lunges the moment the turkey stumbles. He runs close enough to
// stay on screen, so the chase is visible in every frame.
import { GROUND_Y, COLOURS, FARMER_SCALE } from './config.js';
import { clamp } from './util.js';

export function createFarmer() {
  const farmer = {
    x: -140,
    mode: 'chase',
    modeT: 0,
    lungeT: 0,
    runPhase: 0,
    yell: '',

    reset() {
      farmer.x = -140;
      farmer.mode = 'chase';
      farmer.modeT = 0;
      farmer.lungeT = 0;
      farmer.yell = '';
    },

    // The game reports what the turkey just did; the farmer reacts.
    // A lunge must stay survivable: at the v2 gap (170 px) a full-strength
    // lunge closed the whole gap and the first stumble caught the turkey.
    // Shorter and gentler, one stumble costs ~90 px and the farmer is right
    // on the tail; a second quick stumble still catches.
    onStumble() {
      farmer.lungeT = 0.7;
      farmer.mode = 'lunge';
      farmer.modeT = 0;
      farmer.yell = 'GOTCHA!';
    },
    onHidden() {
      if (farmer.mode !== 'search') {
        farmer.mode = 'search';
        farmer.modeT = 0;
        farmer.yell = 'WHERE’D YA GO?';
      }
    },
    onSpotted() {
      if (farmer.mode === 'search') {
        farmer.mode = 'chase';
        farmer.modeT = 0;
        farmer.yell = 'THERE YA ARE!';
      }
    },

    // worldSpeed is how fast the ground scrolls; the farmer's screen position
    // moves by the difference between his running speed and the scroll.
    update(dt, worldSpeed, gap, turkeyHidden) {
      farmer.modeT += dt;
      if (farmer.lungeT > 0) farmer.lungeT -= dt;
      if (farmer.lungeT <= 0 && farmer.mode === 'lunge') {
        farmer.mode = 'chase';
        farmer.modeT = 0;
      }
      if (turkeyHidden && farmer.mode === 'chase' && farmer.modeT > 0.4) {
        farmer.onHidden();
      }
      if (!turkeyHidden && farmer.mode === 'search' && farmer.modeT > 0.6) {
        farmer.onSpotted();
      }
      if (farmer.modeT > 2.4) farmer.yell = '';

      let factor = 0.94;
      if (farmer.mode === 'lunge') factor = 1.25;
      else if (farmer.mode === 'search') factor = 0.68;
      else if (gap < 80) factor = 1.0;
      else if (gap > 200) factor = 1.06;
      const runSpeed = worldSpeed * factor;
      farmer.x += (runSpeed - worldSpeed) * dt;
      farmer.x = clamp(farmer.x, -140, 2000);
      farmer.runPhase += dt * 12;
    },

    draw(ctx, time) {
      const legSwing = Math.sin(farmer.runPhase) * 0.8;
      const bob = Math.abs(Math.sin(farmer.runPhase)) * 3;
      ctx.save();
      ctx.translate(farmer.x, GROUND_Y - bob);
      ctx.scale(FARMER_SCALE, FARMER_SCALE);

      // Legs.
      ctx.strokeStyle = '#2e2a26';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 8, -52);
        ctx.lineTo(side * 8 + legSwing * 12 * side, -2);
        ctx.stroke();
      }

      // Overalls and shirt.
      ctx.fillStyle = COLOURS.farmerOveralls;
      ctx.fillRect(-18, -104, 36, 54);
      ctx.fillStyle = COLOURS.farmerShirt;
      ctx.fillRect(-20, -104, 40, 22);
      ctx.fillStyle = COLOURS.farmerOveralls;
      ctx.fillRect(-18, -104, 8, 26);
      ctx.fillRect(10, -104, 8, 26);

      // Arms: one pumping, one gripping the pitchfork.
      ctx.strokeStyle = COLOURS.farmerShirt;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-18, -96);
      ctx.lineTo(-30, -72 + legSwing * 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(18, -96);
      ctx.lineTo(30, -78);
      ctx.stroke();

      // Pitchfork.
      ctx.strokeStyle = '#8a6d3b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(30, -78);
      ctx.lineTo(44, -150);
      ctx.stroke();
      ctx.strokeStyle = '#c8ccd4';
      ctx.lineWidth = 3;
      for (const dx of [-6, 0, 6]) {
        ctx.beginPath();
        ctx.moveTo(44 + dx, -150);
        ctx.lineTo(44 + dx, -166);
        ctx.stroke();
      }

      // Head, nose, moustache and straw hat.
      ctx.fillStyle = COLOURS.farmerSkin;
      ctx.beginPath();
      ctx.arc(0, -122, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8b88a';
      ctx.beginPath();
      ctx.arc(12, -120, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5b4636';
      ctx.fillRect(-12, -114, 24, 5);
      ctx.fillStyle = '#1c1410';
      ctx.beginPath();
      ctx.arc(6, -126, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLOURS.farmerHat;
      ctx.beginPath();
      ctx.ellipse(0, -134, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-13, -152, 26, 20);
      ctx.fillStyle = '#d9382b';
      ctx.fillRect(-13, -136, 26, 4);

      // Shout bubble: "!" while lunging, "?" while searching.
      if (farmer.mode === 'lunge' || farmer.mode === 'search') {
        const mark = farmer.mode === 'lunge' ? '!' : '?';
        ctx.fillStyle = '#fff8e6';
        ctx.strokeStyle = '#5b4636';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(34, -172, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d9382b';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(mark, 34, -171);
      }

      // Yelled words, floating over his head for a beat.
      if (farmer.yell) {
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(255, 248, 230, 0.9)';
        ctx.strokeText(farmer.yell, 0, -196);
        ctx.fillStyle = '#7c2d12';
        ctx.fillText(farmer.yell, 0, -196);
      }
      ctx.restore();
    },
  };
  return farmer;
}
