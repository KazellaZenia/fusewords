// Paints the state onto the page. No rules live here: every number and word
// comes from state.js, so the screen can never disagree with the game.

import { TIME_LIMIT_SECONDS } from './config.js';

const TILE_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'A', 'B'];

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(doc) {
  const $ = (id) => doc.getElementById(id);
  const screens = {
    title: $('screen-title'),
    play: $('screen-play'),
    paused: $('screen-paused'),
    over: $('screen-over'),
  };
  const board = $('board');
  let builtTiles = -1;

  function buildTiles(count) {
    board.innerHTML = '';
    for (let index = 0; index < count; index += 1) {
      const tile = doc.createElement('button');
      tile.className = 'tile';
      tile.dataset.index = String(index);
      tile.innerHTML = `<span class="word"></span><span class="key">key ${TILE_KEYS[index]}</span>`;
      board.appendChild(tile);
    }
    builtTiles = count;
  }

  function showScreen(name) {
    for (const [key, element] of Object.entries(screens)) {
      element.classList.toggle('hidden', key !== name);
    }
  }

  function drawBoard(state) {
    if (builtTiles !== state.tiles.length) buildTiles(state.tiles.length);
    const tiles = board.children;
    for (let index = 0; index < state.tiles.length; index += 1) {
      const tile = tiles[index];
      tile.querySelector('.word').textContent = state.tiles[index];
      tile.classList.toggle('selected', state.selected.includes(index));
      tile.classList.toggle(
        'hinted',
        state.hintTiles !== null && state.hintTiles.includes(index),
      );
    }
    board.classList.toggle('shake', state.shake > 0);
  }

  function drawMeters(state, best) {
    $('score').textContent = String(state.score);
    $('chain').textContent = state.chain > 0 ? `x${state.chain}` : 'x1';
    $('best').textContent = String(Math.max(best, state.score));
    $('time').textContent = String(Math.ceil(state.timeLeft));
    $('timefill').style.width = `${(state.timeLeft / TIME_LIMIT_SECONDS) * 100}%`;
  }

  function drawPlay(state, best) {
    drawMeters(state, best);
    $('chain-note').textContent = state.lastSecond === null
      ? 'Fuse any two halves into a real word.'
      : state.chain <= 1
        ? `Fuse a word starting with ${state.lastSecond} to grow a chain.`
        : `CHAIN x${state.chain} — next fuse must start with ${state.lastSecond} to keep the chain alive.`;
    const feedback = $('feedback');
    feedback.textContent = state.message.text;
    feedback.className = state.message.kind;
    $('found-list').textContent = state.words.length === 0
      ? '—'
      : state.words.map((entry) => entry.word).join(' · ');
    drawBoard(state);
  }

  function drawOver(state, best) {
    drawMeters(state, best);
    $('final-score').textContent = String(state.score);
    $('stat-words').textContent = String(state.words.length);
    $('stat-chain').textContent = `x${Math.max(1, state.bestChain)}`;
    $('stat-best').textContent = String(best);
    $('over-words').textContent = state.words.length === 0
      ? 'No words fused this round — try again!'
      : state.words.map((entry) => entry.word).join(' · ');
  }

  function drawTitle(best) {
    $('title-best').textContent = String(best);
  }

  return {
    draw(state, screen, best) {
      showScreen(screen);
      if (screen === SCREEN_TITLE) drawTitle(best);
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawPlay(state, best);
      if (screen === SCREEN_OVER) drawOver(state, best);
      if (screen === SCREEN_PAUSED) drawPlay(state, best);
    },
    tileKeys: TILE_KEYS,
  };
}
