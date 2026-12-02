// The game's rules and state, with no drawing and no browser in it: the bridge puzzles,
// the letter tiles, the round clock, strikes, hints, score, streaks and the end of the game.
// step() advances one fixed step and returns what happened as bit flags, so the caller can
// react without the world knowing about screens or sound. Nothing here allocates after
// createWorld returns, except the small feedback strings.
import {
  EASY_ROUNDS,
  HINT_COST,
  MAX_STRIKES,
  MEDIUM_ROUNDS,
  POINTS_SOLVE,
  POINTS_STREAK,
  POINTS_TIME_PER_SECOND,
  ROUND_END_SECONDS,
  ROUND_SECONDS,
  ROUNDS_PER_GAME,
} from './config.js';
import { PUZZLES } from './words.js';
import { shuffled } from './random.js';

export const EVENT_SOLVED = 1;
export const EVENT_FAILED = 2;
export const EVENT_OVER = 4;

export const PHASE_PLAY = 'play';
export const PHASE_ROUND_END = 'roundEnd';
export const PHASE_DONE = 'done';

/** A grade title for the end screen, by bridges found out of ten. */
export function gradeTitle(solved) {
  if (solved >= 10) return 'WORDSMITH SUPREME';
  if (solved >= 8) return 'MASTER BRIDGER';
  if (solved >= 6) return 'BRIDGE BUILDER';
  if (solved >= 4) return 'WORD WANDERER';
  if (solved >= 2) return 'APPRENTICE SPANNER';
  return 'KEEP BRIDGING';
}

