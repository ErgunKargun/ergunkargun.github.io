import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { compactLogo, logo, type Drawing } from '../src/lib/rows.ts';
import { colors, toRectangles } from './draw.ts';

/**
 * Writes the logo files and icons to `public/`. They are committed, so this only has to
 * run after a change to the logo or its colours: npm run brand
 */

const output = join(import.meta.dirname, '../public');
const write = (file: string, content: string | Buffer) => writeFile(join(output, file), content);

interface Look {
  letter: string;
  chevron: string;
  background?: string;
}

const onLight: Look = { letter: colors.ink, chevron: colors.clay };
const onDark: Look = { letter: colors.cream, chevron: colors.apricot };

/** The drawing alone, cut to its edges. */
const mark = (drawing: Drawing, look: Look) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${drawing.width} ${drawing.height}">${toRectangles(
    drawing,
    `fill="${look.letter}"`,
    `fill="${look.chevron}"`,
  )}</svg>\n`;

/** The drawing centred on a square of `canvas` units, for icons. */
const icon = (drawing: Drawing, canvas: number, look: Look, style = '') => {
  const x = (canvas - drawing.width) / 2;
  const y = (canvas - drawing.height) / 2;
  const ground = look.background ? `<path fill="${look.background}" d="M0 0h${canvas}v${canvas}H0z"/>` : '';
  const drawn = style
    ? `<style>${style}</style>${toRectangles(drawing, 'class="e"', 'class="c"')}`
    : toRectangles(drawing, `fill="${look.letter}"`, `fill="${look.chevron}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-x} ${-y} ${canvas} ${canvas}">${ground.replace(
    'M0 0',
    `M${-x} ${-y}`,
  ).replace(`H0z`, `h-${canvas}z`)}${drawn}</svg>\n`;
};

const png = (svg: string, size: number) =>
  sharp(Buffer.from(svg), { density: 1200 }).resize(size, size, { kernel: 'nearest' }).png({ compressionLevel: 9 }).toBuffer();

/** An .ico file is a short table of contents followed by ordinary PNG images. */
function toIco(images: { size: number; data: Buffer }[]) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + 16 * index;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

await mkdir(join(output, 'brand'), { recursive: true });

await write('brand/logo-light.svg', mark(logo, onLight));
await write('brand/logo-dark.svg', mark(logo, onDark));
await write('brand/logo-compact-light.svg', mark(compactLogo, onLight));
await write('brand/logo-compact-dark.svg', mark(compactLogo, onDark));

// Browsers that support SVG icons get one that follows the system theme.
await write(
  'favicon.svg',
  icon(
    compactLogo,
    16,
    onLight,
    `.e{fill:${onLight.letter}}.c{fill:${onLight.chevron}}@media(prefers-color-scheme:dark){.e{fill:${onDark.letter}}.c{fill:${onDark.chevron}}}`,
  ),
);

// The others may show it on any background, so it brings its own.
const tile: Look = { ...onLight, background: colors.paper };
await write(
  'favicon.ico',
  toIco(await Promise.all([16, 32].map(async (size) => ({ size, data: await png(icon(compactLogo, 16, tile), size) })))),
);
await write('apple-touch-icon.png', await png(icon(logo, 30, tile), 180));
await write('icon-192.png', await png(icon(logo, 32, tile), 192));
await write('icon-512.png', await png(icon(logo, 32, tile), 512));

console.log('Logo files and icons written to public/.');
