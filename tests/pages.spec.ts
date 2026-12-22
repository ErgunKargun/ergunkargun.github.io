import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { getUi } from '../src/i18n/index.ts';
import { localeCodes } from '../src/i18n/locales.ts';
import { expect, notFoundPages, pages, showEverything, test, textValues } from './support.ts';

/** Every page in both languages and both themes: loads cleanly, is translated, is accessible. */

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  const summary = violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(' | ')}`);
  expect(summary).toEqual([]);
}

test.use({ expectedErrors: [/404/] });

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    // With less motion nothing is faded out, so every contrast can be measured.
    test.use({ colorScheme: theme, contextOptions: { reducedMotion: 'reduce' } });

    for (const { name, path, locale } of [...pages, ...notFoundPages]) {
      test(`${name} is complete and accessible`, async ({ page }) => {
        await page.goto(path);
        await showEverything(page);
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        await expect(page.locator('h1:visible')).toHaveCount(1);
        await expectAccessible(page);
      });
    }

    for (const locale of localeCodes) {
      test(`${locale} menus are accessible when open`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(`/${locale}/`);
        await page.locator('.hero summary').click();
        await expectAccessible(page);
        await page.locator('[popovertarget="menu"]').click();
        await page.locator('#menu summary').click();
        await expectAccessible(page);
      });
    }
  });
}

for (const { name, path, locale } of [...pages, ...notFoundPages]) {
  test(`${name} shows no text in another language`, async ({ page }) => {
    await page.goto(path);
    const shown = await page.evaluate(() => {
      const texts = [document.title];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const parent = walker.currentNode.parentElement!;
        // Names of languages are written in their own language, and marked as such.
        const foreign = parent.closest('[lang]') !== document.documentElement && parent.closest('span[lang], [hidden]');
        if (!foreign && !['SCRIPT', 'STYLE'].includes(parent.tagName)) texts.push(walker.currentNode.textContent!);
      }
      for (const element of document.querySelectorAll('body *:not([hidden] *)')) {
        for (const name of ['aria-label', 'title', 'alt', 'content']) texts.push(element.getAttribute(name) ?? '');
      }
      for (const meta of document.querySelectorAll('meta[content]')) texts.push(meta.getAttribute('content')!);
      return texts.map((text) => text.replace(/\s+/g, ' ').trim()).filter(Boolean);
    });

    const own = new Set(textValues(getUi(locale)));
    const others = new Set(
      localeCodes
        .filter((other) => other !== locale)
        .flatMap((other) => textValues(getUi(other)))
        .filter((text) => !own.has(text)),
    );
    expect(shown.length).toBeGreaterThan(3);
    expect(shown.filter((text) => others.has(text))).toEqual([]);
  });
}
