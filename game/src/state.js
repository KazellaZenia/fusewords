// The game state, with no DOM in it: a board of word-part tiles, a score, a
// chain, a timer, and the fused words found so far. Every rule lives here, so
// the renderer only paints what this module decides and the screenshot scenes
// can play the real rules forward from a fixed seed.

import {
  HINT_POINT_COST,
  POINTS_PER_LETTER,
  TILE_COUNT,
  TIME_LIMIT_SECONDS,
  WRONG_PAIR_TIME_PENALTY,
} from './config.js';
import { PAIRS, PARTS, findPairs, firstHalves, fuseWord } from './words.js';
import { pickInt, pickOne } from './random.js';

const CHAIN_SECOND_CHANCE = 0.6;

/** A fresh state for a game that has not started yet. */
export function createGame(random) {
  return {
    random,
    status: 'title',
    tiles: [],
    selected: [],
    score: 0,
    chain: 0,
    bestChain: 0,
    timeLeft: TIME_LIMIT_SECONDS,
    words: [],
    lastSecond: null,
    lastFusion: null,
    message: { kind: 'info', text: 'Pick two tiles that fuse into a real word.' },
    hintTiles: null,
    fusions: 0,
    wrong: 0,
    hintsUsed: 0,
    shake: 0,
  };
}

/** Deal a board that always holds at least one legal fusion. */
export function dealBoard(state) {
  const tiles = [];
  for (let index = 0; index < TILE_COUNT; index += 1) {
    tiles.push(pickOne(state.random, PARTS));
  }
  state.tiles = tiles;
  ensurePlayable(state);
}

/** If no legal fusion sits on the board, plant one into two random slots. */
export function ensurePlayable(state) {
  if (findPairs(state.tiles).length > 0) return;
  const [first, second] = pickOne(state.random, PAIRS);
  const slotA = pickInt(state.random, TILE_COUNT);
  let slotB = pickInt(state.random, TILE_COUNT);
  while (slotB === slotA) slotB = pickInt(state.random, TILE_COUNT);
  state.tiles[slotA] = first;
  state.tiles[slotB] = second;
}

// PAIRS is needed by ensurePlayable; words.js exports it.

/** Begin a round: a fresh board, a full timer, an empty score. */
export function startGame(state) {
  state.status = 'play';
  state.tiles = [];
  state.selected = [];
  state.score = 0;
  state.chain = 0;
  state.bestChain = 0;
  state.timeLeft = TIME_LIMIT_SECONDS;
  state.words = [];
  state.lastSecond = null;
  state.lastFusion = null;
  state.message = { kind: 'info', text: 'Fuse two halves into a real word!' };
  state.hintTiles = null;
  state.fusions = 0;
  state.wrong = 0;
  state.hintsUsed = 0;
  state.shake = 0;
  dealBoard(state);
}

/** Every half that can legally follow `first` in a fusion. */
function chainSeconds(first) {
  const out = [];
  for (const [pairFirst, pairSecond] of PAIRS) {
    if (pairFirst === first) out.push(pairSecond);
  }
  return out;
}

/**
 * Deal the two replacement tiles after a fusion. One tile is always the half
 * the chain must start with next, so the chain is visible on the board; the
 * other is often a half that completes it, so chaining is a real option
 * every round instead of a rare accident.
 */
function dealReplacements(state, indexA, indexB) {
  state.tiles[indexA] = state.lastSecond;
  const seconds = chainSeconds(state.lastSecond);
  state.tiles[indexB] = seconds.length > 0 && state.random() < CHAIN_SECOND_CHANCE
    ? pickOne(state.random, seconds)
    : pickOne(state.random, PARTS);
}

/**
 * Try fusing the two picked tiles. A legal fusion scores, grows the chain when
 * it starts with the last word's second half, and deals two fresh tiles in.
 * An illegal pair shakes the board and costs two seconds.
 */
export function fuseTiles(state, indexA, indexB) {
  const first = state.tiles[indexA];
  const second = state.tiles[indexB];
  const word = fuseWord(first, second);
  if (word === null) {
    state.wrong += 1;
    state.shake = 10;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_PAIR_TIME_PENALTY);
    state.message = {
      kind: 'bad',
      text: `${first} + ${second} is not a word — ${WRONG_PAIR_TIME_PENALTY}s lost.`,
    };
    if (state.timeLeft === 0) state.status = 'over';
    return false;
  }
  const continues = state.lastSecond !== null && first === state.lastSecond;
  state.chain = continues ? state.chain + 1 : 1;
  if (state.chain > state.bestChain) state.bestChain = state.chain;
  const points = word.length * POINTS_PER_LETTER * state.chain;
  state.score += points;
  state.fusions += 1;
  state.words.push({ word, points, chain: state.chain });
  state.lastFusion = { word, points, chain: state.chain };
  state.lastSecond = second;
  state.message = {
    kind: 'good',
    text: continues
      ? `${word}! +${points} — chain x${state.chain}`
      : `${word}! +${points}`,
  };
  dealReplacements(state, indexA, indexB);
  ensurePlayable(state);
  return true;
}

/** Pick one tile; a second pick fuses the pair. Picking the same tile clears it. */
export function selectTile(state, index) {
  if (state.status !== 'play') return;
  state.hintTiles = null;
  if (state.selected.length === 1 && state.selected[0] === index) {
    state.selected = [];
    return;
  }
  if (state.selected.length === 0) {
    state.selected = [index];
    return;
  }
  const first = state.selected[0];
  state.selected = [];
  fuseTiles(state, first, index);
}

/**
 * Light up one legal pair for a moment, at a points cost. Chain-continuing
 * pairs are offered first, so a hint teaches the chain as well as the word.
 */
export function useHint(state) {
  if (state.status !== 'play') return;
  const pairs = findPairs(state.tiles);
  if (pairs.length === 0) return;
  const chainPairs = pairs.filter(([a]) => state.lastSecond !== null && state.tiles[a] === state.lastSecond);
  const [a, b] = pickOne(state.random, chainPairs.length > 0 ? chainPairs : pairs);
  state.hintTiles = [a, b];
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_POINT_COST);
  state.message = {
    kind: 'info',
    text: `Hint: try ${state.tiles[a]} + ${state.tiles[b]} (−${HINT_POINT_COST} pts)`,
  };
}

/** Advance the clock; the round ends when it reaches zero. */
export function tick(state, seconds) {
  if (state.status !== 'play') return;
  if (state.shake > 0) state.shake -= 1;
  state.timeLeft -= seconds;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.status = 'over';
  }
}

/** The halves that can open the next fusion, for the chain hint on screen. */
export function chainStarters() {
  return firstHalves();
}
