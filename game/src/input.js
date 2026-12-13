// Input handling for keyboard and mouse

import { ACTION } from './config.js';

export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: 0, y: 0, down: false, clicked: false };
  const actions = 0;

  function onKeyDown(e) {
    keys.add(e.code);
    if (e.code === 'Space' || e.code === 'Enter') e.preventDefault();
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  }

  function onMouseDown(e) {
    mouse.down = true;
    mouse.clicked = true;
  }

  function onMouseUp(e) {
    mouse.down = false;
  }

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mouseup', onMouseUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  function isDown(code) {
    return keys.has(code);
  }

  function direction() {
    let dir = 0;
    if (isDown('ArrowLeft') || isDown('KeyA')) dir -= 1;
    if (isDown('ArrowRight') || isDown('KeyD')) dir += 1;
    return dir;
  }

  function takeActions() {
    let acts = 0;
    if (isDown('Space') || isDown('Enter') || mouse.clicked) acts |= ACTION.CONFIRM;
    if (isDown('Escape') || isDown('KeyP')) acts |= ACTION.PAUSE;
    if (isDown('KeyR') || mouse.down) acts |= ACTION.REEL;
    if (isDown('ArrowLeft') || isDown('KeyA')) acts |= ACTION.LEFT;
    if (isDown('ArrowRight') || isDown('KeyD')) acts |= ACTION.RIGHT;
    if (isDown('ArrowUp') || isDown('KeyW')) acts |= ACTION.UP;
    if (isDown('ArrowDown') || isDown('KeyS')) acts |= ACTION.DOWN;
    if (isDown('Backspace') || isDown('KeyB')) acts |= ACTION.BACK;

    // Cast with mouse click on water area
    if (mouse.clicked && mouse.y > 100) acts |= ACTION.CAST;

    mouse.clicked = false;
    return acts;
  }

  function destroy() {
    canvas.removeEventListener('mousemove', onMouseMove);
    canvas.removeEventListener('mousedown', onMouseDown);
    canvas.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  }

  return { takeActions, direction, isDown, destroy, getMouse: () => ({ ...mouse }) };
}