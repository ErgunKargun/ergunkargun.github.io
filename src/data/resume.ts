import { getUi } from '../i18n/index.ts';
import type { Locale } from '../i18n/locales.ts';
import { formatDay, formatMonth, monthNumber } from '../lib/dates.ts';
import { aiTools, education, profile, projects, roles, skillGroups, type Skill } from './facts.ts';
import { en } from './prose/en.ts';
import type { ResumeProse } from './prose/schema.ts';
import { tr } from './prose/tr.ts';

const prose: Record<Locale, ResumeProse> = { en, tr };

const sameSkill = (a: Skill, b: Skill) =>
  typeof a === 'string' || typeof b === 'string' ? a === b : a.term === b.term;

const usedAtWork = roles.flatMap((role): readonly Skill[] => role.stack);

const timelineStart = monthNumber(profile.careerStart);
const timelineLength = monthNumber(profile.updated) - timelineStart;

/** Where a month lies between the start of the career (0) and today (1). */
const timelinePosition = (month: string) => (monthNumber(month) - timelineStart) / timelineLength;

/**
 * The complete resume in one language: facts and prose joined, dates formatted.
 *
 * The website, the PDFs and the Markdown files all render this one object, which is
 * what keeps them consistent.
 */
export function getResume(locale: Locale) {
  const text = prose[locale];
  const { present } = getUi(locale).experience;
  const wording = (skill: Skill) => (typeof skill === 'string' ? skill : text.terms[skill.term]);

  return {
    locale,
    name: profile.name,
    title: profile.title,
    employer: profile.employer,
    position: text.position,
    location: text.location,
    summary: text.summary.replace('{aiTools}', aiTools.join(', ')),
    links: profile.links,
    updated: { iso: profile.updated, label: formatDay(profile.updated, locale) },
    careerStartYear: profile.careerStart.slice(0, 4),

    roles: roles.map((role) => {
      const end = 'end' in role ? role.end : undefined;
      return {
        ...text.roles[role.id],
        id: role.id,
        company: role.company,
        current: end === undefined,
        start: role.start,
        end,
        startLabel: formatMonth(role.start, locale),
        endLabel: end ? formatMonth(end, locale) : present,
        timeline: { from: timelinePosition(role.start), to: end ? timelinePosition(end) : 1 },
        stack: role.stack.map(wording),
      };
    }),

    ai: { ...text.ai, tools: aiTools },

    skillGroups: skillGroups.map((group) => ({
      id: group.id,
      label: text.skills[group.id],
      items: group.items.map((skill: Skill) => ({
        label: wording(skill),
        /** Used in one of the roles, as opposed to on the side. */
        core: usedAtWork.some((used) => sameSkill(used, skill)),
      })),
    })),

    projects: projects.map((project) => ({
      ...text.projects[project.id],
      id: project.id,
      name: text.projects[project.id].name ?? ('name' in project ? project.name : project.id),
      year: project.year,
      stack: project.stack,
      plansUrl: 'plansUrl' in project ? `${project.plansUrl}/${locale}` : undefined,
      repository: 'repository' in project ? project.repository : undefined,
    })),

    education: education.map((entry) => ({ ...text.education[entry.id], ...entry })),

    languages: text.languages,
    interests: text.interests,
  };
}

export type Resume = ReturnType<typeof getResume>;
