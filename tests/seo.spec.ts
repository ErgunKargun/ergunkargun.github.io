import { extname } from 'node:path';
import sharp from 'sharp';
import { profile } from '../src/data/facts.ts';
import { defaultLocale, localeCodes, locales } from '../src/i18n/locales.ts';
import { expect, pages, publishedFiles, readPublished, test } from './support.ts';

const site = 'https://ergunkargun.github.io';

for (const { name, path, locale } of pages) {
  test(`${name}: title, description, languages and sharing`, async ({ page }) => {
    await page.goto(path);
    const attribute = (selector: string, name = 'content') => page.locator(selector).getAttribute(name);
    const twin = pages.filter((other) => other.name.split(' ')[1] === name.split(' ')[1]);

    const title = await page.title();
    expect(title).toContain(profile.name);
    expect(title.length).toBeLessThanOrEqual(65);
    const description = (await attribute('meta[name="description"]'))!;
    expect(description.length).toBeGreaterThan(100);
    expect(description.length).toBeLessThanOrEqual(160);

    expect(await attribute('link[rel="canonical"]', 'href')).toBe(site + path);
    for (const other of twin) {
      expect(await attribute(`link[hreflang="${other.locale}"]`, 'href')).toBe(site + other.path);
    }
    const fallback = twin.find((other) => other.locale === defaultLocale)!;
    expect(await attribute('link[hreflang="x-default"]', 'href')).toBe(site + fallback.path);

    expect(await attribute('meta[property="og:title"]')).toBe(title);
    expect(await attribute('meta[property="og:description"]')).toBe(description);
    expect(await attribute('meta[property="og:url"]')).toBe(site + path);
    expect(await attribute('meta[property="og:locale"]')).toBe(locales[locale].region);
    expect(await attribute('meta[property="og:image"]')).toBe(`${site}/social-${locale}.png`);
    expect(await attribute('meta[property="og:image:alt"]')).toBeTruthy();
    expect(await attribute('meta[name="twitter:card"]')).toBe('summary_large_image');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test(`${name}: structured data describes the person, and nothing private`, async ({ page }) => {
    await page.goto(path);
    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(data).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      inLanguage: locale,
      mainEntity: {
        '@type': 'Person',
        name: 'Ergün Kargün',
        alternateName: 'Ergun Kargun',
        jobTitle: 'Senior Associate Developer',
        worksFor: { '@type': 'Organization', name: 'Turkish Technology' },
        sameAs: [profile.links.linkedin, profile.links.github],
      },
    });
    for (const key of ['telephone', 'address', 'email', 'birthDate', 'homeLocation', 'geo']) {
      expect(JSON.stringify(data)).not.toContain(`"${key}"`);
    }
  });

  test(`${name}: headings and pictures are well formed`, async ({ page }) => {
    await page.goto(path);
    const levels = await page.locator('h1, h2, h3, h4').evaluateAll((all) => all.map(({ tagName }) => Number(tagName[1])));
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.forEach((level, index) => expect(level - (levels[index - 1] ?? 0)).toBeLessThanOrEqual(1));
    for (const image of await page.locator('img').all()) {
      expect(await image.getAttribute('alt')).toBeTruthy();
      expect(await image.getAttribute('width')).toBeTruthy();
    }
  });
}

test('the page for unknown addresses stays out of search engines', async () => {
  expect((await readPublished('/404.html')).toString()).toContain('<meta name="robots" content="noindex"');
});

test('the sitemap lists every page once, and robots.txt points to it', async () => {
  const sitemap = (await readPublished('/sitemap.xml')).toString();
  const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);
  expect(listed.sort()).toEqual(pages.map(({ path }) => site + path).sort());
  expect((await readPublished('/robots.txt')).toString()).toContain(`Sitemap: ${site}/sitemap.xml`);
});

test('icons and sharing pictures exist in the promised sizes', async () => {
  const size = async (path: string) => {
    const { width, height } = await sharp(await readPublished(path)).metadata();
    return `${width}×${height}`;
  };
  for (const locale of localeCodes) expect(await size(`/social-${locale}.png`)).toBe('1200×630');
  expect(await size('/apple-touch-icon.png')).toBe('180×180');
  const { icons } = JSON.parse((await readPublished('/site.webmanifest')).toString());
  for (const { src, sizes } of icons) expect(await size(src)).toBe(sizes.replace('x', '×'));
  expect((await readPublished('/favicon.ico')).length).toBeGreaterThan(0);
  expect((await readPublished('/favicon.svg')).toString()).toContain('<svg');
});

test('every internal link and file reference leads somewhere', async () => {
  const files = await publishedFiles();
  const html = new Map<string, string>();
  for (const file of files.filter((name) => extname(name) === '.html')) {
    html.set(file, (await readPublished(file)).toString());
  }
  const broken: string[] = [];
  for (const [file, content] of html) {
    for (const [, reference] of content.matchAll(/(?:href|src|srcset|url)(?:=|\()["']?([^"')\s>]+)/g)) {
      const target = new URL(reference!, site + file.replace('index.html', ''));
      if (target.origin !== site || reference!.startsWith('data:')) continue;
      const path = target.pathname.endsWith('/') ? `${target.pathname}index.html` : target.pathname;
      const anchor = decodeURIComponent(target.hash.slice(1));
      if (!files.includes(path)) broken.push(`${file} → ${reference}`);
      else if (anchor && anchor !== 'top' && html.has(path) && !html.get(path)!.includes(`id="${anchor}"`)) {
        broken.push(`${file} → ${reference} (no such section)`);
      }
    }
  }
  expect(html.size).toBe(pages.length + 2);
  expect(broken).toEqual([]);
});
