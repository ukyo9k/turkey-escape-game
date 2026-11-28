// Gobble Dash — the frame loop and the wiring between input, the
// world and the renderer. A ?shot=start|play|end query stages one
// frozen screenshot scene instead of starting an interactive run.
import { VIEW } from './config.js';
import { createInput } from './input.js';
import { resetWorld, createWorld, stepWorld, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { draw, buttonAt } from './render.js';
import { stageShot } from './shots.js';
import { playCaught, playClick, playFanfare, playFeather, playGobble, playHide, playJump, playPickup, playThud, toggleMute, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

const world = createWorld();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let shotScreen = null;
if (shot) shotScreen = stageShot(shot, world);

const input = createInput(canvas, {
  onMute() {
    const muted = toggleMute();
    status.textContent = muted ? 'Sound off' : 'Sound on';
  },
  onRestartKey() {
    if (world.screen === SCREEN_OVER) {
      resetWorld(world);
      playGobble();
    }
  },
  onPointerDown(x, y) {
    unlockAudio();
    const button = buttonAt(x, y, world.screen);
    if (button === 'start') {
      resetWorld(world);
      playClick();
      playGobble();
      status.textContent = 'The escape is on — run, turkey, run!';
    } else if (button === 'restart') {
      resetWorld(world);
      playClick();
      playGobble();
      status.textContent = 'The escape is on — run, turkey, run!';
    }
  },
});

fitCanvas();
window.addEventListener('resize', fitCanvas);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    if (world.screen === SCREEN_PLAY) {
      const jump = input.consumeJump() || input.consumePointerJump();
      stepWorld(world, dt, {
        left: input.left,
        right: input.right,
        duck: input.duck,
        jump,
      }, {
        gobble: playGobble,
        jump: playJump,
        pickup: playPickup,
        feather: playFeather,
        thud: playThud,
        hide: playHide,
        caught: playCaught,
        fanfare: playFanfare,
      });
      if (world.screen === SCREEN_OVER) {
        status.textContent = world.result === 'escaped'
          ? `Escaped! Score ${world.best}. Press R to run again.`
          : `Caught! Score ${world.best}. Press R to run again.`;
      }
    }
    input.endFrame();
  }
  draw(ctx, world, input.pointer);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
