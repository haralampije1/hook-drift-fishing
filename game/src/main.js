// Hook & Drift - Main game loop
// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there.
// The game moves between screens: title, play, paused, shop, log, spot select.
// ?shot=start|play|end stages that scene for screenshots.

import { STEP, MAX_FRAME, SCREENS, ACTION } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const world = createWorld(random);
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.getState(), scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREENS.TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREENS.PLAY;
    announce('Hook & Drift. Click water to cast.');
  }

  function handleActions() {
    const actions = input.takeActions();
    const state = world.getState();

    if (actions & ACTION.CONFIRM && (screen === SCREENS.TITLE || screen === SCREENS.OVER)) {
      startGame();
    } else if (actions & ACTION.PAUSE && screen === SCREENS.PLAY) {
      screen = SCREENS.PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION.PAUSE | ACTION.CONFIRM) && screen === SCREENS.PAUSED) {
      screen = SCREENS.PLAY;
      announce('Playing.');
    } else if (actions & ACTION.BACK && (screen === SCREENS.SHOP || screen === SCREENS.LOG || screen === SCREENS.SPOT_SELECT)) {
      screen = SCREENS.PLAY;
    } else if ((actions & ACTION.CONFIRM) && screen === SCREENS.PLAY) {
      // Open shop with S key
      if (input.isDown('KeyS')) screen = SCREENS.SHOP;
      // Open log with L key
      else if (input.isDown('KeyL')) screen = SCREENS.LOG;
      // Open travel with T key
      else if (input.isDown('KeyT')) screen = SCREENS.SPOT_SELECT;
    }

    // Pass actions to world for in-game handling
    if (screen === SCREENS.PLAY) {
      world.step(STEP, actions, false);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += dt;

    handleActions();

    while (accumulator >= STEP) {
      const events = world.step(STEP, 0, screen === SCREENS.TITLE);
      if (events) {
        // Handle game events if needed
      }
      accumulator -= STEP;
    }

    const state = world.getState();
    screen = state.screen;
    renderer.draw(state, screen, 0);
  }

  announce('Hook & Drift. Click or press SPACE to start.  S: Shop  L: Log  T: Travel');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();