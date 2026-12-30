import { profile, projects } from '../src/data/facts.ts';
import { getUi } from '../src/i18n/index.ts';
import { localeCodes, locales } from '../src/i18n/locales.ts';
import { resumeFileName, resumePath } from '../src/lib/paths.ts';
import { expect, languageLink, test } from './support.ts';

const sections = ['about', 'experience', 'skills', 'projects', 'resume', 'contact'] as const;

/** The only addresses outside this site that a page may link to. */
const external: string[] = Object.values(profile.links);
for (const project of projects) if ('repository' in project) external.push(project.repository);

for (const locale of localeCodes) {
  test(`${locale}: the navigation leads to every section and marks it`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    for (const id of sections) {
      const link = page.locator('header nav').getByRole('link', { name: getUi(locale).nav[id], exact: true });
      await link.click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(link).toHaveAttribute('aria-current', 'true');
      await expect(page.locator(`#${id} h2`).first()).toBeInViewport();
    }
  });

  test(`${locale}: the navigation of the resume page leads back to the sections`, async ({ page }) => {
    await page.goto(resumePath(locale));
    await page.locator('header nav').getByRole('link', { name: getUi(locale).nav.projects, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/#projects$`));
    await expect(page.locator('#projects h2')).toBeInViewport();
  });

  test(`${locale}: external links open safely in a new tab`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    const allowed = [...external, `https://line-server.ergunkargun.workers.dev/${locale}`];
    const targets = await page.locator('a[href^="http"]').evaluateAll((links) =>
      (links as HTMLAnchorElement[]).map(({ href, target, rel, textContent }) => ({ href, target, rel, textContent })),
    );
    expect(targets.length).toBeGreaterThan(5);
    for (const { href, target, rel, textContent } of targets) {
      expect(target, href).toBe('_blank');
      expect(rel, href).toContain('noopener');
      expect(textContent, href).toContain(getUi(locale).controls.newTab);
      expect(allowed).toContain(href);
    }
    for (const part of ['.hero', '#contact', 'footer', '#menu']) {
      await expect(page.locator(`${part} a[href="${profile.links.linkedin}"]`)).toHaveCount(1);
    }
    await expect(page.locator(`footer a[href="${profile.links.github}"]`)).toBeVisible();
  });
}

test('the keyboard reaches the content directly, and everything shows its focus', async ({ page, browserName }) => {
  await page.goto('/en/');
  // Safari skips links with Tab unless a system setting is on; Option+Tab reaches them.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.keyboard.press(tab);
  const skip = page.locator('.skip');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();

  for (let step = 0; step < 12; step++) {
    await page.keyboard.press(tab);
    const focus = await page.evaluate(() => {
      const element = document.activeElement!;
      const style = getComputedStyle(element);
      const { width, height } = element.getBoundingClientRect();
      return { name: element.textContent, outline: `${style.outlineStyle} ${style.outlineWidth}`, seen: width * height > 0 };
    });
    expect(focus, `stop ${step}: ${focus.name}`).toMatchObject({ outline: 'solid 2px', seen: true });
  }
});

