import { closest, reducedMotion } from './shared.ts';

/**
 * Lets the dashes of the hero drawing slide along their rows. Each one hangs on a spring:
 * the pointer pushes it aside, the spring brings it back. Every row has a spring of its
 * own, so they arrive at different moments but always end up in the same picture.
 *
 * Nothing runs while the drawing is at rest.
 */

interface Dash {
  readonly element: SVGPathElement;
  /** Centre of the dash at rest, in the units of the drawing. */
  readonly x: number;
  readonly y: number;
  readonly stiffness: number;
  readonly damping: number;
  offset: number;
  velocity: number;
}

/** How far a dash is pushed at most, and how far around the pointer that is felt. */
const push = { distance: 150, width: 130, height: 58 };

/** Set while a figure is on the page; used by the button below it. */
let scatter = () => {};

export function setUpFigure() {
  scatter = () => {};
  const figure = document.querySelector<SVGSVGElement>('[data-figure]');
  const surface = figure?.closest('section');
  if (!figure || !surface || reducedMotion.matches) return;

  const rows = [...figure.querySelectorAll('.row')].map((row) => {
    const stiffness = 45 + Math.random() * 110;
    // A little under critical damping: they overshoot once, then stay.
    const damping = 2 * Math.sqrt(stiffness) * 0.42;
    return [...row.querySelectorAll('path')].map((element): Dash => {
      const box = element.getBBox();
      return {
        element,
        x: box.x + box.width / 2,
        y: box.y,
        stiffness: stiffness * (0.9 + Math.random() * 0.2),
        damping,
        offset: 0,
        velocity: 0,
      };
    });
  });
  const dashes = rows.flat();

  let pointer: DOMPoint | null = null;
  let frame = 0;
  let previous = 0;

  /** Where the pointer wants a dash to be: away from it, less so with distance. */
  const target = (dash: Dash) => {
    if (!pointer) return 0;
    const dx = dash.x - pointer.x;
    const dy = dash.y - pointer.y;
    const nearness = Math.exp(-((dx / push.width) ** 2) - (dy / push.height) ** 2);
    return (push.distance * nearness * dx) / Math.hypot(dx, 20);
  };

  const step = (time: number) => {
    const seconds = Math.min((time - previous) / 1000, 1 / 30);
    previous = time;
    let moving = false;
    for (const dash of dashes) {
      const goal = target(dash);
      dash.velocity += ((goal - dash.offset) * dash.stiffness - dash.velocity * dash.damping) * seconds;
      dash.offset += dash.velocity * seconds;
      if (Math.abs(dash.velocity) < 1 && Math.abs(goal - dash.offset) < 0.1) {
        dash.velocity = 0;
        dash.offset = goal;
      } else {
        moving = true;
      }
      dash.element.style.transform = Math.abs(dash.offset) < 0.05 ? '' : `translateX(${dash.offset.toFixed(1)}px)`;
    }
    frame = moving ? requestAnimationFrame(step) : 0;
  };

  const wake = () => {
    if (frame) return;
    previous = performance.now();
    frame = requestAnimationFrame(step);
  };

  const follow = (event: PointerEvent) => {
    const matrix = figure.getScreenCTM();
    if (!matrix) return;
    pointer = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    wake();
  };
  const release = () => {
    pointer = null;
    wake();
  };

  surface.addEventListener('pointermove', follow);
  surface.addEventListener('pointerleave', release);
  surface.addEventListener('pointercancel', release);
  surface.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse') release();
  });

  scatter = () => {
    for (const row of rows) {
      // Mostly to the right: to the left is the headline.
      const kick = Math.random() < 0.25 ? -900 * Math.random() : 700 + Math.random() * 3200;
      for (const dash of row) dash.velocity += kick * (0.7 + Math.random() * 0.6);
    }
    wake();
  };
}

export function watchScatterButton() {
  document.addEventListener('click', (event) => {
    if (closest(event, '[data-scatter]')) scatter();
  });
}
