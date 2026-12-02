// Keyboard and pointer input. Typed letters are queued in order and taken once by the loop;
// one-shot presses (submit, hint, restart, confirm) are queued as bit flags and taken once,
// so a press between two frames is never lost and never counted twice. Clicks carry the
// pointer's position in canvas CSS pixels, so the loop can test them against buttons.
export const ACTION_CONFIRM = 1;
export const ACTION_SUBMIT = 2;
export const ACTION_HINT = 4;

export function createInput(target) {
  let actions = 0;
  const letters = [];
  const clicks = [];

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      if (!event.repeat) actions |= ACTION_SUBMIT | ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'Backspace') {
      if (!event.repeat) letters.push('\b');
      event.preventDefault();
    } else if (event.key === ' ') {
      // Space is the hint key: H is a letter the player types, so it cannot be one.
      if (!event.repeat) actions |= ACTION_HINT;
      event.preventDefault();
    } else if (event.key.length === 1 && /[a-zA-Z]/.test(event.key)) {
      // Every letter key types a letter, R included: restart is Enter or click, never a letter.
      if (!event.repeat) letters.push(event.key.toUpperCase());
      event.preventDefault();
    } else {
      return;
    }
  });

  target.addEventListener('pointerdown', (event) => {
    const rect = target.getBoundingClientRect();
    clicks.push({ x: event.clientX - rect.left, y: event.clientY - rect.top });
    actions |= ACTION_CONFIRM;
  });

  // A key released while the tab is hidden never sends keyup; letters are one-shot here,
  // so there is nothing held to clear, but a hidden tab still pauses the round clock.
  return {
    /** The letters typed since the last call, in order ('\b' is one backspace). */
    takeLetters() {
      const taken = letters.slice();
      letters.length = 0;
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The pointer clicks since the last call, in canvas CSS pixels. */
    takeClicks() {
      const taken = clicks.slice();
      clicks.length = 0;
      return taken;
    },
  };
}
