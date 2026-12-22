<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-dark.svg" />
  <img src="public/brand/logo-light.svg" alt="E&lt; monogram" width="72" />
</picture>

# ergunkargun.github.io

The personal website and resume of Ergün Kargün, in English and Turkish:
**[ergunkargun.github.io](https://ergunkargun.github.io/)**

The website, two PDFs and two Markdown files are all generated from one set of typed data.
Change a job title or add a skill in one place and push: a few minutes later every version
of the resume is up to date.

| Address | What it shows |
| --- | --- |
| `/` | English, or the language a returning visitor chose last |
| `/en/`, `/tr/` | The website in one language; a shared link always opens in its own language |
| `/en/resume/`, `/tr/ozgecmis/` | The online resume |
| `/resume/Ergun-Kargun-Resume-EN.pdf` and `.md` | The resume in English |
| `/resume/Ergun-Kargun-CV-TR.pdf` and `.md` | The resume in Turkish |
| `/ergunkargun_cv.pdf` | Where the previous website had the resume; old links still work |

**Contents:**
[Getting started](#getting-started) ·
[Commands](#commands) ·
[Project structure](#project-structure) ·
[Updating the content](#updating-the-content) ·
[Changing the design](#changing-the-design) ·
[Adding a language](#adding-a-language) ·
[Deployment](#deployment) ·
[Rolling back](#rolling-back) ·
[Dependencies](#dependencies)

## Getting started

You need Git and [Node.js](https://nodejs.org/) 24. Any version from 22.23.4 on works.

```bash
git clone https://github.com/ErgunKargun/ergunkargun.github.io.git
cd ergunkargun.github.io
npm ci
npx playwright install chromium
npm run dev
```

Open <http://localhost:4321/>. Pages refresh while you edit. The Chromium download is
needed because the build prints the PDFs with it, and the tests run in it.

### On Windows

Everything runs natively on Windows 10 and 11; WSL is not needed. Install the tools in
PowerShell, open a new terminal, then run the commands above.

```powershell
winget install Git.Git
winget install OpenJS.NodeJS.LTS
```

- If PowerShell refuses to run `npm` because scripts are disabled, either write `npm.cmd`
  instead of `npm`, or allow local scripts for your account once:
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
- Environment variables are set in a separate step in PowerShell:
  `$env:PORT = '4400'; npm run preview`

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server. The PDFs, the picture of the resume and the sharing images are missing here: the build makes them. |
| `npm run build` | Checks types and texts, builds the site into `dist/`, then makes the PDFs and images |
| `npm run preview` | Serves `dist/` at <http://127.0.0.1:4321/>, the way GitHub Pages does |
| `npm test` | Tests `dist/` in a real browser. Run the build first. |
| `npm run check` | Only the type check. It also finds missing translations. |
| `npm run brand` | Redraws the logo files and icons, after a change to the logo |

Before pushing a change, run:

```bash
npm run build
npm test
```

## Project structure

```text
src/
  data/
    facts.ts             names, dates, links, technologies: the same in every language
    prose/en.ts, tr.ts   everything in the resume that is written once per language
    prose/schema.ts      which texts a language has to provide
    resume.ts            joins both into one object, which everything else renders
  i18n/
    locales.ts           the list of languages
    en.ts, tr.ts         interface texts: menus, buttons, headings, page titles
  components/            parts of the page; sections/ has one file per section
  layouts/Base.astro     what all pages share: metadata, header, footer
  pages/                 one file per kind of address
  lib/                   addresses, dates, logo drawing, structured data, Markdown
  scripts/               the little JavaScript that runs in the browser
  styles/                tokens.css (colours, sizes), base.css, fonts.css
  assets/                portrait and fonts
public/                  files that are copied as they are: icons and logo
scripts/
  documents.ts           makes the PDFs and images after the site is built
  brand.ts               draws the logo files and icons
  serve.ts               a small web server that behaves like GitHub Pages
tests/                   browser tests that run against dist/
.github/workflows/       builds, tests and deploys every push
```

How the content travels:

```text
facts.ts + prose/<language>.ts  ->  getResume(language)  ->  website, online resume, PDF,
                                                             Markdown, structured data
```

### Technology

| | |
| --- | --- |
| [Astro](https://astro.build/) | Turns the components into static HTML. No framework is loaded in the browser. |
| TypeScript | For data, texts and scripts. A missing translation is a type error. |
| Plain CSS | Design tokens in one file, styles next to the component they belong to |
| [Playwright](https://playwright.dev/) | Prints the PDFs and runs the tests, with [axe](https://github.com/dequelabs/axe-core) for accessibility |
| GitHub Actions and Pages | Build, test and hosting. No server, no paid service, no keys. |

The site is complete without JavaScript. The scripts (about 3 kB) switch language and theme
in place, close menus, and move the drawing at the top.

## Updating the content

Almost every change follows the same pattern: a fact goes into `src/data/facts.ts`, and its
wording into `src/data/prose/en.ts` and `src/data/prose/tr.ts`. When a text is missing,
`npm run check` names the file and the entry.

After any change to the resume, set `updated` in `src/data/facts.ts` to the current date. It
is the "Last updated" date on the site and in the files.

### Work experience

1. In `src/data/facts.ts`, add the role at the top of `roles`. The role without an `end` is
   the current one, so give the previous role its `end`:

   ```ts
   {
     id: 'newCompany',
     company: 'New Company',
     start: '2027-03',
     stack: ['Java', 'Spring Boot', 'Apache Kafka'],
   },
   ```

2. In both prose files, add its text under `roles`, with the same id:

   ```ts
   newCompany: {
     title: 'Senior Software Engineer',
     context: 'What the company is, in a few words',
     location: 'Istanbul',
     summary: 'What you are responsible for, in one sentence.',
     highlights: ['A contribution you can back up.', 'Another one.'],
   },
   ```

3. If your title or employer changed, also update:
   - `title`, `employer` and `employerUrl` under `profile` in `src/data/facts.ts`
   - `position` and `summary` in both prose files
   - `title` and the descriptions under `meta`, and the text under `about`, in
     `src/i18n/en.ts` and `src/i18n/tr.ts`

   Searching `src/` for the old name shows whether anything was missed.

The PDFs should stay at two pages. If one grows to a third, shorten the older roles.

### Technical skills

Skills are listed in `skillGroups` in `src/data/facts.ts`:

- A name in quotes, such as `'Java'`, is shown as it is in every language.
- `{ term: 'messageQueues' }` is a word that is translated, under `terms` in the prose files.
- Names that also appear in the `stack` of a role stand out on the page by themselves.
- A new group needs an `id` here and a heading under `skills` in both prose files.

AI tools are listed once, in `aiTools`. The AI section, the summary and the skills of the resume
take them from there.

### Projects and education

They work like roles: `projects` and `education` in `src/data/facts.ts`, texts under the
same names in the prose files. A project without a `repository` is shown without a link.
Each project has a drawing, made of rows, in `src/lib/emblems.ts`.

### Personal information and links

| What | Where |
| --- | --- |
| Name, job title, employer | `profile` in `src/data/facts.ts` |
| LinkedIn and GitHub addresses | `links` under `profile` in `src/data/facts.ts` |
| Location, summary, languages, interests | `src/data/prose/en.ts` and `tr.ts` |
| Greeting, first sentence, "About me" | `hero` and `about` in `src/i18n/en.ts` and `tr.ts` |
| Portrait | Replace `src/assets/portrait.jpg` (upright, at least 960 pixels wide) |

Private contact details do not belong here, because the site and this repository are both
public. `tests/privacy.spec.ts` looks for phone numbers, e-mail and home addresses in every
published file, and nothing is deployed while it finds one. To publish an e-mail address on
purpose, remove that line from `forbidden` in the test.

### English and Turkish texts

- What the resume says: `src/data/prose/en.ts` and `src/data/prose/tr.ts`
- Everything else, from menus and buttons to page titles, screen reader labels and the error
  page: `src/i18n/en.ts` and `src/i18n/tr.ts`

Both languages must have the same entries, otherwise the build stops. A test also reports
English texts that were left untranslated on Turkish pages. Please use ’ instead of ' inside
texts.

### PDF and Markdown files

`npm run build` makes all of them again, in `dist/resume/`. They are never edited by hand and
not stored in Git; every deployment makes fresh ones. To change how they look:

- PDF: the print styles at the end of `src/components/ResumeSheet.astro`. The PDF is the
  online resume, printed.
- Markdown: `src/lib/markdown.ts`

## Changing the design

### Colours

Every colour is written once in `src/styles/tokens.css`, with its value for the light and for
the dark theme:

```css
--accent: light-dark(#c96442, #e58b6a);
```

The tests check that the contrast stays readable in both themes. Three places cannot use
these tokens and repeat a few of the values: `scripts/draw.ts` (logo files, icons and
sharing images; run `npm run brand` afterwards), and the colour of the browser bar in
`src/layouts/Base.astro` and `src/pages/site.webmanifest.ts`.

### Logo

The E< monogram, the large drawing and the project drawings are all made of horizontal rows,
calculated in `src/lib/rows.ts` and `src/lib/emblems.ts`. The finished logo files are in
`public/brand/`.

### Browsers

The styles are translated for browsers from 2022 on (`cssTarget` in `astro.config.mjs`).
Refinements such as cross-fades and lines that follow the scrolling appear where the browser
supports them.

## Adding a language

German serves as the example:

1. Add an entry `de` to `src/i18n/locales.ts`.
2. Copy `src/i18n/tr.ts` to `src/i18n/de.ts`, rename the constant, translate it, and add it to
   `src/i18n/index.ts`.
3. Copy `src/data/prose/tr.ts` to `src/data/prose/de.ts`, rename the constant, translate it,
   and add it to `src/data/resume.ts`.
4. Run `npm run check`. It lists what is still missing, such as the label "Switch to German"
   in the other languages.

The pages, the language switch, the download menus, the PDF and the Markdown file, the
sitemap and the links for search engines follow by themselves. The fonts cover Western
European languages and Turkish; `src/assets/fonts/README.md` explains how to add letters.

## Deployment

Every push is built and tested by [the workflow](.github/workflows/deploy.yml). A push to
`master` is then published, which takes a few minutes in all:

1. **Build and test** stops everything if a type, a translation or a test is wrong. The site
   that is online stays as it is.
2. **Deploy to GitHub Pages** publishes `dist/`.
3. **Check the live site** opens the real address and tries pages, files and settings.

**Firefox and Safari** repeats the interaction tests in both engines. It reports problems, but
does not hold back a deployment.

The repository needs one setting, once: *Settings → Pages → Build and deployment → Source*
must be **GitHub Actions**. With "Deploy from a branch", GitHub would publish this file instead
of the website.

The progress is on the
[Actions page](https://github.com/ErgunKargun/ergunkargun.github.io/actions). If a test failed
there, the run offers a `test-report` to download. To repeat the check of the live site from
your computer:

```bash
SITE_URL=https://ergunkargun.github.io npx playwright test tests/live.spec.ts
```

## Rolling back

**Quickly:** on the Actions page, open the last good run on `master` and choose *Re-run all
jobs*. It builds and publishes that version again. GitHub offers this for 30 days after a run.

**Permanently:** undo the commit and push. The history stays complete, and the previous
content is deployed.

```bash
git revert <commit>
git push
```

The website before the redesign of December 2026 ends at commit `862b1d7`. It was a set of
plain files without a build. To look at it, run `git switch --detach 862b1d7`, open
`index.html`, and return with `git switch master`. Its content is out of date, so it should
not be published again as it is.

## Dependencies

There are few, and their versions are pinned. To update them, change the versions in
`package.json`, run `npm install`, then build and test. `playwright-core` under `overrides`
must have the same version as `@playwright/test`.

The fonts, Newsreader and Geist, are included under the SIL Open Font License; see
`src/assets/fonts/`.
