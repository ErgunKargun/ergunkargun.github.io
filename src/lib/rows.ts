/**
 * The identity of this site is one idea: a shape made of horizontal rows, like lines
 * of code or messages on a stream. The logo has 7 rows, the favicon 5, the hero
 * figure 41. All of them are drawn from this file.
 */

/** One dash on a row. */
export interface Dash {
  readonly x: number;
  readonly width: number;
}

export interface Row {
  /** Top edge of the dashes on this row. */
  readonly y: number;
  /** Dashes that belong to the E. */
  readonly letter: readonly Dash[];
  /** Dashes that belong to the "<". */
  readonly chevron: readonly Dash[];
}

export interface Drawing {
  readonly width: number;
  readonly height: number;
  /** Height of a dash. */
  readonly thickness: number;
  readonly rows: readonly Row[];
}

/** Draws the monogram on a whole-number grid, so its edges stay sharp at small sizes. */
function monogram(letterWidths: readonly number[], chevron: Dash): Drawing {
  const thickness = 2;
  const pitch = 3;
  const middle = (letterWidths.length - 1) / 2;
  return {
    width: chevron.x + middle * 2 + chevron.width,
    height: letterWidths.length * pitch - 1,
    thickness,
    rows: letterWidths.map((width, index) => ({
      y: index * pitch,
      letter: [{ x: 0, width }],
      chevron: [{ x: chevron.x + Math.abs(index - middle) * 2, width: chevron.width }],
    })),
  };
}

/** The primary logo, 20 × 20 units. */
export const logo = monogram([12, 3, 3, 8, 3, 3, 12], { x: 10, width: 4 });

/** Fewer rows for sizes at which seven would blur together, 15 × 14 units. */
export const compactLogo = monogram([9, 3, 6, 3, 9], { x: 8, width: 3 });

/** Always returns the same sequence for the same seed, so every build draws the same picture. */
export function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/** Breaks a run into pieces of varying length, the way words break up a line. */
function breakIntoWords(run: Dash, random: () => number): Dash[] {
  const gap = 5;
  const shortest = 14;
  const words: Dash[] = [];
  const end = run.x + run.width;
  let x = run.x;
  while (end - x > 2) {
    const wanted = 18 + random() * 70;
    const width = end - x - wanted < shortest ? end - x : wanted;
    words.push({ x: round(x), width: round(width) });
    x += width + gap;
  }
  return words;
}

const round = (value: number) => Math.round(value * 10) / 10;

/** The monogram again, sampled finely enough to become a picture. */
export function heroFigure(): Drawing {
  const count = 41;
  const pitch = 14;
  const thickness = 7;
  const size = count * pitch;
  const random = createRandom(7);

  const rows = Array.from({ length: count }, (_, index): Row => {
    const y = (index + 0.5) / count;
    const fromMiddle = Math.abs(y - 0.5);
    const letterWidth = fromMiddle > 0.35 ? 0.6 : fromMiddle < 0.075 ? 0.4 : 0.15;
    return {
      y: index * pitch + (pitch - thickness) / 2,
      letter: breakIntoWords({ x: 0, width: letterWidth * size }, random),
      chevron: breakIntoWords({ x: (0.5 + fromMiddle * 0.667) * size, width: 0.2 * size }, random),
    };
  });

  return { width: round(1.0335 * size), height: size, thickness, rows };
}
