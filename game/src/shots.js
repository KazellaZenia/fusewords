// The screenshot scenes behind ?shot=start|play|fuse|end. Each one plays the
// real rules forward from a fresh game for a fixed number of fusions, steered
// by a simple autopilot (fuse a chain-continuing pair when one sits on the
// board, else the first legal pair), so every frame is what a real game looks
// like and the same seed always gives the same frame.

import { findPairs } from './words.js';
import { fuseTiles, startGame, tick } from './state.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** The next fusion the autopilot picks: a chain link first, else the first pair. */
function autopilotPair(state) {
  const pairs = findPairs(state.tiles);
  if (pairs.length === 0) return null;
  if (state.lastSecond !== null) {
    const chain = pairs.find(([a]) => state.tiles[a] === state.lastSecond);
    if (chain !== undefined) return chain;
  }
  return pairs[0];
}

/** Play up to `count` fusions through the real fuse rule. */
function playFusions(state, count) {
  for (let step = 0; step < count; step += 1) {
    const pair = autopilotPair(state);
    if (pair === null) return;
    fuseTiles(state, pair[0], pair[1]);
  }
}

/**
 * Set `state` to the named scene and return the screen to draw over it and
 * the best score to show. Any other name stages the title screen.
 */
export function stageShot(name, state) {
  if (name !== 'play' && name !== 'fuse' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  startGame(state);
  if (name === 'play') {
    playFusions(state, 2);
    state.timeLeft = 74;
    return { screen: SCREEN_PLAY, best: state.score };
  }
  if (name === 'fuse') {
    for (let step = 0; step < 14 && state.chain < 3; step += 1) {
      const pair = autopilotPair(state);
      if (pair === null) break;
      fuseTiles(state, pair[0], pair[1]);
    }
    state.timeLeft = 48;
    return { screen: SCREEN_PLAY, best: state.score };
  }
  playFusions(state, 9);
  state.timeLeft = 0.5;
  tick(state, 0.6);
  return { screen: SCREEN_OVER, best: state.score };
}
