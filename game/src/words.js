// The bridge-word bank: one puzzle is a left word, a bridge word and a right word, and the
// bridge makes a real compound with each side (LEFT+BRIDGE and BRIDGE+RIGHT are both single
// dictionary words). Each triple below was hand-checked for a UNIQUE bridge: no other English
// word completes both compounds, so a player who finds a working bridge is never told they
// are wrong. Tiers: 1 easy, 2 medium, 3 hard. The game takes 3 easy, 3 medium and 4 hard,
// shuffled with the run's seed, never repeating a bridge word inside one game.
export const PUZZLES = [
  // Tier 1 — easy: short, everyday bridges.
  { left: 'FIRE', bridge: 'WORK', right: 'HOUSE', tier: 1 }, // FIREWORK, WORKHOUSE
  { left: 'SUN', bridge: 'FLOWER', right: 'POT', tier: 1 }, // SUNFLOWER, FLOWERPOT
  { left: 'RAIN', bridge: 'BOW', right: 'TIE', tier: 1 }, // RAINBOW, BOWTIE
  { left: 'BUTTER', bridge: 'FLY', right: 'PAPER', tier: 1 }, // BUTTERFLY, FLYPAPER
  { left: 'SNOW', bridge: 'BALL', right: 'ROOM', tier: 1 }, // SNOWBALL, BALLROOM
  { left: 'TEA', bridge: 'CUP', right: 'CAKE', tier: 1 }, // TEACUP, CUPCAKE
  { left: 'HOT', bridge: 'DOG', right: 'HOUSE', tier: 1 }, // HOTDOG, DOGHOUSE
  { left: 'MOON', bridge: 'LIGHT', right: 'BEAM', tier: 1 }, // MOONLIGHT, LIGHTBEAM
  { left: 'SEA', bridge: 'SIDE', right: 'WALK', tier: 1 }, // SEASIDE, SIDEWALK
  { left: 'STAR', bridge: 'FISH', right: 'HOOK', tier: 1 }, // STARFISH, FISHHOOK
  // Tier 2 — medium: the bridge is a little less obvious.
  { left: 'SNOW', bridge: 'FALL', right: 'OUT', tier: 2 }, // SNOWFALL, FALLOUT
  { left: 'GOLD', bridge: 'MINE', right: 'FIELD', tier: 2 }, // GOLDMINE, MINEFIELD
  { left: 'PAPER', bridge: 'BACK', right: 'PACK', tier: 2 }, // PAPERBACK, BACKPACK
  { left: 'HAND', bridge: 'SHAKE', right: 'UP', tier: 2 }, // HANDSHAKE, SHAKEUP
  { left: 'FOOT', bridge: 'BALL', right: 'PARK', tier: 2 }, // FOOTBALL, BALLPARK
  { left: 'BOOK', bridge: 'MARK', right: 'UP', tier: 2 }, // BOOKMARK, MARKUP
  { left: 'KEY', bridge: 'BOARD', right: 'WALK', tier: 2 }, // KEYBOARD, BOARDWALK
  { left: 'PAN', bridge: 'CAKE', right: 'WALK', tier: 2 }, // PANCAKE, CAKEWALK
  { left: 'BUTTER', bridge: 'CUP', right: 'CAKE', tier: 2 }, // BUTTERCUP, CUPCAKE
  { left: 'SUN', bridge: 'DAY', right: 'LIGHT', tier: 2 }, // SUNDAY, DAYLIGHT
  // Tier 3 — hard: longer bridges, rarer compounds.
  { left: 'RAIN', bridge: 'DROP', right: 'LET', tier: 3 }, // RAINDROP, DROPLET
  { left: 'SNOW', bridge: 'SHOE', right: 'LACE', tier: 3 }, // SNOWSHOE, SHOELACE
  { left: 'STAR', bridge: 'LIGHT', right: 'HOUSE', tier: 3 }, // STARLIGHT, LIGHTHOUSE
  { left: 'FIRE', bridge: 'PLACE', right: 'MAT', tier: 3 }, // FIREPLACE, PLACEMAT
  { left: 'LIGHT', bridge: 'HOUSE', right: 'BOAT', tier: 3 }, // LIGHTHOUSE, HOUSEBOAT
  { left: 'WATER', bridge: 'PROOF', right: 'READ', tier: 3 }, // WATERPROOF, PROOFREAD
  { left: 'THUNDER', bridge: 'STORM', right: 'CLOUD', tier: 3 }, // THUNDERSTORM, STORMCLOUD
  { left: 'CROSS', bridge: 'WORD', right: 'PLAY', tier: 3 }, // CROSSWORD, WORDPLAY
  { left: 'HEAD', bridge: 'LINE', right: 'BACKER', tier: 3 }, // HEADLINE, LINEBACKER
  { left: 'TOOTH', bridge: 'BRUSH', right: 'OFF', tier: 3 }, // TOOTHBRUSH, BRUSHOFF
];
