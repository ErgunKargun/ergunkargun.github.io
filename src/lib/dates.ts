import { languageTag, type Locale } from '../i18n/locales.ts';

/** Reads "YYYY-MM" or "YYYY-MM-DD" as a date in UTC, so no time zone can shift it. */
const parse = (value: string) => new Date(`${value.length === 7 ? `${value}-01` : value}T00:00:00Z`);

const format = (value: string, locale: Locale, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(languageTag(locale), { ...options, timeZone: 'UTC' }).format(parse(value));

/** "2023-06" becomes "Jun 2023" or "Haz 2023". */
export const formatMonth = (value: string, locale: Locale) =>
  format(value, locale, { month: 'short', year: 'numeric' });

/** "2026-12-22" becomes "December 22, 2026" or "22 Aralık 2026". */
export const formatDay = (value: string, locale: Locale) => format(value, locale, { dateStyle: 'long' });

/** Months since year 0, for placing dates on the experience timeline. */
export const monthNumber = (value: string) => {
  const date = parse(value);
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
};
