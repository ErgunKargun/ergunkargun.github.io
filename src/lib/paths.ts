import { locales, type Locale } from '../i18n/locales.ts';

/** Every address on the site is spelled out here, so links and files cannot drift apart. */

export type ResumeFormat = 'pdf' | 'md';
export const resumeFormats: readonly ResumeFormat[] = ['pdf', 'md'];

export const homePath = (locale: Locale) => `/${locale}/`;

export const resumePath = (locale: Locale) => `/${locale}/${locales[locale].resumeSlug}/`;

export const resumeFileName = (locale: Locale, format: ResumeFormat) => `${locales[locale].resumeFile}.${format}`;

export const resumeFilePath = (locale: Locale, format: ResumeFormat) => `/resume/${resumeFileName(locale, format)}`;

/** Picture of the upper part of the first PDF page, made by `scripts/documents.ts`. */
export const resumePreviewSize = { width: 794, height: 924 };
export const resumePreviewPath = (locale: Locale) => `/resume/preview-${locale}.avif`;

/** Image shown when a link to the site is shared, made by `scripts/documents.ts`. */
export const socialImagePath = (locale: Locale) => `/social-${locale}.png`;
