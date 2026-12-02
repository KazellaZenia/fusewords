// The word list behind FUSEWORDS: real English compound words, each split into
// its two halves. A fusion is legal exactly when the two picked halves form one
// of these pairs. Every half below appears in at least one pair, so no tile on
// the board is ever a dead tile.

export const PAIRS = [
  ['SUN', 'FLOWER'], ['SUN', 'LIGHT'], ['SUN', 'SHINE'], ['SUN', 'BEAM'],
  ['SUN', 'DAY'], ['SUN', 'SET'], ['SUN', 'RISE'],
  ['MOON', 'LIGHT'], ['MOON', 'BEAM'], ['MOON', 'STONE'], ['MOON', 'SHINE'],
  ['STAR', 'LIGHT'], ['STAR', 'FISH'], ['STAR', 'DUST'], ['STAR', 'BOARD'],
  ['FIRE', 'FLY'], ['FIRE', 'BALL'], ['FIRE', 'WORK'], ['FIRE', 'HOUSE'],
  ['FIRE', 'MAN'], ['FIRE', 'PLACE'],
  ['WATER', 'FALL'], ['WATER', 'MELON'], ['WATER', 'LINE'],
  ['SNOW', 'BALL'], ['SNOW', 'MAN'], ['SNOW', 'FALL'], ['SNOW', 'FLAKE'],
  ['SNOW', 'STORM'], ['SNOW', 'BOARD'],
  ['RAIN', 'FALL'], ['RAIN', 'BOW'], ['RAIN', 'COAT'], ['RAIN', 'STORM'],
  ['WIND', 'MILL'], ['WIND', 'FALL'], ['WIND', 'STORM'],
  ['SEA', 'HORSE'], ['SEA', 'SHELL'], ['SEA', 'SHORE'], ['SEA', 'SIDE'],
  ['SEA', 'WATER'],
  ['SKY', 'LIGHT'], ['SKY', 'LINE'],
  ['EARTH', 'QUAKE'], ['EARTH', 'WORM'],
  ['SAND', 'CASTLE'], ['SAND', 'BOX'], ['SAND', 'STORM'],
  ['FLOWER', 'POT'], ['FLOWER', 'BED'],
  ['LIGHT', 'HOUSE'], ['LIGHT', 'BULB'],
  ['FOOT', 'BALL'], ['FOOT', 'STEP'], ['FOOT', 'PRINT'], ['FOOT', 'PATH'],
  ['HAND', 'BOOK'], ['HAND', 'BAG'], ['HAND', 'BALL'], ['HAND', 'MADE'],
  ['HAND', 'STAND'],
  ['HEAD', 'ACHE'], ['HEAD', 'LIGHT'], ['HEAD', 'LINE'], ['HEAD', 'PHONE'],
  ['HEAD', 'ROOM'],
  ['HEART', 'ACHE'], ['HEART', 'BEAT'], ['HEART', 'BREAK'],
  ['HOME', 'WORK'], ['HOME', 'MADE'], ['HOME', 'TOWN'],
  ['HORSE', 'POWER'], ['HORSE', 'SHOE'], ['HORSE', 'BACK'],
  ['HOUSE', 'BOAT'], ['HOUSE', 'WORK'], ['HOUSE', 'PLANT'], ['HOUSE', 'HOLD'],
  ['ICE', 'BERG'], ['ICE', 'BOX'], ['ICE', 'CREAM'], ['ICE', 'HOUSE'],
  ['LAND', 'MARK'], ['LAND', 'LINE'], ['LAND', 'SLIDE'], ['LAND', 'SCAPE'],
  ['PAPER', 'BACK'], ['PAPER', 'WORK'], ['PAPER', 'CLIP'],
  ['PLAY', 'GROUND'], ['PLAY', 'HOUSE'], ['PLAY', 'TIME'], ['PLAY', 'THING'],
  ['TOOTH', 'BRUSH'], ['TOOTH', 'PASTE'], ['TOOTH', 'ACHE'],
  ['TREE', 'HOUSE'], ['TREE', 'TOP'],
  ['WALL', 'PAPER'], ['WALL', 'FLOWER'],
  ['WOOD', 'WORK'], ['WOOD', 'LAND'], ['WOOD', 'PECKER'],
  ['WORK', 'SHOP'], ['WORK', 'MAN'], ['WORK', 'LOAD'], ['WORK', 'BOOK'],
  ['WORK', 'DAY'],
  ['DAY', 'LIGHT'], ['DAY', 'TIME'], ['DAY', 'DREAM'], ['DAY', 'BREAK'],
  ['NIGHT', 'FALL'], ['NIGHT', 'MARE'], ['NIGHT', 'LIGHT'], ['NIGHT', 'TIME'],
  ['DOOR', 'BELL'], ['DOOR', 'STEP'], ['DOOR', 'WAY'],
  ['EYE', 'BALL'], ['EYE', 'BROW'], ['EYE', 'LASH'],
  ['BOOK', 'CASE'], ['BOOK', 'MARK'], ['BOOK', 'SHELF'], ['BOOK', 'WORM'],
  ['CUP', 'CAKE'], ['CUP', 'BOARD'],
  ['KEY', 'BOARD'], ['KEY', 'HOLE'], ['KEY', 'CHAIN'],
  ['LIFE', 'TIME'], ['LIFE', 'LINE'], ['LIFE', 'GUARD'],
  ['BIRTH', 'DAY'],
  ['DOG', 'HOUSE'], ['DOG', 'WOOD'],
  ['DRAGON', 'FLY'], ['DRAGON', 'FRUIT'],
  ['GRASS', 'HOPPER'],
  ['HONEY', 'MOON'], ['HONEY', 'COMB'],
  ['PINE', 'APPLE'], ['PINE', 'CONE'],
  ['RAIL', 'ROAD'],
  ['SAIL', 'BOAT'], ['SAIL', 'FISH'],
  ['STRAW', 'BERRY'],
  ['TEA', 'POT'], ['TEA', 'SPOON'], ['TEA', 'CUP'],
  ['TIME', 'TABLE'], ['TIME', 'LINE'],
  ['STONE', 'WALL'], ['STONE', 'WORK'],
  ['AIR', 'PLANE'], ['AIR', 'PORT'], ['AIR', 'BAG'],
  ['BALL', 'ROOM'], ['BALL', 'PARK'],
  ['CAKE', 'WALK'],
  ['SHOE', 'LACE'], ['SHOE', 'BOX'],
  ['ROAD', 'WAY'], ['ROAD', 'SIDE'],
  ['ROOM', 'MATE'],
  ['POT', 'LUCK'],
  ['BIRD', 'HOUSE'], ['BIRD', 'CAGE'],
  ['FISH', 'BOWL'], ['FISH', 'HOOK'],
  ['MAN', 'POWER'], ['MAN', 'MADE'],
  ['SHOP', 'KEEPER'],
];

