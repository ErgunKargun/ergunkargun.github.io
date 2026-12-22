import { reducedMotion } from './shared.ts';

/** Fades in the parts marked `data-reveal` when they scroll into view. */
export function setUpReveals() {
  if (reducedMotion.matches) return;

  // The observer reports every part once at the start: those still below the screen are
  // hidden then. After that it reports each of them again when its turn has come.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, boundingClientRect, target } of entries) {
        const part = target as HTMLElement;
        if (!isIntersecting && boundingClientRect.top >= innerHeight) {
          part.dataset.reveal = 'wait';
        } else if (isIntersecting || boundingClientRect.top < 0) {
          part.dataset.reveal = '';
          observer.unobserve(part);
          // Once it has arrived, it is an ordinary part of the page.
          setTimeout(() => part.removeAttribute('data-reveal'), 1000);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );

  for (const part of document.querySelectorAll('[data-reveal]')) observer.observe(part);
}
