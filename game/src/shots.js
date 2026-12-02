// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world, steered by the world's own public calls (type, submit, hint), so the
// frame is what a short game really looks like and the same seed always gives the same frame.
// The cover is the play scene: a bridge mid-round, two letters typed, a streak on the board,
// the clock running — the game at its densest, not its first frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** A wrong guess of the bridge's length, for the end scene's failed rounds. */
function wrongGuessFor(bridge) {
  return 'Z'.repeat(bridge.length);
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    // Solve the first three bridges for real, then type two letters of the fourth.
    for (let round = 0; round < 3; round += 1) {
      const puzzle = world.currentPuzzle();
      for (const ch of puzzle.bridge) world.typeLetter(ch);
      world.submitGuess();
      world.step(2.0);
    }
    const puzzle = world.currentPuzzle();
    // One wrong guess first, so the frame shows the feedback banner and a spent strike,
    // then two letters of the real bridge.
    for (const ch of wrongGuessFor(puzzle.bridge)) world.typeLetter(ch);
    world.submitGuess();
    world.typeLetter(puzzle.bridge[0]);
    world.typeLetter(puzzle.bridge[1]);
    world.state.timeLeft = 21;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    // Solve seven bridges, then fail the last three with three wrong guesses each.
    for (let round = 0; round < 10; round += 1) {
      const puzzle = world.currentPuzzle();
      if (round < 7) {
        for (const ch of puzzle.bridge) world.typeLetter(ch);
        world.submitGuess();
      } else {
        for (let attempt = 0; attempt < 3; attempt += 1) {
          for (const ch of wrongGuessFor(puzzle.bridge)) world.typeLetter(ch);
          world.submitGuess();
          world.clearTyped();
        }
      }
      world.step(2.0);
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
