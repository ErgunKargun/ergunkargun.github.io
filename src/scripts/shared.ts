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

/** Runs a change of the page inside a cross-fade, where the browser can do that. */
export async function crossFade(change: () => void) {
  if (reducedMotion.matches || !('startViewTransition' in document)) {
    change();
    return;
  }
  const transition = document.startViewTransition(change);

  // While the fade runs, the browser hands every click to the root element. Someone who
  // flicks a switch twice should not lose the second click: end the fade, pass it on.
  const passOn = ({ target, clientX, clientY }: MouseEvent) => {
    if (target !== document.documentElement) return;
    transition.skipTransition();
    requestAnimationFrame(() => {
      const click = new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY });
      document.elementFromPoint(clientX, clientY)?.dispatchEvent(click);
    });
  };
  addEventListener('click', passOn);
  void transition.finished.finally(() => removeEventListener('click', passOn));

  await transition.updateCallbackDone;
}

/** The closest ancestor of an event's target that matches, for listeners on the document. */
export const closest = <T extends HTMLElement>(event: Event, selector: string) =>
  event.target instanceof Element ? event.target.closest<T>(selector) : null;
