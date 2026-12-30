import type { Locale } from './locales.ts';

/**
 * Interface text in English. This file is the reference: its shape defines the
 * `UiText` type, and every other language has to provide the same keys.
 */
export const en = {
  meta: {
    title: 'Ergün Kargün: Senior Associate Developer at Turkish Technology',
    description:
      'Senior software developer in Istanbul with over a decade in backend and enterprise software: Java, Spring, Kafka, .NET and AI-assisted engineering.',
    resumeTitle: 'Resume of Ergün Kargün, Senior Associate Developer',
    resumeDescription:
      'Online resume of Ergün Kargün, Senior Associate Developer at Turkish Technology. Experience, skills and education, with PDF and Markdown downloads.',
    socialImageAlt: 'The E< monogram of Ergün Kargün, drawn from short horizontal rows',
  },

  nav: {
    label: 'Main',
    home: 'Ergün Kargün, home',
    skipToContent: 'Skip to content',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    about: 'About',
    experience: 'Experience',
    skills: 'Skills',
    projects: 'Projects',
    resume: 'Resume',
    contact: 'Contact',
  },

  controls: {
    language: 'Language',
    switchTo: { en: 'Switch to English', tr: 'Switch to Turkish' } satisfies Record<Locale, string>,
    themeToDark: 'Switch to dark theme',
    themeToLight: 'Switch to light theme',
    languageChanged: 'The page is now in English.',
    themeChangedToDark: 'Dark theme on.',
    themeChangedToLight: 'Light theme on.',
    newTab: '(opens in a new tab)',
  },

  hero: {
    greeting: 'Hi, I’m Ergün.',
    lead: 'I build reliable software systems and explore how AI can improve the way we engineer them.',
    now: 'Now',
    experience: 'Experience',
    experienceValue: 'Over a decade in backend and enterprise software',
    location: 'Based in',
    message: 'Message me on LinkedIn',
    download: 'Download resume',
    moreFormats: 'More formats and languages',
    scroll: 'Read on',
    figureLabel:
      'The monogram E<, drawn from dozens of short horizontal rows. Each row can slide on its own and returns to its place.',
    figureTitle: 'Eventually consistent.',
    figureText: 'Every row is an independent stream.',
    figureHint: 'Push them apart and they find their way back.',
    scatter: 'Scatter the rows',
  },

  about: {
    title: 'About me',
    statement: 'I have been building software for over a decade, mostly for banks and, since 2023, for aviation.',
    paragraphs: [
      'I work on the backend. At Turkish Technology that means Spring applications that talk over Kafka, keep their data in Couchbase and run on OpenShift. Before that I spent almost six years in banking software: first credit underwriting at Türkiye Finans, then cash management at IBTECH, the technology company of QNB Finansbank.',
      'Enterprise systems tend to outlive the team that wrote them, so I think about the next person who opens the file. I start by understanding the domain, keep the design as simple as the problem allows, and try to leave code that can be read, tested and changed without fear.',
      'AI tools are now part of my normal working day. They help me explore options, draft, refactor and test faster. What they produce goes through the same review I would give a colleague’s pull request.',
    ],
    portraitAlt: 'Portrait of Ergün Kargün, with short dark hair and a beard, in a dark jacket against a textured wall',
    languages: 'Languages',
    interests: 'Away from work',
  },

  experience: {
    title: 'Experience',
    legend: (from: string) => `Each line runs from ${from} to today. The bar marks the time I spent there.`,
    present: 'Present',
    current: 'Current role',
    technologies: 'Technologies',
  },

  ai: {
    title: 'How I work with AI',
    resumeTitle: 'AI and developer productivity',
    tools: 'Tools I use',
    figureLabel:
      'Hollow rows move towards a chevron. Those that pass it come out solid; a few stop in front of it and fade.',
    figureDraft: 'Drafted by AI',
    figureVerified: 'Verified by me',
  },

  skills: {
    title: 'Skills',
    legend: 'The names that stand out come from the roles above. The rest I have worked with along the way.',
  },

  projects: {
    title: 'Projects',
    subscribe: 'View plans',
    source: 'Source code',
    technologies: 'Built with',
  },

  education: {
    title: 'Education',
  },

  resume: {
    title: 'Resume',
    text: 'The same resume in two languages and two formats: PDF to read and send, Markdown to paste and parse. All of it is generated from the data behind this page.',
    language: 'Resume language',
    view: 'View resume',
    downloadPdf: 'Download PDF',
    downloadMarkdown: 'Download Markdown',
    downloadAs: { pdf: 'PDF', markdown: 'Markdown' },
    updated: 'Last updated',
    previewAlt: 'First page of the resume',
    backToSite: 'Back to the website',
    summary: 'Summary',
    experience: 'Experience',
    skills: 'Skills',
    projects: 'Projects',
    education: 'Education',
    languages: 'Languages',
    interests: 'Interests',
    website: 'Website',
    generatedFrom: 'The latest version is always at',
  },

  contact: {
    title: 'Let’s connect.',
    text: 'Have an interesting opportunity, technical challenge, or idea worth discussing?',
    action: 'Message me on LinkedIn',
    hint: 'Opens my LinkedIn profile. The message button is right under my name.',
  },

  footer: {
    label: 'Footer',
    backToTop: 'Back to top',
  },

  notFound: {
    metaTitle: 'Page not found | Ergün Kargün',
    title: 'This page is out of sync.',
    text: 'There is nothing at this address. The link may be old, or it may contain a typo.',
    action: 'Go to the homepage',
  },
};

/** The shape every language has to follow. */
export type UiText = typeof en;
