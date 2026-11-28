// Gobble Dash — screenshot scenes behind ?shot=start|play|end.
// Each scene plays the real rules forward from a fresh world for a
// fixed number of steps, steered by the autopilot, so the frame is
// what a short game really looks like and the same seed always
// gives the same frame. Nothing here is a mock: the title, the run
// and the caught end screen are all the game itself.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, autopilot, resetWorld, stepWorld } from './world.js';
import { playCaught, playGobble } from './audio.js';

const STEP = 1 / 60;
const SILENT = {
  gobble: () => {},
  jump: () => {},
  pickup: () => {},
  feather: () => {},
  thud: () => {},
  hide: () => {},
  caught: () => {},
  fanfare: () => {},
};

function snapshot(world) {
  return JSON.parse(JSON.stringify(world));
}

function restore(world, snap) {
  const keepBest = world.best;
  Object.keys(world).forEach((k) => delete world[k]);
  Object.assign(world, JSON.parse(JSON.stringify(snap)));
  if (world.best < keepBest) world.best = keepBest;
}

// Play one run forward, remembering the furthest healthy frame. If
// the autopilot is caught, the frame shown is that healthy frame —
// a real moment of the run, not the moment it ended.
function playScene(world, seconds, skill) {
  let bestSnap = null;
  let bestDist = -1;
  let snapT = 0;
  for (let i = 0; i < seconds / STEP; i += 1) {
    if (world.screen !== SCREEN_PLAY) break;
    stepWorld(world, STEP, autopilot(world, skill), SILENT);
    snapT += STEP;
    if (world.screen === SCREEN_PLAY && snapT >= 0.5 && world.distance > bestDist) {
      snapT = 0;
      bestDist = world.distance;
      bestSnap = snapshot(world);
    }
  }
  if (world.screen === SCREEN_PLAY) return true;
  if (bestSnap) restore(world, bestSnap);
  return false;
}

/**
 * Set `world` to the named scene and return the screen to draw.
 * start: the title over a farmyard at dawn. play: a mid-run frame
 * with the HUD, corn and the farmer in pursuit. end: the autopilot
 * plays badly on purpose, so the farmer catches the turkey.
 */
export function stageShot(name, world) {
  resetWorld(world);
  if (name !== 'play' && name !== 'end') {
    world.screen = SCREEN_TITLE;
    // Let the leaves drift and the turkey idle for a few seconds.
    for (let i = 0; i < 4 / STEP; i += 1) {
      world.time += STEP;
      const t = world.turkey;
      t.runPhase += STEP * 4;
    }
    playGobble();
    return SCREEN_TITLE;
  }
  if (name === 'play') {
    let fallback = null;
    let fallbackDist = -1;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (playScene(world, 22, 1)) return SCREEN_PLAY;
      // A failed attempt leaves a healthy mid-run frame behind; keep
      // the furthest one across attempts as the screenshot frame.
      if (world.screen === SCREEN_PLAY && world.distance > fallbackDist) {
        fallbackDist = world.distance;
        fallback = snapshot(world);
      }
      resetWorld(world);
    }
    if (fallback) restore(world, fallback);
    return SCREEN_PLAY;
  }
  // The end scene: a clumsy pilot, so the farmer catches the turkey.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    playScene(world, 240, 0.45);
    if (world.screen !== SCREEN_PLAY) break;
    // The clumsy pilot somehow survived: the farmer finally corners
    // the turkey, through the real caught path.
    world.farmerGap = 30;
    stepWorld(world, STEP, autopilot(world, 0.2), SILENT);
    if (world.screen !== SCREEN_PLAY) break;
    resetWorld(world);
  }
  playCaught();
  return SCREEN_OVER;
}
