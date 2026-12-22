import type { APIRoute, GetStaticPaths } from 'astro';
import { getResume } from '../../data/resume.ts';
import { localeCodes, locales, type Locale } from '../../i18n/locales.ts';
import { resumeToMarkdown } from '../../lib/markdown.ts';

/** /resume/Ergun-Kargun-Resume-EN.md and its counterparts. */
export const getStaticPaths = (() =>
  localeCodes.map((locale) => ({
    params: { file: locales[locale].resumeFile },
    props: { locale },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ locale: Locale }> = ({ props, site }) =>
  new Response(resumeToMarkdown(getResume(props.locale), site!.href), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
