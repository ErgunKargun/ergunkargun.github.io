import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { expect, test as base, type Locator, type Page } from '@playwright/test';
import { localeCodes, type Locale } from '../src/i18n/locales.ts';
import { homePath, resumePath } from '../src/lib/paths.ts';

export { expect };

const dist = join(import.meta.dirname, '../dist');

/** The pages a visitor can open, in every language. */
export const pages = localeCodes.flatMap((locale) => [
  { locale, name: `${locale} home`, path: homePath(locale) },
  { locale, name: `${locale} resume`, path: resumePath(locale) },
]);

export const notFoundPages = localeCodes.map((locale) => ({
  locale,
  name: `${locale} not found`,
  path: `/${locale}/no-such-page/`,
}));

/** Every published file as a path on the site, for example "/en/index.html". */
export async function publishedFiles() {
  const entries = await readdir(dist, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => `/${relative(dist, join(entry.parentPath, entry.name)).split(sep).join('/')}`)
    .sort();
}

export const readPublished = (path: string) => readFile(join(dist, path));

/** All text values in a nested object, such as the interface texts of one language. */
export function textValues(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value === 'object' && value !== null) return Object.values(value).flatMap(textValues);
  return [];
}

/**
 * The test function used by all browser tests. It also watches the console and the
 * network, and fails the test when anything went wrong there.
 */
export const test = base.extend<{ expectedErrors: RegExp[]; watcher: void }>({
  expectedErrors: [[], { option: true }],
  watcher: [
    async ({ page, expectedErrors }, use) => {
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(`script error: ${error.message}`));
      page.on('console', (message) => {
        if (['error', 'warning'].includes(message.type())) problems.push(`console: ${message.text()}`);
      });
      page.on('response', (response) => {
        if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
      });
      await use();
      const unexpected = problems.filter((problem) => !expectedErrors.some((expected) => expected.test(problem)));
      expect(unexpected, 'errors in the console or on the network').toEqual([]);
    },
    { auto: true },
  ],
});

/** Loads every lazy picture and shows every part that waits for its turn to fade in. */
export async function showEverything(page: Page) {
  await page.evaluate(async () => {
    for (const part of document.querySelectorAll<HTMLElement>('[data-reveal]')) part.dataset['reveal'] = '';
    const images = [...document.images];
    for (const image of images) image.loading = 'eager';
    await Promise.all(images.map((image) => image.decode()));
    await document.fonts.ready;
  });
}

export const languageLink = (page: Page, locale: Locale) => page.locator(`header a[data-language="${locale}"]`);

/**
 * Clicks where the element is on the screen now. `locator.click()` scrolls the page
 * first, which a visitor who clicks something in the sticky header does not do.
 */
export async function clickInPlace(page: Page, target: Locator) {
  const { x, y, width, height } = (await target.boundingBox())!;
  await page.mouse.click(x + width / 2, y + height / 2);
}
