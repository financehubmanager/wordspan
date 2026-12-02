// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** A game is 10 bridges: 3 easy, 3 medium, 4 hard, in that order. */
export const ROUNDS_PER_GAME = 10;
export const EASY_ROUNDS = 3;
export const MEDIUM_ROUNDS = 3;

/** Seconds on the clock for each bridge; a round ends at zero with no points. */
export const ROUND_SECONDS = 30;

/** Wrong guesses in one round before the bridge is revealed and the round is lost. */
export const MAX_STRIKES = 3;

/** Points a hint costs, taken from the score (never below zero). */
export const HINT_COST = 25;

/** Points for finding a bridge: 100, plus 4 per second left, plus 15 per streak step. */
export const POINTS_SOLVE = 100;
export const POINTS_TIME_PER_SECOND = 4;
export const POINTS_STREAK = 15;

/** How long the solved / failed banner stays up before the next bridge. */
export const ROUND_END_SECONDS = 1.8;

export const PALETTE = {
  backdropTop: '#1a1426',
  backdropBottom: '#0e0b16',
  watermark: '#ffffff',
  panel: '#241d33',
  panelEdge: '#3a2f52',
  gold: '#f2b544',
  goldDeep: '#c98f2b',
  cream: '#f5efe0',
  muted: '#9b93ad',
  dim: '#6f6880',
  green: '#58c98a',
  greenDeep: '#2e7d52',
  red: '#e5534b',
  tileEmpty: '#2b2340',
  tileEdge: '#4a3f66',
  tileLocked: '#3a2f16',
  tileLockedEdge: '#f2b544',
  bar: '#2b2340',
  barFill: '#f2b544',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordspan.best';

/** The hint button's rectangle, in logical pixels: render draws it here, input tests clicks here. */
export const HINT_BUTTON = { x: 1000, y: 592, w: 200, h: 54 };
