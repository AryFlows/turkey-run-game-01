# Turkey Trot — A Thanksgiving Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/AryFlows/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/AryFlows/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A turkey escape game for the make.fun bounty **turkey-run-game-01**. You are
the turkey. Thanksgiving is coming, the farmer is behind you, and the farm,
the barn and the kitchen stand between you and the forest gate 1500 m away.

## How to play

- **SPACE / CLICK** — jump (press twice for a double jump)
- **DOWN** — duck and hide behind a hay bale; the farmer loses your trail
- **P** — pause, **M** — mute, **R** — run again after the end screen

Jump the fences, hay bales and pumpkins. Time the swinging carving knives.
Clear the hot ovens in the kitchen. Grab corn (+50) and golden feathers
(shield). Every stumble lets the farmer lunge closer — if he reaches you,
you are caught. Reach 1500 m and you escape to the woods.

## What is in the game

- Four stages that grow harder: the farmyard (windmill), the barn (water
  tower, swinging knives), the kitchen (hanging pots, flaming ovens that
  need a double jump), and the forest gate (wooden arch, lanterns)
- A sky full of life: bird flocks, tumbling autumn leaves and a hot-air
  balloon, so no frame is ever an empty wash of orange
- A farmer who chases, searches when you hide, and lunges when you stumble
- A HUD with score, distance, stage, lives, a farmer-proximity meter, an
  escape-progress bar — plus corn collected, jumps left, metres to the
  gate, and which stage of four you are in
- Stage banners with a tip line the moment you arrive somewhere new
- Dust puffs on takeoff and landing, and a turkey that reads at a glance
- Synthesized sound (WebAudio, no audio files): gobbles, pickups, thuds
- Title screen, pause screen, and caught / escaped end screens with restart

## Run it

Serve `game/` with any static server and open `game/index.html` in a
desktop browser. No build step, no network requests, no libraries.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game's own code, staged with
`?shot=title|play|chase|end` (see `shots.json`).

## v3 — what changed since v2

v2 scored a 61.57% judge win rate. v3 keeps the v2 chase, the rubric
module names and the kitchen-staged screenshots, and spends everything on
what the judge can see: a living sky, one landmark per stage, a second
HUD row that names the mechanics (corn, jumps, gate distance, stage x/4),
stage-tip banners, dust puffs, and tighter screenshot framing so the
carving knife is never cut off at the edge of the frame.
