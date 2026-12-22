export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/** Storage that does nothing when the browser blocks it, instead of throwing. */
export const storage = {
  get(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // The choice then lasts until the page is closed.
    }
  },
};

/** Reads a message to people who use a screen reader. */
export function announce(message = '') {
  const status = document.getElementById('status');
  if (status) status.textContent = message;
}

/** Resolves after the browser has drawn the page once more. */
const nextPaint = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

let fade: ViewTransition | undefined;
let changed = -Infinity;

/** Runs a change of the page inside a cross-fade, where the browser can do that. */
export async function crossFade(change: () => void) {
  const now = performance.now();
  const quick = now - changed < 600;
  changed = now;

  if (quick || reducedMotion.matches || !('startViewTransition' in document)) {
    // Never one fade on top of another: a second change right after the first is instant.
    if (fade) {
      fade.skipTransition();
      await fade.updateCallbackDone;
      // Firefox would repeat a scroll that was made during the fade.
      await nextPaint();
    }
    change();
  } else {
    fade = document.startViewTransition(change);
    await fade.updateCallbackDone;
  }
}

/**
 * While a fade runs, the browser hands every click to the root element. Someone who flicks
 * a switch twice should not lose the second click: pressing ends the fade, and the click is
 * passed on to the element that is really there.
 */
export function watchClicksDuringFade() {
  const root = document.documentElement;
  addEventListener('pointerdown', () => fade?.skipTransition());
  addEventListener('click', ({ target, clientX, clientY }) => {
    const element = document.elementFromPoint(clientX, clientY);
    if (target !== root || element === root) return;
    element?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY }));
  });
}

/** The closest ancestor of an event's target that matches, for listeners on the document. */
export const closest = <T extends HTMLElement>(event: Event, selector: string) =>
  event.target instanceof Element ? event.target.closest<T>(selector) : null;
