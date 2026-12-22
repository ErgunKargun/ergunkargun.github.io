import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import sharp from 'sharp';
import { extractText, getDocumentProxy, getMeta } from 'unpdf';
import { expect, publishedFiles, readPublished, test } from './support.ts';

/**
 * Nothing private may be published: not on a page, not in a file for download, not in a
 * comment or in the metadata of a picture. These checks read every published file, and
 * the sources, because the repository is public too.
 */
const forbidden: Record<string, RegExp> = {
  'phone number': /\+\s?\d{1,3}[\s.()-]*\d{3}[\s.()-]*\d{3}|(?<![\d.])0?\s?\(?5\d{2}\)?[\s.-]\d{3}[\s.-]\d{2}[\s.-]?\d{2}(?!\d)|\btel:|wa\.me\//i,
  'e-mail address': /[\w.+-]+@[\w-]+\.[a-z]{2,}|mailto:/i,
  'street address': /(?<!\p{L})(mahallesi|mah\.|caddesi|cad\.|sokak|sokağı|sok\.|apartmanı|apt\.|daire|street|avenue|zip code|posta kodu)(?!\p{L})/iu,
  'birth date': /(?<!\p{L})(birth ?date|date of birth|born|doğum)(?!\p{L})/iu,
  'map position': /maps\.(google|app)|google\.[a-z.]+\/maps|(?<!\d)(3[5-9]|4[0-2])\.\d{4,}\s*,\s*(2[5-9]|3\d|4[0-5])\.\d{4,}/i,
  'secret key': /-----BEGIN|AKIA[0-9A-Z]{16}|gh[pousr]_\w{30,}|xox[bap]-\w|(api[_-]?key|secret|passw(or)?d|token)["']?\s*[:=]\s*["'][^"']{8,}/i,
};

function findPrivate(source: string, text: string) {
  return Object.entries(forbidden).flatMap(([what, pattern]) => {
    const match = pattern.exec(text);
    return match ? [`${what} in ${source}: "${match[0]}"`] : [];
  });
}

const pictures = ['.avif', '.ico', '.jpg', '.png', '.webp'];
const fonts = ['.woff2'];

test('no published file contains private information', async () => {
  const found: string[] = [];
  const files = await publishedFiles();
  for (const file of files) {
    const type = extname(file);
    if (pictures.includes(type) || fonts.includes(type)) continue;
    const content = await readPublished(file);
    if (type === '.pdf') {
      const pdf = await getDocumentProxy(new Uint8Array(content));
      const { text } = await extractText(pdf, { mergePages: true });
      found.push(...findPrivate(file, `${text}\n${JSON.stringify(await getMeta(pdf))}`));
    } else {
      found.push(...findPrivate(file, content.toString('utf8')));
    }
  }
  expect(files.length).toBeGreaterThan(20);
  expect(found).toEqual([]);
});

test('published pictures carry no metadata', async () => {
  for (const file of await publishedFiles()) {
    if (!pictures.includes(extname(file)) || extname(file) === '.ico') continue;
    const { exif, xmp, iptc } = await sharp(await readPublished(file)).metadata();
    expect({ file, exif, xmp, iptc }).toEqual({ file, exif: undefined, xmp: undefined, iptc: undefined });
  }
});

test('the sources contain no private information either', async () => {
  const root = join(import.meta.dirname, '..');
  const entries = await readdir(join(root, 'src'), { recursive: true, withFileTypes: true });
  const sources = entries
    .filter((entry) => entry.isFile() && /\.(ts|astro|css|md)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));
  const found: string[] = [];
  for (const file of [...sources, join(root, 'README.md')]) found.push(...findPrivate(file, await readFile(file, 'utf8')));
  expect(sources.length).toBeGreaterThan(30);
  expect(found).toEqual([]);
});

test('the old address of the resume serves the new file', async () => {
  const [old, current] = await Promise.all(['/ergunkargun_cv.pdf', '/resume/Ergun-Kargun-Resume-EN.pdf'].map(readPublished));
  expect(old!.equals(current!)).toBe(true);
});