test('the way back to the top', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('footer').getByRole('link', { name: 'Back to top' }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test.describe('download menu', () => {
  test('offers every file, and closes with Escape or a click elsewhere', async ({ page }) => {
    await page.goto('/en/');
    const menu = page.locator('.hero details');
    const button = menu.locator('summary');

    await button.focus();
    await page.keyboard.press('Enter');
    await expect(menu.getByRole('link')).toHaveText(
      localeCodes.flatMap((code) => ['PDF', 'Markdown'].map((format) => new RegExp(`${locales[code].name}\\s*—\\s*${format}`))),
    );
    await page.keyboard.press('Escape');
    await expect(menu).not.toHaveAttribute('open');
    await expect(button).toBeFocused();

    await button.click();
    await expect(menu).toHaveAttribute('open');
    await page.locator('.hero .lead').click();
    await expect(menu).not.toHaveAttribute('open');
  });

  for (const locale of localeCodes) {
    test(`${locale}: the main button downloads the PDF in the language of the page`, async ({ page }) => {
      await page.goto(`/${locale}/`);
      const download = page.waitForEvent('download');
      await page.locator('.hero').getByRole('link', { name: getUi(locale).hero.download }).click();
      expect((await download).suggestedFilename()).toBe(resumeFileName(locale, 'pdf'));
    });
  }

  test('the other language can be downloaded without changing the page', async ({ page }) => {
    await page.goto('/en/');
    await page.locator('.hero summary').click();
    const download = page.waitForEvent('download');
    await page.locator('.hero details a[href$="CV-TR.md"]').click();
    expect((await download).suggestedFilename()).toBe('Ergun-Kargun-CV-TR.md');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.hero details')).not.toHaveAttribute('open');
  });
});

test('the resume section shows the files of the chosen language only', async ({ page }) => {
  await page.goto('/en/');
  const section = page.locator('#resume');
  await expect(section.locator('a[href$="Resume-EN.pdf"]')).toBeVisible();
  await expect(section.locator('a[href$="CV-TR.pdf"]')).toBeHidden();

  await section.getByRole('radio', { name: 'English' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(section.locator('a[href$="CV-TR.pdf"]')).toBeVisible();
  await expect(section.locator('a[href$="CV-TR.md"]')).toBeVisible();
  await expect(section.locator('a.view[href="/tr/ozgecmis/"]')).toBeVisible();
  await expect(section.locator('a[href$="Resume-EN.pdf"]')).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('the menu opens, leads to a section and closes', async ({ page }) => {
    await page.goto('/tr/');
    const { nav } = getUi('tr');
    const button = page.locator('[popovertarget="menu"]');
    const menu = page.locator('#menu');
    await expect(button).toHaveAccessibleName(nav.openMenu);
    await expect(page.locator('header nav')).toBeHidden();

    await button.click();
    await expect(menu).toBeVisible();
    await expect(button).toHaveAccessibleName(nav.closeMenu);
    await menu.getByRole('link', { name: nav.experience, exact: true }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#experience$/);
    await expect(page.locator('#experience h2')).toBeInViewport();

    await button.click();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
    await expect(button).toHaveAccessibleName(nav.openMenu);
  });

  test('the language can be changed while the menu is open', async ({ page }) => {
    await page.goto('/en/');
    await page.locator('[popovertarget="menu"]').click();
    await languageLink(page, 'tr').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    await page.locator('[popovertarget="menu"]').click();
    await expect(page.locator('#menu').getByRole('link', { name: 'Yetkinlikler' })).toBeVisible();
  });
});

test.describe('hero drawing', () => {
  const moved = '[data-figure] path[style*="translateX"]';

  test('gives way to the pointer and returns to rest', async ({ page }) => {
    await page.goto('/en/');
    await page.locator('[data-figure]').hover();
    await expect(page.locator(moved).first()).toBeAttached();
    await page.mouse.move(2, 2);
    await expect(page.locator(moved)).toHaveCount(0, { timeout: 10_000 });
  });

  test('scatters on request and comes back', async ({ page }) => {
    await page.goto('/en/');
    await page.locator('[data-scatter]').focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => page.locator(moved).count()).toBeGreaterThan(100);
    await expect(page.locator(moved)).toHaveCount(0, { timeout: 10_000 });
  });

  test.describe('with less motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('nothing on the page moves', async ({ page }) => {
      await page.goto('/en/');
      await expect(page.locator('[data-scatter]')).toBeHidden();
      await page.locator('[data-figure]').hover();
      await expect(page.locator(moved)).toHaveCount(0);
      await expect(page.locator('[data-reveal="wait"]')).toHaveCount(0);
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    });
  });
});
