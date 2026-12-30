import type { ProjectId } from '../data/facts.ts';

/**
 * Small pictures for the projects, made of the same rows as the logo. Each function
 * answers one question: which stretches of the row at height `y` are filled?
 *
 * Coordinates: the picture is 4 wide and 3 high, with (0, 0) in its centre.
 */

export type Tone = 'faint' | 'ink' | 'accent';
export interface Stretch {
  readonly from: number;
  readonly to: number;
  readonly tone: Tone;
}
type Shape = (y: number, row: number) => Stretch[];

/** Half the width of a circle at height `y`, or 0 outside it. */
const circle = (radius: number, y: number) => Math.sqrt(Math.max(0, radius ** 2 - y ** 2));

/** A store, the radius around it, and a courier whose track turns solid inside it. */
const geofence: Shape = (y, row) => {
  const radius = circle(1.2, y);
  const store = circle(0.36, y);
  const stretches: Stretch[] = [];
  if (radius > 0.1) stretches.push({ from: -radius, to: radius, tone: 'faint' });
  if (store > 0.05) stretches.push({ from: -store, to: store, tone: 'ink' });
  // The courier comes in from the upper right, one dash per row.
  const track = 1.86 - row * 0.105;
  if (row >= 1 && row <= 13) stretches.push({ from: track - 0.19, to: track, tone: 'accent' });
  return stretches;
};

/** An isometric cube: the top faint, one side dark, the other in the accent colour. */
const cube: Shape = (y) => {
  const size = 1.22;
  const halfWidth = size * Math.cos(Math.PI / 6);
  const slope = Math.tan(Math.PI / 6);
  const gap = 0.05;
  const stretches: Stretch[] = [];
  // Top face: a flat diamond from -size to 0.
  const top = (size / 2 - Math.abs(y + size / 2)) / slope;
  if (top > 0.04) stretches.push({ from: -top, to: top, tone: 'faint' });
  // Side faces: below the diamond, narrowing again at the bottom.
  const inner = y < 0 ? -y / slope : 0;
  const outer = y > size / 2 ? (size - y) / slope : halfWidth;
  if (y > -size / 2 && outer - inner > 0.06) {
    stretches.push({ from: -outer, to: -inner - gap, tone: 'ink' });
    stretches.push({ from: inner + gap, to: outer, tone: 'accent' });
  }
  return stretches;
};

/** The same text twice, side by side, with lines of slightly different length. */
const twoTexts: Shape = (_, row) => {
  const lines: Record<number, [number, number, Tone]> = {
    3: [0.62, 0.8, 'accent'],
    4: [0.62, 0.8, 'accent'],
    7: [1.3, 1.22, 'ink'],
    8: [1.16, 1.3, 'ink'],
    9: [1.27, 1.19, 'ink'],
    10: [1.22, 1.28, 'ink'],
    11: [0.7, 0.94, 'ink'],
    14: [1.24, 1.3, 'faint'],
    15: [1.3, 1.18, 'faint'],
    16: [1.12, 1.27, 'faint'],
    17: [1.28, 1.22, 'faint'],
    18: [1.2, 1.3, 'faint'],
    19: [0.46, 0.66, 'faint'],
    21: [1.3, 1.24, 'faint'],
    22: [1.18, 1.29, 'faint'],
    23: [0.84, 0.98, 'faint'],
  };
  const line = lines[row];
  if (!line) return [];
  const [left, right, tone] = line;
  return [
    { from: -1.5, to: -1.5 + left, tone },
    { from: 0.18, to: 0.18 + right, tone },
  ];
};

// The pages of an open notebook curve down towards the spine.
const notebook: Shape = (y) => {
  const pages: Stretch[] = [];
  for (const side of [-1, 1]) {
    const depth = Math.max(0, Math.abs(y) - 0.75);
    const inset = 1.65 * Math.sqrt(Math.min(1, depth / 0.4));
    const inner = 0.06 + (y < 0 ? inset : 0);
    const outer = 1.7 - (y > 0 ? inset : 0);
    if (outer > inner) {
      pages.push(side < 0
        ? { from: -outer, to: -inner, tone: 'ink' }
        : { from: inner, to: outer, tone: 'accent' });
    }
  }
  return pages;
};

export const emblems: Record<ProjectId, Shape> = {
  satir: notebook,
  courierTracker: geofence,
  solutionCube: cube,
  website: twoTexts,
};

export const emblemRows = 27;

/** Samples a shape into rows. Units: the picture is 400 × 300. */
export function drawEmblem(id: ProjectId) {
  const pitch = 300 / emblemRows;
  return Array.from({ length: emblemRows }, (_, row) => ({
    y: (row + 0.5) * pitch,
    stretches: emblems[id]((row + 0.5) * (3 / emblemRows) - 1.5, row).map((stretch) => ({
      x: Math.round((stretch.from + 2) * 100),
      width: Math.round((stretch.to - stretch.from) * 100),
      tone: stretch.tone,
    })),
  }));
}