export function createWorld(random) {
  const state = {
    phase: PHASE_PLAY,
    rounds: [],
    roundIndex: 0,
    slots: [],
    strikes: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    timeLeft: ROUND_SECONDS,
    roundEndTimer: 0,
    roundEndKind: null,
    roundEndPoints: 0,
    feedback: null,
    paused: false,
  };

  /** The puzzle on the table right now. */
  function currentPuzzle() {
    return state.rounds[state.roundIndex];
  }

  /** Ten puzzles: 3 easy, 3 medium, 4 hard, shuffled with the run's seed, and never the
   * same bridge word twice in one game. */
  function selectRounds() {
    const picked = [];
    const usedBridges = new Set();
    const take = (tier, count) => {
      for (const puzzle of shuffled(random, PUZZLES.filter((item) => item.tier === tier))) {
        if (picked.length >= count) break;
        if (usedBridges.has(puzzle.bridge)) continue;
        usedBridges.add(puzzle.bridge);
        picked.push(puzzle);
      }
    };
    take(1, EASY_ROUNDS);
    take(2, EASY_ROUNDS + MEDIUM_ROUNDS);
    take(3, ROUNDS_PER_GAME);
    return picked;
  }

  function startRound() {
    const puzzle = currentPuzzle();
    state.phase = PHASE_PLAY;
    state.slots = [];
    for (let index = 0; index < puzzle.bridge.length; index += 1) {
      state.slots.push({ ch: null, locked: false });
    }
    state.strikes = 0;
    state.timeLeft = ROUND_SECONDS;
    state.roundEndTimer = 0;
    state.roundEndKind = null;
    state.roundEndPoints = 0;
    state.feedback = null;
  }

  function reset() {
    state.rounds = selectRounds();
    state.roundIndex = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.solved = 0;
    state.phase = PHASE_PLAY;
    startRound();
  }

  /** The word the tiles spell right now, or null while a tile is still empty. */
  function assembledWord() {
    let word = '';
    for (const slot of state.slots) {
      if (slot.ch === null) return null;
      word += slot.ch;
    }
    return word;
  }

  /** Type one letter into the first empty tile that is not locked by a hint. */
  function typeLetter(ch) {
    if (state.phase !== PHASE_PLAY) return;
    for (const slot of state.slots) {
      if (slot.ch === null && !slot.locked) {
        slot.ch = ch;
        return;
      }
    }
  }

  /** Erase the last typed (not hint-locked) letter. */
  function eraseLetter() {
    if (state.phase !== PHASE_PLAY) return;
    for (let index = state.slots.length - 1; index >= 0; index -= 1) {
      const slot = state.slots[index];
      if (slot.ch !== null && !slot.locked) {
        slot.ch = null;
        return;
      }
    }
  }

  /** Clear every typed letter, leaving hint-locked ones where they are. */
  function clearTyped() {
    if (state.phase !== PHASE_PLAY) return;
    for (const slot of state.slots) {
      if (!slot.locked) slot.ch = null;
    }
  }

  /** Reveal the next letter of the bridge in gold, for HINT_COST points. */
  function revealHint() {
    if (state.phase !== PHASE_PLAY) return false;
    const puzzle = currentPuzzle();
    for (let index = 0; index < state.slots.length; index += 1) {
      const slot = state.slots[index];
      if (slot.ch === null && !slot.locked) {
        slot.ch = puzzle.bridge[index];
        slot.locked = true;
        state.score = Math.max(0, state.score - HINT_COST);
        state.feedback = {
          kind: 'info',
          text: `Hint: “${puzzle.bridge[index]}” revealed (−${HINT_COST} points)`,
        };
        return true;
      }
    }
    state.feedback = { kind: 'info', text: 'No letters left to reveal — type the rest!' };
    return false;
  }

  /** Submit the tiles as the bridge word. */
  function submitGuess() {
    if (state.phase !== PHASE_PLAY) return 0;
    const word = assembledWord();
    const puzzle = currentPuzzle();
    if (word === null) {
      state.feedback = { kind: 'bad', text: 'Finish the word first — every tile needs a letter.' };
      return 0;
    }
    if (word === puzzle.bridge) {
      const points =
        POINTS_SOLVE +
        Math.ceil(state.timeLeft) * POINTS_TIME_PER_SECOND +
        state.streak * POINTS_STREAK;
      state.score += points;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.solved += 1;
      state.phase = PHASE_ROUND_END;
      state.roundEndTimer = ROUND_END_SECONDS;
      state.roundEndKind = 'solved';
      state.roundEndPoints = points;
      state.feedback = {
        kind: 'good',
        text: `BRIDGE FOUND! ${puzzle.left}${puzzle.bridge} + ${puzzle.bridge}${puzzle.right} — +${points} points`,
      };
      return EVENT_SOLVED;
    }
    state.strikes += 1;
    state.streak = 0;
    if (state.strikes >= MAX_STRIKES) {
      state.phase = PHASE_ROUND_END;
      state.roundEndTimer = ROUND_END_SECONDS;
      state.roundEndKind = 'failed';
      state.feedback = {
        kind: 'bad',
        text: `Out of tries — the bridge was “${puzzle.bridge}”.`,
      };
      return EVENT_FAILED;
    }
    state.feedback = {
      kind: 'bad',
      text: `Not quite — “${word}” bridges nothing. Strike ${state.strikes}/${MAX_STRIKES}.`,
    };
    // The wrong letters clear themselves (the banner keeps the word), so the player can
    // retype or take a hint straight away instead of erasing tile by tile.
    clearTyped();
    return 0;
  }

  function advanceRound() {
    state.roundIndex += 1;
    if (state.roundIndex >= state.rounds.length) {
      state.phase = PHASE_DONE;
      return EVENT_OVER;
    }
    startRound();
    return 0;
  }

  /** One fixed step: the round clock, then the end-of-round pause. */
  function step(dt) {
    if (state.paused) return 0;
    if (state.phase === PHASE_PLAY) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.streak = 0;
        state.phase = PHASE_ROUND_END;
        state.roundEndTimer = ROUND_END_SECONDS;
        state.roundEndKind = 'failed';
        state.feedback = {
          kind: 'bad',
          text: `Time up — the bridge was “${currentPuzzle().bridge}”.`,
        };
        return EVENT_FAILED;
      }
      return 0;
    }
    if (state.phase === PHASE_ROUND_END) {
      state.roundEndTimer -= dt;
      if (state.roundEndTimer <= 0) return advanceRound();
    }
    return 0;
  }

  return {
    state,
    reset,
    currentPuzzle,
    typeLetter,
    eraseLetter,
    clearTyped,
    revealHint,
    submitGuess,
    step,
  };
}
