import { getUi } from '../src/i18n/index.ts';
import { clickInPlace, expect, languageLink, test } from './support.ts';

/** The section under the header and how far the reader is through it, from 0 to 1. */
const readingPosition = () => {
  const line = document.querySelector('header')!.offsetHeight;
  const section = [...document.querySelectorAll('main section[id]')].findLast(
    (item) => item.getBoundingClientRect().top <= line + 1,
  )!;
  const { top, height } = section.getBoundingClientRect();
  return { id: section.id, progress: (line - top) / height };
};

test.describe('switching', () => {
  test('changes everything in place, without loading a page', async ({ page }) => {
    await page.goto('/en/');
    await page.evaluate(() => Object.assign(window, { sameDocument: true }));
    await languageLink(page, 'tr').click();

    await expect(page).toHaveURL(/\/tr\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    await expect(page).toHaveTitle(getUi('tr').meta.title);
    await expect(page.locator('h1')).toHaveText(getUi('tr').hero.greeting);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', getUi('tr').meta.description);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/tr\/$/);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'tr_TR');
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
    await expect(page.locator('#status')).toHaveText(getUi('tr').controls.languageChanged);
    await expect(languageLink(page, 'tr')).toHaveAttribute('aria-current', 'true');
    await expect(languageLink(page, 'tr')).toBeFocused();
    expect(await page.evaluate(() => Reflect.get(window, 'sameDocument'))).toBe(true);
  });

  test('works from the keyboard, back and forth', async ({ page }) => {
    await page.goto('/en/');
    await languageLink(page, 'tr').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    await languageLink(page, 'en').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toHaveText(getUi('en').hero.greeting);
  });

  for (const width of [390, 1280]) {
    test(`keeps the reader at the same place (${width} px wide)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/en/');
      for (const id of ['about', 'experience', 'ai', 'skills', 'projects', 'resume']) {
        await page.evaluate((id) => {
          const section = document.getElementById(id)!;
          const top = section.getBoundingClientRect().top + scrollY + section.offsetHeight * 0.4;
          scrollTo({ top, behavior: 'instant' });
        }, id);
        const before = await page.evaluate(readingPosition);
        const next = (await page.locator('html').getAttribute('lang')) === 'en' ? 'tr' : 'en';
        await clickInPlace(page, languageLink(page, next));
        await expect(page.locator('html')).toHaveAttribute('lang', next);
        const after = await page.evaluate(readingPosition);
        expect(after.id).toBe(before.id);
        expect(Math.abs(after.progress - before.progress)).toBeLessThan(0.01);
      }
    });
  }

  test('keeps the section in the address', async ({ page }) => {
    await page.goto('/en/#skills');
    await languageLink(page, 'tr').click();
    await expect(page).toHaveURL(/\/tr\/#skills$/);
  });

  test('leads to the same page in the other language', async ({ page }) => {
    await page.goto('/en/resume/');
    await languageLink(page, 'tr').click();
    await expect(page).toHaveURL(/\/tr\/ozgecmis\/$/);
    await expect(page).toHaveTitle(getUi('tr').meta.resumeTitle);
  });

  test('leaves everything on the page working', async ({ page }) => {
    await page.goto('/en/');
    await languageLink(page, 'tr').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');

    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.locator('.hero summary').click();
    await expect(page.locator('.hero details ul')).toBeVisible();
    await page.keyboard.press('Escape');

    await page.locator('[data-scatter]').click();
    await expect(page.locator('[data-figure] path[style*="translateX"]').first()).toBeAttached();

    await page.locator('header').getByRole('link', { name: 'Projeler' }).click();
    await expect(page.locator('header nav a[aria-current]')).toHaveText('Projeler');
  });

  test.describe('when the other page cannot be fetched', () => {
    test.use({ expectedErrors: [/ERR_FAILED|Failed to load|NetworkError|access control/i] });

    test('the browser follows the ordinary link', async ({ page }) => {
      await page.route('**/tr/', (route) =>
        route.request().resourceType() === 'fetch' ? route.abort() : route.continue(),
      );
      await page.goto('/en/');
      await languageLink(page, 'tr').click();
      await expect(page).toHaveURL(/\/tr\/$/);
      await expect(page).toHaveTitle(getUi('tr').meta.title);
    });
  });
});

test.describe('addresses', () => {
  test('the root shows English to a new visitor', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/:\d+\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('the root remembers the language of the last visit', async ({ page }) => {
    await page.goto('/en/');
    await languageLink(page, 'tr').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');

    await page.goto('/#projects');
    await expect(page).toHaveURL(/\/tr\/#projects$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');

    await languageLink(page, 'en').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('a language address wins over the saved language, also after a reload', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('language', 'tr'));
    await page.goto('/en/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveURL(/\/en\/$/);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the site is complete and the switcher is a pair of links', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('#contact h2')).toBeVisible();
    await expect(page.locator('[data-theme-toggle]')).toBeHidden();
    await languageLink(page, 'tr').click();
    await expect(page).toHaveURL(/\/tr\/$/);
    await expect(page.locator('h1')).toHaveText(getUi('tr').hero.greeting);
  });
});
