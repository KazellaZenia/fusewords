// A small seeded random source (mulberry32) so a fixed seed always deals the
// same board. The game takes its randomness only from a function of this shape,
// which keeps the screenshot scenes reproducible.

export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [0, count) from the given random source. */
export function pickInt(random, count) {
  return Math.floor(random() * count);
}

/** One element of `items`, drawn from the given random source. */
export function pickOne(random, items) {
  return items[pickInt(random, items.length)];
}
