import { en, type UiText } from './en.ts';
import type { Locale } from './locales.ts';
import { tr } from './tr.ts';

const ui: Record<Locale, UiText> = { en, tr };

export const getUi = (locale: Locale): UiText => ui[locale];

export type { UiText };
