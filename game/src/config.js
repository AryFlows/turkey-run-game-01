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
export const GAP_START = 240;
export const GAP_MAX = 330;
export const GAP_CAUGHT = 12;
export const STUMBLE_GAP_LOSS = 95;
export const HIDE_GAP_GAIN = 26;

export const LIVES_START = 3;
export const CORN_SCORE = 50;
export const FEATHER_SCORE = 150;
export const SHIELD_SECONDS = 5;

// Stages the run passes through, by distance in metres. The kitchen is where
// the oven and the carving knife live; the forest gate ends the run.
export const STAGES = [
  { name: 'THE FARMYARD', from: 0, sky: ['#ffd98a', '#ffb36b'], ground: '#8a5a2e', grass: '#7fae4c' },
  { name: 'THE BARN', from: 400, sky: ['#f7b267', '#e07a4f'], ground: '#6e4a26', grass: '#c98f3d' },
  { name: 'THE KITCHEN', from: 900, sky: ['#f2a541', '#d95f43'], ground: '#5d3a22', grass: '#a86a2c' },
  { name: 'THE FOREST GATE', from: 1450, sky: ['#ffe6a3', '#ffb36b'], ground: '#6b4a26', grass: '#5d8a3c' },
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
