import { localeCodes } from '../src/i18n/locales.ts';
import { resumeFormats, resumePath } from '../src/lib/paths.ts';
import { expect, notFoundPages, pages, showEverything, test } from './support.ts';

/**
 * Every page at every width the design was made for: nothing wider than the screen,
 * no text or picture cut off, no text on top of other text, and controls large enough
 * for a finger.
 */
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560];

function findProblems() {
  const problems = new Set<string>();
  const screen = document.documentElement.clientWidth;
  const label = (element: Element) =>
    `<${element.tagName.toLowerCase()}> "${element.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)}"`;

  if (document.documentElement.scrollWidth > screen) {
    problems.add(`the page is ${document.documentElement.scrollWidth}px wide`);
  }

  // Where every piece of text is on the page.
  const texts: { element: Element; top: number; bottom: number; left: number; right: number }[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement!;
    if (!walker.currentNode.textContent!.trim() || element.closest('.sr-only, .skip')) continue;
    if (!element.checkVisibility({ visibilityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    const lines = range.getClientRects();
    if (element.matches('.button') && lines.length > 1) problems.add(`label on two lines: ${label(element)}`);
    for (const { top, height, left, right, width } of lines) {
      if (width < 1) continue;
      if (left < -1 || right > screen + 1) problems.add(`outside the screen: ${label(element)}`);
      // The middle of the line: ascenders and descenders may reach into the next one.
      texts.push({ element, top: top + height * 0.3, bottom: top + height * 0.7, left: left + 1, right: right - 1 });
      for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        if (getComputedStyle(parent).overflowX === 'visible') continue;
        const frame = parent.getBoundingClientRect();
        if (left < frame.left - 1 || right > frame.right + 1) problems.add(`cut off: ${label(element)}`);
      }
    }
  }

  texts.sort((a, b) => a.top - b.top);
  texts.forEach((a, index) => {
    for (let next = index + 1; next < texts.length && texts[next]!.top < a.bottom; next++) {
      const b = texts[next]!;
      if (a.element === b.element || b.left >= a.right || b.right <= a.left) continue;
      problems.add(`overlap: ${label(a.element)} and ${label(b.element)}`);
    }
  });

  // Links inside a line of text are as high as the text; everything else is a control.
  for (const control of document.querySelectorAll('a, button, summary, label')) {
    if (!control.checkVisibility({ visibilityProperty: true }) || control.closest('article, .skip, [aria-hidden]')) continue;
    const { width, height } = control.getBoundingClientRect();
    if (width < 38 || height < 43.5) problems.add(`small target (${width.toFixed()}×${height.toFixed()}): ${label(control)}`);
  }

  for (const image of document.images) {
    if (image.checkVisibility() && image.naturalWidth === 0) problems.add(`missing picture: ${image.src}`);
  }

  // The "<" beside the contact details runs off the edge on purpose; these must not.
  for (const picture of document.querySelectorAll('img, .logo')) {
    if (!picture.checkVisibility({ visibilityProperty: true })) continue;
    const { left, right } = picture.getBoundingClientRect();
    if (left < -1 || right > screen + 1) problems.add(`outside the screen: ${picture.outerHTML.slice(0, 60)}`);
  }
  return [...problems];
}

test.use({ expectedErrors: [/404/], contextOptions: { reducedMotion: 'reduce' } });

for (const width of widths) {
  for (const { name, path } of [...pages, ...notFoundPages]) {
    test(`${width} px: ${name}`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 768 ? 760 : 900 });
      await page.goto(path);
      await showEverything(page);
      expect(await page.evaluate(findProblems)).toEqual([]);
    });
  }
}

for (const { locale, name } of pages.filter(({ locale, path }) => path === resumePath(locale))) {
  test(`${name}: no address is left alone on a second line`, async ({ page }) => {
    await page.goto(resumePath(locale));
    await page.evaluate(() => document.fonts.ready);
    for (const width of [...widths, 639, 640, 820, 959, 960]) {
      await page.setViewportSize({ width, height: 900 });
      const { rows, lines } = await page.locator('.links').evaluate((list) => {
        const tops = [...list.children].map((item) => Math.round(item.getBoundingClientRect().top));
        return {
          rows: [...new Set(tops)].map((top) => tops.filter((other) => other === top).length),
          lines: Math.round(list.clientHeight / parseFloat(getComputedStyle(list).lineHeight)),
        };
      });
      expect(new Set(rows).size, `${width} px: ${rows.join(' + ')}`).toBe(1);
      expect(lines, `${width} px: lines of text in ${rows.length} rows`).toBe(rows.length);
    }
  });
}

for (const width of [320, 390, 768, 1280]) {
  for (const { name, path } of pages) {
    test(`${width} px: the menus of ${name} open on the screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.goto(path);
      const files = page.locator('main details ul');
      await page.locator('main summary').click();
      await expect(files).toBeInViewport({ ratio: 0.99 });
      await expect(files.getByRole('link')).toHaveCount(localeCodes.length * resumeFormats.length);

      const menuButton = page.locator('[popovertarget="menu"]');
      if (await menuButton.isHidden()) return;
      await menuButton.click();
      await page.locator('#menu summary').click();
      await expect(page.locator('#menu details ul')).toBeInViewport({ ratio: 0.99 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}
