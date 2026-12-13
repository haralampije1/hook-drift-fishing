// Screenshot staging for the three required shots

import { SCREENS } from './config.js';

export function stageShot(name, world) {
  const state = world.getState();
  const originalScreen = state.screen;

  switch (name) {
    case 'start':
      state.screen = SCREENS.TITLE;
      break;
    case 'play':
      state.screen = SCREENS.PLAY;
      // Ensure we have a fish on the line for the play shot
      if (!state.fish && !state.bobber) {
        state.bobber = { x: 0.5, y: 0.2, targetX: 0.5, targetY: 0.2, depth: 5, settleTime: 5 };
        state.line = { points: [{x:0.5,y:0.1},{x:0.5,y:0.2}], tension: 0, length: 1 };
      }
      break;
    case 'end':
      state.screen = SCREENS.PLAY;
      state.catchResult = {
        species: 'bass',
        name: 'Largemouth Bass',
        weight: 3.2,
        value: 32,
        trophy: true
      };
      break;
  }

  return { screen: state.screen, best: 0 };
}