import { extractLinks, getDocumentProxy, getMeta } from 'unpdf';
import { profile } from '../src/data/facts.ts';
import { getResume, type Resume } from '../src/data/resume.ts';
import { getUi } from '../src/i18n/index.ts';
import { localeCodes } from '../src/i18n/locales.ts';
import { resumeFilePath, resumePath } from '../src/lib/paths.ts';
import { expect, readPublished, test } from './support.ts';

/** The four resume files, and the online resume they are printed from. */

const plain = (text: string) => text.replace(/\s+/g, ' ').trim();
const shortUrl = (url: string) => url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');

/** Everything a resume has to say, in the order in which it has to say it. */
function contents(resume: Resume) {
  const ui = getUi(resume.locale);
  return [
    resume.name,
    resume.position,
    resume.location,
    ui.resume.summary,
    resume.summary,
    ui.resume.experience,
    ...resume.roles.flatMap((role) => [
      `${role.title}, ${role.company}`,
      `${role.startLabel} – ${role.endLabel}`,
      `${role.context}, ${role.location}`,
      role.summary,
      ...role.highlights,
      role.stack.join(', '),
    ]),
    ui.ai.resumeTitle,
    resume.ai.intro,
    ...resume.ai.stages.flatMap((stage) => [stage.title, stage.items.join(', ')]),
    resume.ai.tools.join(', '),
    ui.resume.skills,
    ...resume.skillGroups.flatMap((group) => [group.label, group.items.map((item) => item.label).join(', ')]),
    ui.resume.projects,
    ...resume.projects.flatMap((project) => [
      project.name,
      project.year,
      project.kind,
      ...(project.repository ? [shortUrl(project.repository)] : []),
      project.description,
      project.stack.join(', '),
    ]),
    ui.resume.education,
    ...resume.education.flatMap((entry) => [
      `${entry.degree}, ${entry.school}`,
      `${entry.start} – ${entry.end}`,
      entry.location,
      ...(entry.note ? [entry.note] : []),
    ]),
    ui.resume.languages,
    ...resume.languages.map((language) => `${language.name} (${language.level})`),
    ui.resume.interests,
    resume.interests,
    ui.resume.updated,
    resume.updated.label,
  ];
}

/** Fails with the first piece of content that is missing or in the wrong place. */
function expectInOrder(text: string, resume: Resume) {
  let position = 0;
  for (const part of contents(resume)) {
    const found = text.indexOf(plain(part), position);
    expect(found, `"${part}" after "…${text.slice(Math.max(0, position - 60), position)}"`).toBeGreaterThanOrEqual(0);
    position = found + plain(part).length;
  }
}

