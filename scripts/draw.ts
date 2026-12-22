import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Drawing } from '../src/lib/rows.ts';

/** Colours of the identity, for files that cannot use the CSS tokens. */
export const colors = {
  paper: '#f8f6f0',
  ink: '#242320',
  clay: '#c96442',
  line: '#e0d8cb',
  soft: '#68645d',
  night: '#191918',
  cream: '#f5f1e8',
  apricot: '#e58b6a',
} as const;

/** Draws rows as SVG rectangles. */
export const toRectangles = (drawing: Drawing, letter: string, chevron: string) => {
  const draw = (part: 'letter' | 'chevron') =>
    drawing.rows
      .flatMap((row) =>
        row[part].map((dash) => `<path d="M${dash.x} ${row.y}h${dash.width}v${drawing.thickness}h-${dash.width}z"/>`),
      )
      .join('');
  return `<g ${letter}>${draw('letter')}</g><g ${chevron}>${draw('chevron')}</g>`;
};

/** A font of the site as a data address, for pages that are rendered without a server. */
export async function fontFace(family: string, file: string, weight = '400') {
  const data = await readFile(join(import.meta.dirname, '../src/assets/fonts', file), 'base64');
  return `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${data})}`;
}
