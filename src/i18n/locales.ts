/**
 * The languages this site is published in.
 *
 * To add one: add an entry here, then create `src/i18n/<code>.ts` and
 * `src/data/prose/<code>.ts`. TypeScript lists everything that is still missing.
 */
export const locales = {
  en: {
    /** Written in its own language: shown in the resume language picker. */
    name: 'English',
    /** Shown in the language switcher. */
    short: 'EN',
    /** Used for dates and for Open Graph. */
    region: 'en_US',
    /** Path of the online resume, below /en/. */
    resumeSlug: 'resume',
    /** File name of the downloadable resume, without the extension. */
    resumeFile: 'Ergun-Kargun-Resume-EN',
  },
  tr: {
    name: 'Türkçe',
    short: 'TR',
    region: 'tr_TR',
    resumeSlug: 'ozgecmis',
    resumeFile: 'Ergun-Kargun-CV-TR',
  },
} as const;

export type Locale = keyof typeof locales;

export const localeCodes = Object.keys(locales) as Locale[];

/** Served at "/" and announced to search engines as the x-default version. */
export const defaultLocale: Locale = 'en';

export const isLocale = (value: string | undefined): value is Locale =>
  value !== undefined && value in locales;

/** BCP 47 tag, e.g. "en-US". */
export const languageTag = (locale: Locale) => locales[locale].region.replace('_', '-');