for (const locale of localeCodes) {
  const resume = getResume(locale);

  test.describe(`${locale} PDF`, () => {
    const path = resumeFilePath(locale, 'pdf');
    const open = async () => getDocumentProxy(new Uint8Array(await readPublished(path)));

    // Two pages are the aim. A third is allowed, so that a new role can be added first
    // and older ones shortened later.
    test('is two or three A4 pages, with all text inside the margins', async () => {
      const pdf = await open();
      expect(pdf.numPages).toBeLessThanOrEqual(3);
      for (let number = 1; number <= pdf.numPages; number++) {
        const page = await pdf.getPage(number);
        const [, , width = 0, height = 0] = page.view;
        expect([Math.round(width), Math.round(height)]).toEqual([595, 842]);

        const { items } = await page.getTextContent();
        const texts = items.filter((item) => 'str' in item && item.str.trim() !== '');
        expect(texts.length, `text on page ${number}`).toBeGreaterThan(5);
        for (const text of texts) {
          if (!('str' in text)) continue;
          const [, , , , x = 0, y = 0] = text.transform as number[];
          const inside = x >= 45 && x + text.width <= width - 45 && y >= 36 && y <= height - 36;
          expect(inside, `"${text.str}" at ${x.toFixed()}, ${y.toFixed()}`).toBe(true);
        }
      }
    });

    test('contains the complete resume as readable text', async () => {
      const pdf = await open();
      let text = '';
      for (let number = 1; number <= pdf.numPages; number++) {
        const { items } = await (await pdf.getPage(number)).getTextContent();
        for (const item of items) if ('str' in item) text += item.str + (item.hasEOL ? '\n' : '');
        text += '\n';
      }
      // A line may end after the hyphen of a word like "AI-assisted".
      expectInOrder(plain(text.replaceAll('-\n', '-')), resume);
      // No characters without a meaning: replacement characters, private use, controls.
      expect(text).not.toMatch(/[\uFFFD\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]/);
    });

    test('has embedded fonts, a language, a title and working links', async () => {
      const raw = (await readPublished(path)).toString('latin1');
      expect(raw.match(/\/FontFile2/g)?.length).toBeGreaterThanOrEqual(3);
      expect(raw).not.toContain('/Type3');

      const pdf = await open();
      const { info } = await getMeta(pdf);
      expect(info).toMatchObject({ Language: locale, Title: getUi(locale).meta.resumeTitle });
      const links = (await extractLinks(pdf)).links.flat();
      expect(links).toEqual(expect.arrayContaining([profile.links.linkedin, profile.links.github]));
      expect(links).toEqual(expect.arrayContaining(resume.projects.flatMap(({ repository }) => repository ?? [])));
    });
  });

  test.describe(`${locale} Markdown`, () => {
    const read = async () => (await readPublished(resumeFilePath(locale, 'md'))).toString('utf8');

    test('contains the complete resume', async () => {
      const text = (await read()).replaceAll('**', '').replace(/^(#+|-) /gm, '');
      // Colons follow the labels in the file; the comparison is about the words.
      expectInOrder(plain(text), resume);
    });

    test('is clean GitHub Flavored Markdown', async () => {
      const text = await read();
      expect(text.startsWith('# ')).toBe(true);
      expect(text.endsWith('\n') && !text.endsWith('\n\n')).toBe(true);
      expect(text).not.toMatch(/\r|\t|\uFEFF|\uFFFD| \n|\n{3}/);
      expect(text, 'HTML tags').not.toMatch(/<(?!https:\/\/)/);
      expect(text).not.toMatch(/undefined|null|\[object/);

      const levels = [...text.matchAll(/^(#+) \S/gm)].map(([, marks]) => marks!.length);
      expect(levels.filter((level) => level === 1)).toHaveLength(1);
      levels.forEach((level, index) => expect(level - (levels[index - 1] ?? 0)).toBeLessThanOrEqual(1));

      // Headings and lists are set off by empty lines, which every Markdown reader needs.
      const lines = text.split('\n');
      lines.forEach((line, index) => {
        if (line.startsWith('#') && index > 0) expect([lines[index - 1], lines[index + 1]]).toEqual(['', '']);
        if (line.startsWith('- ')) expect(lines[index - 1]).toMatch(/^(- .*)?$/);
      });

      const links = [...text.matchAll(/\[[^\]]+\]\(([^)]*)\)|<([^>]*)>/g)].map(([, url, plainUrl]) => url ?? plainUrl!);
      expect(links.length).toBeGreaterThanOrEqual(6);
      for (const link of links) expect(new URL(link).protocol).toBe('https:');
    });
  });

  test(`${locale} online resume shows the same content`, async ({ page }) => {
    await page.goto(resumePath(locale));
    expectInOrder(plain(await page.locator('article').innerText()), resume);
  });

  test(`${locale} home page shows every role, skill, project and school`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    const text = plain((await page.locator('main').textContent())!);
    const facts = [
      ...resume.roles.flatMap((role) => [role.title, role.company, role.summary, ...role.highlights, ...role.stack]),
      // The AI tools are not in the list of skills here but in their own section, see below.
      ...resume.skillGroups
        .filter(({ id }) => id !== 'ai')
        .flatMap((group) => [group.label, ...group.items.map((item) => item.label)]),
      ...resume.projects.flatMap((project) => [project.name, project.description, ...project.stack]),
      ...resume.education.flatMap((entry) => [entry.school, entry.degree]),
      ...resume.ai.stages.flatMap((stage) => stage.items),
      ...resume.ai.tools,
    ];
    expect(facts.filter((fact) => !text.includes(plain(fact)))).toEqual([]);
  });
}

test('both languages tell the same story', () => {
  const shape = (resume: Resume) => ({
    roles: resume.roles.map(({ id, start, end, highlights, stack }) => [id, start, end, highlights.length, stack.length]),
    skills: resume.skillGroups.map(({ id, items }) => [id, items.length]),
    projects: resume.projects.map(({ id, year, stack, repository }) => [id, year, stack, repository]),
    education: resume.education.map(({ id, start, end, note }) => [id, start, end, Boolean(note)]),
    ai: resume.ai.stages.map(({ items }) => items.length),
    languages: resume.languages.length,
  });
  const [first, ...others] = localeCodes.map((locale) => shape(getResume(locale)));
  for (const other of others) expect(other).toEqual(first);
});

test('the career has no gaps, and only the first role is current', () => {
  const { roles } = getResume('en');
  roles.forEach((role, index) => {
    expect(role.current).toBe(index === 0);
    if (index > 0) expect(role.end).toBe(roles[index - 1]!.start);
  });
  expect(roles.at(-1)!.start).toBe(profile.careerStart);
});
