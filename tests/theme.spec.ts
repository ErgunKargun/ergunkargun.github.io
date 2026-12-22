import { clickInPlace, expect, languageLink, pages, readPublished, test } from './support.ts';

const paper = 'rgb(248, 246, 240)';
const night = 'rgb(25, 25, 24)';

const background = 'html';
const toggle = '[data-theme-toggle]';

for (const [system, own, other] of [
  ['light', paper, night],
  ['dark', night, paper],
] as const) {
  test.describe(`system set to ${system}`, () => {
    test.use({ colorScheme: system });

    test('follows the system until a theme is chosen', async ({ page }) => {
      await page.goto('/en/');
      await expect(page.locator(background)).toHaveCSS('background-color', own);

      await page.emulateMedia({ colorScheme: system === 'light' ? 'dark' : 'light' });
      await expect(page.locator(background)).toHaveCSS('background-color', other);
    });

    test('keeps the chosen theme after a reload, on other pages and in the other language', async ({ page }) => {
      await page.goto('/en/');
      await page.locator(toggle).click();
      await expect(page.locator(background)).toHaveCSS('background-color', other);

      await page.reload();
      await expect(page.locator(background)).toHaveCSS('background-color', other);

      await languageLink(page, 'tr').click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
      await expect(page.locator(background)).toHaveCSS('background-color', other);

      await page.goto('/tr/ozgecmis/');
      await expect(page.locator(background)).toHaveCSS('background-color', other);
    });
  });
}

test('the saved theme is in place before the page is drawn', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'dark');
    // Notes the theme at the moment the parser reaches <body>. Nothing is painted earlier.
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      Object.assign(window, { themeAtBody: document.documentElement.dataset['theme'] });
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('/en/');
  expect(await page.evaluate(() => Reflect.get(window, 'themeAtBody'))).toBe('dark');
});

test('the button says what it will do, and announces what it did', async ({ page }) => {
  await page.goto('/tr/');
  const button = page.locator(toggle);
  await expect(button).toHaveAccessibleName('Koyu temaya geç');

  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAccessibleName('Açık temaya geç');
  await expect(page.locator('#status')).toHaveText('Koyu tema etkin.');
  await expect(button).toBeFocused();
  await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute('content', night);
});

test('a quick second click switches back', async ({ page }) => {
  await page.goto('/en/');
  await clickInPlace(page, page.locator(toggle));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await clickInPlace(page, page.locator(toggle));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator(background)).toHaveCSS('background-color', paper);
});

test('works when the browser blocks storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await page.locator(toggle).click();
  await expect(page.locator(background)).toHaveCSS('background-color', night);
  await languageLink(page, 'tr').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
});

test('the styles are translated for browsers that are a few years old', async () => {
  for (const { path } of pages) {
    const html = (await readPublished(`${path}index.html`)).toString('utf8');
    // Set by `cssTarget` in astro.config.mjs. Without it an older browser shows no colours.
    expect(html).toContain('prefers-color-scheme:dark');
    expect(html).not.toMatch(/light-dark\(|\(width ?[<>]=/);
  }
});
