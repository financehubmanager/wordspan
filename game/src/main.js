// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between three screens: title, play and game over, with a pause when the tab hides.
//
// ?seed=N fixes the bridge order. ?shot=start|play|end (with &seed=N) stages that scene instead
// of running the loop, paints it twice and sets window.__shotReady for a screenshot.
// window.__wordspan exposes the world and screen for playtests.
import { BEST_KEY, FIELD, HINT_BUTTON, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_OVER, PHASE_DONE } from './world.js';
import { ACTION_CONFIRM, ACTION_HINT, ACTION_SUBMIT, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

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
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, scene.best, performance.now() / 1000);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  window.__wordspan = { world, get screen() { return screen; } };

  // Screen readers (and anyone watching the page's text) hear the screen changes and each result.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    const puzzle = world.currentPuzzle();
    announce(`Playing. Round 1 of 10: ${puzzle.left}, blank, ${puzzle.right}.`);
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Game over. Score ${world.state.score}. Bridges found ${world.state.solved} of 10.`);
  }

  /** A click in logical pixels: the hint button, or confirm on the title / end screens. */
  function handleClicks() {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    for (const click of input.takeClicks()) {
      const x = click.x * scaleX;
      const y = click.y * scaleY;
      if (
        screen === SCREEN_PLAY &&
        x >= HINT_BUTTON.x && x <= HINT_BUTTON.x + HINT_BUTTON.w &&
        y >= HINT_BUTTON.y && y <= HINT_BUTTON.y + HINT_BUTTON.h
      ) {
        world.revealHint();
      } else if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        startGame();
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
      }
    }
  }

  function handleInput() {
    const actions = input.takeActions();
    for (const letter of input.takeLetters()) {
      if (screen !== SCREEN_PLAY) continue;
      if (letter === '\b') world.eraseLetter();
      else world.typeLetter(letter);
    }
    if (actions & ACTION_SUBMIT && screen === SCREEN_PLAY) world.submitGuess();
    if (actions & ACTION_HINT && screen === SCREEN_PLAY) world.revealHint();
    if (actions & ACTION_CONFIRM && screen === SCREEN_TITLE) startGame();
    else if (actions & ACTION_CONFIRM && screen === SCREEN_OVER) startGame();
    handleClicks();
  }

  function step() {
    const events = world.step(STEP);
    if (events & EVENT_OVER) endGame();
    else if (world.state.phase === PHASE_DONE) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleInput();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world, screen, best, now / 1000);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (!document.hidden && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  });

  announce('Wordspan. Press Enter or click to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
