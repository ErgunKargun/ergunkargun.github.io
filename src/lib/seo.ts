import { profile } from '../data/facts.ts';
import type { Resume } from '../data/resume.ts';
import { localeCodes } from '../i18n/locales.ts';

/**
 * Structured data (schema.org) that tells search engines who this page is about.
 * It repeats only what the page itself says. No phone number, address or e-mail.
 */
export function personSchema(resume: Resume, page: { url: string; title: string; image: string }) {
  const origin = new URL(page.url).origin;
  const [university] = resume.education;
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': page.url,
    url: page.url,
    name: page.title,
    inLanguage: resume.locale,
    dateModified: resume.updated.iso,
    mainEntity: {
      '@type': 'Person',
      '@id': `${origin}/#person`,
      name: resume.name,
      alternateName: profile.asciiName,
      givenName: profile.givenName,
      familyName: profile.familyName,
      url: `${origin}/`,
      image: page.image,
      description: resume.summary,
      jobTitle: resume.title,
      worksFor: { '@type': 'Organization', name: resume.employer, url: profile.employerUrl },
      alumniOf: university && { '@type': 'CollegeOrUniversity', name: university.school },
      knowsLanguage: localeCodes,
      knowsAbout: [
        ...resume.skillGroups.flatMap((group) => group.items.filter((item) => item.core).map((item) => item.label)),
        resume.ai.name,
      ],
      sameAs: Object.values(profile.links),
    },
  };
}