// Lookup from "FIRST|SECOND" to the fused word, for O(1) legality checks.
const FUSED = new Map();
for (const [first, second] of PAIRS) FUSED.set(`${first}|${second}`, first + second);

// Every half that can appear on a tile, in first-seen order.
export const PARTS = [];
{
  const seen = new Set();
  for (const [first, second] of PAIRS) {
    for (const part of [first, second]) {
      if (!seen.has(part)) {
        seen.add(part);
        PARTS.push(part);
      }
    }
  }
}

/** The fused word for two halves, or null when they form no real word. */
export function fuseWord(first, second) {
  return FUSED.get(`${first}|${second}`) ?? null;
}

/** True when the two tile halves fuse into a real compound word. */
export function isPair(first, second) {
  return FUSED.has(`${first}|${second}`);
}

/**
 * All legal fusions among the given tiles: [tileIndexA, tileIndexB] pairs,
 * with A the first half and B the second. Order never matters to the caller.
 */
export function findPairs(tiles) {
  const found = [];
  for (let a = 0; a < tiles.length; a += 1) {
    for (let b = 0; b < tiles.length; b += 1) {
      if (a !== b && isPair(tiles[a], tiles[b])) found.push([a, b]);
    }
  }
  return found;
}

/** All halves that can open a fusion (appear as a first half somewhere). */
export function firstHalves() {
  const seen = new Set();
  const out = [];
  for (const [first] of PAIRS) {
    if (!seen.has(first)) {
      seen.add(first);
      out.push(first);
    }
  }
  return out;
}
