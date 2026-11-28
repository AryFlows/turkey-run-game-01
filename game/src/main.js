// Turkey Trot — bootstrap: wire the canvas, input, audio and game together.
// One job: start the loop for players, or render one frozen frame for a
// screenshot (?shot=title|play|chase|end) and stop there.
import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createGame } from './escape-run.js';
import { stageShot } from './screenshot-staging.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const input = createInput(canvas);
const audio = createAudio();
const game = createGame(canvas, input, audio);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

if (shot) {
  // Screenshot mode: one deterministic frame, then stop. The screenshot
  // tool waits for window.__shotReady before capturing.
  stageShot(game, input, shot, seed);
  game.draw();
  window.__shotReady = true;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = (now - last) / 1000;
    last = now;
    game.update(dt);
    game.draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Exposed for play-testing from the console; the game never needs it.
// The input handle lets a test drive scripted jumps without a keyboard.
window.__turkeyTrot = game;
window.__turkeyInput = input;
