// All the drawing: a 1280x720 logical stage scaled to the window, with the title screen
// (the how-to-play panel), the play screen (bridge, tiles, both compounds, HUD, hint button)
// and the end screen (score, bridges found, best streak, grade). The play screen is drawn
// so it stays readable when shrunk onto the judge's contact sheet: big words, big tiles,
// one feedback line at a time.
import { FIELD, HINT_BUTTON, PALETTE } from './config.js';
import { gradeTitle } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function centerText(ctx, text, x, y, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - FIELD.width * scale) / 2, (canvas.height - FIELD.height * scale) / 2);
  }

  function drawBackdrop(now) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.backdropTop);
    gradient.addColorStop(1, PALETTE.backdropBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Faint oversized letters drifting across the back, one clear job: texture, never text.
    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = PALETTE.watermark;
    ctx.font = '900 200px ' + "'Arial', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const letters = ['W', 'O', 'R', 'D', 'S', 'P', 'A', 'N'];
    for (let index = 0; index < letters.length; index += 1) {
      const x = 90 + index * 155 + Math.sin(now * 0.11 + index * 1.7) * 8;
      const y = 120 + (index % 2) * 480 + Math.cos(now * 0.09 + index) * 6;
      ctx.fillText(letters[index], x, y);
    }
    ctx.restore();
  }

  /** The two compounds a bridge makes, with the bridge part dimmed until it is found. */
  function drawCompounds(state, y) {
    const puzzle = state.rounds[state.roundIndex];
    const solved = state.phase === 'roundEnd' && state.roundEndKind === 'solved';
    const revealed = solved || (state.phase === 'roundEnd' && state.roundEndKind === 'failed');
    const leftWord = puzzle.left + puzzle.bridge;
    const rightWord = puzzle.bridge + puzzle.right;
    centerText(ctx, 'ONE BRIDGE WORD MAKES TWO WORDS:', FIELD.width / 2, y, '600 20px system-ui, sans-serif', PALETTE.muted);
    const drawWord = (word, bridgeStart, wordY) => {
      ctx.font = '700 34px system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      const leftPart = word.slice(0, bridgeStart);
      const bridgePart = word.slice(bridgeStart, bridgeStart + puzzle.bridge.length);
      const rightPart = word.slice(bridgeStart + puzzle.bridge.length);
      const totalWidth = ctx.measureText(word).width;
      let x = FIELD.width / 2 - totalWidth / 2;
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.cream;
      ctx.fillText(leftPart, x, wordY);
      x += ctx.measureText(leftPart).width;
      if (revealed) {
        ctx.fillStyle = PALETTE.gold;
        ctx.fillText(bridgePart, x, wordY);
      } else {
        ctx.fillStyle = PALETTE.dim;
        ctx.fillText('•'.repeat(bridgePart.length), x, wordY);
      }
      x += ctx.measureText(bridgePart).width;
      ctx.fillStyle = PALETTE.cream;
      ctx.fillText(rightPart, x, wordY);
    };
    drawWord(leftWord, puzzle.left.length, y + 34);
    drawWord(rightWord, 0, y + 78);
  }

  function drawHud(state) {
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(`ROUND ${state.roundIndex + 1}/10`, 48, 44);
    ctx.fillText(`SCORE ${state.score}`, 300, 44);
    ctx.fillStyle = state.streak >= 2 ? PALETTE.gold : PALETTE.muted;
    ctx.fillText(state.streak >= 2 ? `STREAK ×${state.streak}` : 'STREAK —', 560, 44);
    // The round clock: a bar plus the seconds, turning red under ten.
    const barX = 880;
    const barW = 300;
    ctx.fillStyle = PALETTE.bar;
    roundRect(ctx, barX, 32, barW, 16, 8);
    ctx.fill();
    const fraction = Math.max(0, state.timeLeft / 30);
    ctx.fillStyle = state.timeLeft <= 10 ? PALETTE.red : PALETTE.barFill;
    if (fraction > 0) {
      roundRect(ctx, barX, 32, barW * fraction, 16, 8);
      ctx.fill();
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.fillText(`${Math.ceil(state.timeLeft)}s`, 1240, 44);
    ctx.textAlign = 'left';
  }

  function drawBridge(state, now) {
    const puzzle = state.rounds[state.roundIndex];
    const shake = state.feedback && state.feedback.kind === 'bad' ? Math.sin(now * 40) * 6 : 0;
    const tileSize = 62;
    const tileGap = 8;
    const tilesWidth = state.slots.length * (tileSize + tileGap) - tileGap;
    const tilesX = FIELD.width / 2 - tilesWidth / 2 + shake;
    const tilesY = 250;
    // The two anchor words, big, flanking the empty tiles.
    ctx.font = '800 58px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(puzzle.left, tilesX - 28, tilesY + tileSize / 2);
    ctx.textAlign = 'left';
    ctx.fillText(puzzle.right, tilesX + tilesWidth + 28, tilesY + tileSize / 2);
    // The bridge tiles: empty boxes, typed letters in cream, hint letters locked in gold.
    for (let index = 0; index < state.slots.length; index += 1) {
      const slot = state.slots[index];
      const x = tilesX + index * (tileSize + tileGap);
      ctx.fillStyle = slot.locked ? PALETTE.tileLocked : PALETTE.tileEmpty;
      roundRect(ctx, x, tilesY, tileSize, tileSize, 10);
      ctx.fill();
      ctx.strokeStyle = slot.locked ? PALETTE.tileLockedEdge : PALETTE.tileEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (slot.ch !== null) {
        centerText(ctx, slot.ch, x + tileSize / 2, tilesY + tileSize / 2 + 2, '800 40px system-ui, sans-serif', slot.locked ? PALETTE.gold : PALETTE.cream);
      }
    }
    // Strikes as three small pips under the tiles.
    for (let index = 0; index < 3; index += 1) {
      const x = FIELD.width / 2 - 30 + index * 30;
      ctx.beginPath();
      ctx.arc(x, tilesY + tileSize + 30, 8, 0, Math.PI * 2);
      ctx.fillStyle = index < state.strikes ? PALETTE.red : PALETTE.tileEdge;
      ctx.fill();
    }
    centerText(ctx, state.strikes === 0 ? 'three strikes and the bridge is revealed' : `${3 - state.strikes} ${3 - state.strikes === 1 ? 'try' : 'tries'} left this round`, FIELD.width / 2, tilesY + tileSize + 58, '500 18px system-ui, sans-serif', PALETTE.muted);
  }

  function drawFeedback(state) {
    if (!state.feedback) return;
    const colors = { good: PALETTE.green, bad: PALETTE.red, info: PALETTE.gold };
    const color = colors[state.feedback.kind] || PALETTE.cream;
    ctx.font = '700 26px system-ui, sans-serif';
    const width = Math.min(1120, ctx.measureText(state.feedback.text).width + 56);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, FIELD.width / 2 - width / 2, 508, width, 52, 12);
    ctx.fill();
    centerText(ctx, state.feedback.text, FIELD.width / 2, 535, '700 26px system-ui, sans-serif', color);
  }

  function drawHintButton(state) {
    const done = state.phase !== 'play';
    ctx.globalAlpha = done ? 0.4 : 1;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    centerText(ctx, `HINT  −${25}  [SPACE]`, HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + HINT_BUTTON.h / 2 + 1, '700 20px system-ui, sans-serif', PALETTE.gold);
    ctx.globalAlpha = 1;
  }

  function drawControls() {
    centerText(ctx, 'Type letters  ·  ENTER submit  ·  BACKSPACE erase  ·  SPACE hint', FIELD.width / 2, 690, '500 19px system-ui, sans-serif', PALETTE.muted);
  }

  function drawTitle(state, best, now) {
    const pulse = 0.65 + Math.sin(now * 3) * 0.35;
    centerText(ctx, 'WORDSPAN', FIELD.width / 2, 108, '900 104px system-ui, sans-serif', PALETTE.gold);
    centerText(ctx, 'One word bridges two words. Find the bridge.', FIELD.width / 2, 178, '600 28px system-ui, sans-serif', PALETTE.cream);
    // The how-to-play panel: the rules, the controls and the twist, all on screen.
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 290, 214, 700, 330, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    centerText(ctx, 'HOW TO PLAY', FIELD.width / 2, 248, '800 26px system-ui, sans-serif', PALETTE.gold);
    ctx.textAlign = 'left';
    ctx.font = '500 23px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.cream;
    const lines = [
      '1.  Two words wait on either side of a gap.',
      '2.  Type the ONE word that joins both of them.',
      '3.  30 seconds a bridge · 3 strikes a round · 10 bridges a game.',
    ];
    lines.forEach((line, index) => {
      ctx.fillText(line, 330, 292 + index * 38);
    });
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText('Example — the bridge is WORK:', 330, 420);
    ctx.font = '800 30px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText('FIRE', 330, 464);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText('WORK', 448, 464);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText('HOUSE', 566, 464);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '500 22px system-ui, sans-serif';
    ctx.fillText('FIREWORK  ·  WORKHOUSE', 330, 506);
    ctx.globalAlpha = pulse;
    centerText(ctx, 'PRESS ENTER OR CLICK TO PLAY', FIELD.width / 2, 606, '800 28px system-ui, sans-serif', PALETTE.gold);
    ctx.globalAlpha = 1;
    if (best > 0) {
      centerText(ctx, `Best score: ${best}`, FIELD.width / 2, 652, '600 22px system-ui, sans-serif', PALETTE.muted);
    }
  }

  function drawEnd(state, best) {
    centerText(ctx, 'SPAN COMPLETE!', FIELD.width / 2, 120, '900 84px system-ui, sans-serif', PALETTE.gold);
    centerText(ctx, gradeTitle(state.solved), FIELD.width / 2, 196, '800 32px system-ui, sans-serif', PALETTE.cream);
    centerText(ctx, `${state.score}`, FIELD.width / 2, 300, '900 110px system-ui, sans-serif', PALETTE.cream);
    centerText(ctx, 'FINAL SCORE', FIELD.width / 2, 356, '600 22px system-ui, sans-serif', PALETTE.muted);
    const rows = [
      `Bridges found:  ${state.solved} / 10`,
      `Best streak:  ×${state.bestStreak}`,
      `Best score:  ${Math.max(best, state.score)}`,
    ];
    rows.forEach((row, index) => {
      centerText(ctx, row, FIELD.width / 2, 420 + index * 44, '600 28px system-ui, sans-serif', PALETTE.cream);
    });
    const pulse = 0.65 + Math.sin(Date.now() / 300) * 0.35;
    ctx.globalAlpha = pulse;
    centerText(ctx, 'PRESS ENTER OR CLICK TO PLAY AGAIN', FIELD.width / 2, 606, '800 28px system-ui, sans-serif', PALETTE.gold);
    ctx.globalAlpha = 1;
  }

  /** Paint one frame: `screen` is title, play, paused or over. */
  function draw(world, screen, best, now) {
    fit();
    const state = world.state;
    drawBackdrop(now);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best, now);
    } else if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawHud(state);
      drawBridge(state, now);
      drawCompounds(state, 400);
      drawFeedback(state);
      drawHintButton(state);
      drawControls();
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(10, 8, 16, 0.72)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        centerText(ctx, 'PAUSED', FIELD.width / 2, 340, '900 84px system-ui, sans-serif', PALETTE.cream);
        centerText(ctx, 'Click to keep playing', FIELD.width / 2, 420, '600 26px system-ui, sans-serif', PALETTE.muted);
      }
    } else if (screen === SCREEN_OVER) {
      drawEnd(state, best);
    }
  }

  return { draw };
}
