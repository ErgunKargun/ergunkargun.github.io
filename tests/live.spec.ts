import { getUi } from '../src/i18n/index.ts';
import { localeCodes } from '../src/i18n/locales.ts';
import { resumeFilePath, resumeFormats } from '../src/lib/paths.ts';
import { expect, languageLink, notFoundPages, pages, showEverything, test } from './support.ts';

/**
 * A short round through the site. After a deployment it runs against the real address:
 *
 *   SITE_URL=https://ergunkargun.github.io npx playwright test tests/live.spec.ts
 */

for (const { name, path, locale } of pages) {
  test(`${name} opens, also after a reload`, async ({ page }) => {
    for (const visit of [() => page.goto(path), () => page.reload()]) {
      expect((await visit())!.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('h1')).toBeVisible();
    }
    await showEverything(page);
  });
}

test.describe('unknown addresses', () => {
  test.use({ expectedErrors: [/404/] });

  for (const { name, path, locale } of notFoundPages) {
    test(`${name}: the site’s own page answers`, async ({ page }) => {
      expect((await page.goto(path))!.status()).toBe(404);
      await expect(page.locator('h1:visible')).toHaveText(getUi(locale).notFound.title);
      await page.locator('a.button:visible').click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/$`));
    });
  }
});

for (const locale of localeCodes) {
  for (const format of resumeFormats) {
    const path = resumeFilePath(locale, format);
    test(`${path} can be downloaded`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain(format === 'pdf' ? 'application/pdf' : 'text/markdown');
      const body = await response.body();
      if (format === 'pdf') expect(body.subarray(0, 5).toString()).toBe('%PDF-');
      else expect(body.toString('utf8')).toMatch(/^# Ergün Kargün\n/);
    });
  }
}

test('files for browsers and search engines are there', async ({ request }) => {
  const files = ['/robots.txt', '/sitemap.xml', '/site.webmanifest', '/favicon.ico', '/favicon.svg'];
  files.push('/apple-touch-icon.png', '/icon-192.png', '/icon-512.png', '/ergunkargun_cv.pdf');
  files.push(...localeCodes.map((locale) => `/social-${locale}.png`));
  for (const file of files) expect((await request.get(file)).status(), file).toBe(200);
});

test('a returning visitor gets the language and the theme of the last visit', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await languageLink(page, 'tr').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await page.locator('[data-theme-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.goto('/');
  await expect(page).toHaveURL(/\/tr\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

for (const locale of localeCodes) {
  test(`${locale} Satır links to local plans and source code`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    const card = page.locator('#projects article').filter({ has: page.getByRole('heading', { name: 'Satır' }) });
    await expect(card.getByRole('link', { name: getUi(locale).projects.subscribe })).toHaveAttribute(
      'href', `https://line-server.ergunkargun.workers.dev/${locale}`,
    );
    await expect(card.getByRole('link', { name: getUi(locale).projects.source })).toHaveAttribute(
      'href', 'https://github.com/ErgunKargun/line',
    );
    await expect(card).toContainText(locale === 'tr' ? 'yazıları özetleyebilir' : 'summarize articles');
  });
}
