import { copyFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, type Browser } from '@playwright/test';
import sharp from 'sharp';
import { getResume } from '../src/data/resume.ts';
import { defaultLocale, localeCodes, type Locale } from '../src/i18n/locales.ts';
import {
  resumeFilePath,
  resumePath,
  resumePreviewPath,
  resumePreviewSize,
  socialImagePath,
} from '../src/lib/paths.ts';
import { heroFigure } from '../src/lib/rows.ts';
import { colors, fontFace, toRectangles } from './draw.ts';
import { serve } from './serve.ts';

/**
 * Runs after `astro build` and adds the files that need a browser to make:
 *
 *   dist/resume/*.pdf            the resumes, printed from the online resume pages
 *   dist/resume/preview-*.webp   a picture of the first page, for the resume section
 *   dist/social-*.png            the image shown when a link to the site is shared
 */

const dist = join(import.meta.dirname, '../dist');
const target = (path: string) => join(dist, path);

/** A4 at 96 dots per inch. */
const page = { width: 794, height: 1123 };

async function printResume(browser: Browser, site: string, locale: Locale) {
  const context = await browser.newContext({ viewport: page, deviceScaleFactor: 2, colorScheme: 'light' });
  const tab = await context.newPage();
  await tab.goto(site + resumePath(locale), { waitUntil: 'load' });
  await tab.emulateMedia({ media: 'print' });
  await tab.evaluate(() => document.fonts.ready);
  await tab.pdf({
    path: target(resumeFilePath(locale, 'pdf')),
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
    outline: true,
  });

  // Page margins only exist in the PDF, so the picture gets the same ones as padding.
  await tab.addStyleTag({ content: 'body{padding:15mm 17mm 14mm}' });
  const picture = await tab.screenshot({ clip: { x: 0, y: 0, ...resumePreviewSize } });
  await sharp(picture).resize({ width: 1120 }).webp({ quality: 60, effort: 6 }).toFile(target(resumePreviewPath(locale)));
  await context.close();
}

async function drawSocialImage(browser: Browser, locale: Locale) {
  const resume = getResume(locale);
  // The job title stays in one piece, so the line breaks where the sentence does.
  const position = resume.position.replace(resume.title, resume.title.replaceAll(' ', '\u00a0'));
  const figure = heroFigure();
  const size = { width: 1200, height: 630 };
  const wires = figure.rows.map((row) => `M-50 ${row.y + figure.thickness / 2}H2000`).join('');

  const context = await browser.newContext({ viewport: size });
  const tab = await context.newPage();
  await tab.setContent(`<!doctype html>
    <html lang="${locale}">
      <style>
        ${await fontFace('Display', 'newsreader-display.woff2')}
        ${await fontFace('Sans', 'geist.woff2', '400 600')}
        * { margin: 0; box-sizing: border-box }
        body { width: 1200px; height: 630px; overflow: hidden; background: ${colors.paper}; color: ${colors.ink} }
        svg { position: absolute; top: 75px; right: 72px; height: 480px; overflow: visible }
        div { position: absolute; left: 72px; bottom: 67px; width: 430px }
        h1 { font: 400 104px/0.94 Display; letter-spacing: -0.035em; margin-left: -4px }
        p { font: 400 30px/1.35 Sans; margin-top: 34px; text-wrap: balance }
      </style>
      <svg viewBox="0 0 ${figure.width} ${figure.height}">
        <path d="${wires}" stroke="${colors.line}" stroke-width="1.2" fill="none"/>
        ${toRectangles(figure, `fill="${colors.ink}"`, `fill="${colors.clay}"`)}
      </svg>
      <div>
        <h1>${resume.name.replace(' ', '<br>')}</h1>
        <p>${position}</p>
      </div>
    </html>`);
  await tab.evaluate(() => document.fonts.ready);
  await sharp(await tab.screenshot()).png({ palette: true, quality: 90 }).toFile(target(socialImagePath(locale)));
  await context.close();
}

const server = await serve();
// Letters keep their true widths this way. Otherwise every computer rounds them a little
// differently, and the lines of the resume break in other places.
const browser = await chromium.launch({ args: ['--font-render-hinting=none'] });
try {
  await Promise.all(
    localeCodes.flatMap((locale) => [printResume(browser, server.url, locale), drawSocialImage(browser, locale)]),
  );
} finally {
  await browser.close();
  server.close();
}

// The previous website offered the resume at this address. Links to it keep working.
await copyFile(target(resumeFilePath(defaultLocale, 'pdf')), target('ergunkargun_cv.pdf'));

for (const locale of localeCodes) {
  for (const path of [resumeFilePath(locale, 'pdf'), resumePreviewPath(locale), socialImagePath(locale)]) {
    console.log(`${path}  ${Math.round((await stat(target(path))).size / 1024)} kB`);
  }
}
