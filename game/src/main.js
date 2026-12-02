// Boot and the one loop: input is read every frame, the clock advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, paused and game over.
//
// ?seed=N fixes the dealt board. ?shot=start|play|fuse|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, selectTile, startGame, tick, useHint } from './state.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const doc = document;
const status = doc.getElementById('status');
const state = createGame(createRandom(seed));
const renderer = createRenderer(doc);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function beginRound() {
    startGame(state);
    screen = SCREEN_PLAY;
    announce('Playing. Fuse two halves into a real word. 90 seconds.');
  }

  function endRound() {
    screen = SCREEN_OVER;
    if (state.score > best) {
      best = state.score;
      saveBest(best);
    }
    announce(
      `Time up. Score ${state.score}. ${state.words.length} words fused. Best chain x${Math.max(1, state.bestChain)}. Best score ${best}.`,
    );
  }

  function wireButtons() {
    doc.getElementById('start-btn').addEventListener('click', beginRound);
    doc.getElementById('again-btn').addEventListener('click', beginRound);
    doc.getElementById('resume-btn').addEventListener('click', () => {
      screen = SCREEN_PLAY;
      announce('Playing.');
    });
    doc.getElementById('pause-btn').addEventListener('click', () => {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      }
    });
    doc.getElementById('hint-btn').addEventListener('click', () => {
      if (screen === SCREEN_PLAY) useHint(state);
    });
    doc.getElementById('board').addEventListener('click', (event) => {
      const tile = event.target.closest('.tile');
      if (tile === null || screen !== SCREEN_PLAY) return;
      selectTile(state, Number.parseInt(tile.dataset.index, 10));
    });
    doc.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      const key = event.key.toUpperCase();
      if (key === 'ENTER' || key === ' ') {
        if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
          event.preventDefault();
          beginRound();
        } else if (screen === SCREEN_PAUSED) {
          screen = SCREEN_PLAY;
          announce('Playing.');
        }
        return;
      }
      if (screen !== SCREEN_PLAY) return;
      if (key === 'H') {
        useHint(state);
        return;
      }
      if (key === 'P') {
        screen = SCREEN_PAUSED;
        announce('Paused.');
        return;
      }
      const tileIndex = renderer.tileKeys.indexOf(key);
      if (tileIndex !== -1) selectTile(state, tileIndex);
    });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        tick(state, STEP);
        accumulator -= STEP;
        if (state.status === 'over') endRound();
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the clock run out unseen.
  doc.addEventListener('visibilitychange', () => {
    if (doc.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  wireButtons();
  announce('FUSEWORDS. Press Enter or click Start to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
