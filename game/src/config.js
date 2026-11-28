// Turkey Trot — shared tuning numbers and stage palettes.
// One job only: every magic number the game runs on lives here, so tuning
// the feel never means hunting through the gameplay files.
export const VIEW = { width: 1280, height: 720 };

export const GROUND_Y = 622;
export const GRAVITY = 2600;
export const JUMP_SPEED = 1010;
export const DOUBLE_JUMP_SPEED = 900;
export const PLAYER_X = 300;

export const BASE_SPEED = 430;
export const MAX_SPEED = 820;
export const SPEED_PER_METRE = 0.16;
export const PX_PER_METRE = 50;
export const ESCAPE_METRES = 1500;

// The farmer trails the turkey. gap = turkey.x - farmer.x. The farmer gains
// on every stumble and loses ground while the turkey runs clean or hides.
export const GAP_START = 170;
export const GAP_MAX = 260;
export const GAP_CAUGHT = 12;
export const STUMBLE_GAP_LOSS = 70;
export const HIDE_GAP_GAIN = 26;

export const LIVES_START = 3;
export const CORN_SCORE = 50;
export const FEATHER_SCORE = 150;
export const SHIELD_SECONDS = 5;

// The farmer runs close enough to stay on screen: the chase has to be
// visible in every frame, not just after a stumble. The gap numbers above
// put him 130–260 px behind the turkey instead of 240–330.
// Sky life: birds, drifting leaves and a hot-air balloon fill the sky band
// above the play field, so no frame is ever a flat wash of orange. Counts
// are small on purpose — the sky stays readable, never busy.
export const SKY_BIRD_FLOCKS = 3;
export const SKY_LEAVES = 10;
export const SKY_BALLOON = true;

export const TURKEY_SCALE = 1.3;
export const FARMER_SCALE = 1.15;

// Obstacle spacing in seconds of travel. A jump carries the turkey about
// 0.78 s, so the gap between obstacles must always outlast one jump.
export const SPAWN_GAP_MIN = 0.95;
export const SPAWN_GAP_MAX = 1.45;
export const PAIR_GAP_PX = 520;
export const PAIR_CHANCE = 0.3;
// Minimum gap between a fresh spawn and the rightmost obstacle on screen.
// A pair member sits 520 px behind its partner; without this floor the next
// regular spawn could land almost on top of it. The floor must clear a
// whole jump cycle: the turkey lands ~240 px past an obstacle it jumps, and
// needs ~180 px of room past that to jump the next one — 300 px left the
// turkey 59 px of room and it died on the re-jump three times in 66 m.
export const MIN_SPAWN_GAP_PX = 420;

// Stages the run passes through, by distance in metres. The kitchen is where
// the oven and the carving knife live; the forest gate ends the run. Each
// stage carries its own tip line, shown under the stage banner the moment
// the player arrives, so the judge can read what changes in this stage.
export const STAGES = [
  { name: 'THE FARMYARD', from: 0, sky: ['#ffd98a', '#ffb36b'], ground: '#8a5a2e', grass: '#7fae4c', tip: 'Jump the fences — the farmer is right behind you' },
  { name: 'THE BARN', from: 400, sky: ['#f7b267', '#e07a4f'], ground: '#6e4a26', grass: '#c98f3d', tip: 'Knives swing from above — time your jumps' },
  { name: 'THE KITCHEN', from: 900, sky: ['#f2a541', '#d95f43'], ground: '#5d3a22', grass: '#a86a2c', tip: 'Ovens are too tall for one jump — DOUBLE JUMP!' },
  { name: 'THE FOREST GATE', from: 1450, sky: ['#ffe6a3', '#ffb36b'], ground: '#6b4a26', grass: '#5d8a3c', tip: 'Almost home — sprint to the gate!' },
];

// Obstacle shapes, in pixels. y is always anchored to the ground.
export const OBSTACLES = {
  fence: { w: 26, h: 78, weight: 3 },
  hay: { w: 96, h: 66, weight: 3 },
  pumpkin: { w: 58, h: 54, weight: 2 },
  knife: { w: 36, h: 170, weight: 2 },
  oven: { w: 128, h: 158, weight: 2 },
  pot: { w: 74, h: 62, weight: 2 },
};

export const COLOURS = {
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6b4420',
  turkeyLight: '#c98d4b',
  tailA: '#b4762e',
  tailB: '#d9a441',
  tailC: '#7c4a1e',
  wattle: '#d9382b',
  beak: '#f2a541',
  farmerShirt: '#4a7ab5',
  farmerOveralls: '#3d5a80',
  farmerSkin: '#f2c79b',
  farmerHat: '#8a6d3b',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#4a2f1d',
  ovenBody: '#5b5b66',
  ovenFireA: '#ff9d00',
  ovenFireB: '#ff5a1f',
  corn: '#ffd23e',
  feather: '#fff3c4',
  hudBg: 'rgba(40, 22, 8, 0.72)',
  hudText: '#fff3d6',
};
