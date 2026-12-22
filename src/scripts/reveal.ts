import { reducedMotion } from './shared.ts';

/** Fades in the parts marked `data-reveal` when they scroll into view. */
export function setUpReveals() {
  if (reducedMotion.matches) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        (target as HTMLElement).dataset.reveal = '';
        observer.unobserve(target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );

  for (const element of document.querySelectorAll<HTMLElement>('[data-reveal]')) {
    // What is on screen already, or above it, stays visible.
    if (element.getBoundingClientRect().top < innerHeight) continue;
    element.dataset.reveal = 'wait';
    observer.observe(element);
  }
}
