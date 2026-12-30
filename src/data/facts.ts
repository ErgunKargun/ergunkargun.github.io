/**
 * Facts that read the same in every language: names, dates, links and technologies.
 *
 * Everything on the site, in the PDFs and in the Markdown files is built from this
 * file plus the prose in `src/data/prose/`. Change a date or a job title here and it
 * changes everywhere.
 *
 * Dates are written as "YYYY-MM".
 */

export const profile = {
  name: 'Ergün Kargün',
  /** Spelling without Turkish characters, so searches for it find this site too. */
  asciiName: 'Ergun Kargun',
  givenName: 'Ergün',
  familyName: 'Kargün',
  title: 'Senior Associate Developer',
  employer: 'Turkish Technology',
  employerUrl: 'https://www.turkishtechnology.com/',
  /** First month of professional work. */
  careerStart: '2016-06',
  /** Shown as "Last updated" next to the resume. Change it when the content changes. */
  updated: '2026-12-22',
  links: {
    linkedin: 'https://www.linkedin.com/in/ergunkargun',
    github: 'https://github.com/ErgunKargun',
  },
} as const;

/** AI tools I actually use. Add one only once that is true. The summary of the resume names them too. */
export const aiTools = ['Claude Code', 'GitHub Copilot', 'OpenAI Codex', 'Google Antigravity'] as const;

/**
 * Words inside the skill lists that are translated. Every language supplies its own
 * wording under `terms` in its prose file.
 */
export const terms = [
  'restServices',
  'soapServices',
  'messageQueues',
  'eventDriven',
  'smartContracts',
  'androidDevelopment',
] as const;
export type Term = (typeof terms)[number];

/** A skill is either a product name, or a term that each language words itself. */
export type Skill = string | { readonly term: Term };

interface RoleFacts {
  readonly id: string;
  readonly company: string;
  readonly url?: string;
  readonly start: string;
  /** Leave out for the current role. */
  readonly end?: string;
  readonly stack: readonly Skill[];
}

export const roles = [
  {
    id: 'turkishTechnology',
    company: 'Turkish Technology',
    start: '2023-06',
    stack: ['Java', 'Spring', 'Couchbase', 'Apache Kafka', 'Red Hat OpenShift', 'Jira'],
  },
  {
    id: 'ibtech',
    company: 'IBTECH',
    start: '2021-05',
    end: '2023-06',
    stack: ['Java', 'Spring', { term: 'restServices' }, 'C#', '.NET', 'Microsoft SQL Server', 'Jira'],
  },
  {
    id: 'turkiyeFinans',
    company: 'Türkiye Finans Katılım Bankası',
    start: '2017-09',
    end: '2021-05',
    stack: ['C#', '.NET', 'Agile / Scrum'],
  },
  {
    id: 'tokmak',
    company: 'Tokmak Technology',
    start: '2016-06',
    end: '2017-09',
    stack: ['Java', 'Spring MVC', 'Hibernate', 'MySQL', 'Stripe', 'JavaScript', 'jQuery', 'Bootstrap', 'HTML', 'CSS'],
  },
] as const satisfies readonly RoleFacts[];
export type RoleId = (typeof roles)[number]['id'];

interface SkillGroupFacts {
  readonly id: string;
  readonly items: readonly Skill[];
}

export const skillGroups = [
  { id: 'programming', items: ['Java', 'C#', 'Kotlin', 'JavaScript', 'PL/SQL'] },
  {
    id: 'backend',
    items: ['Spring', 'Spring Boot', 'Spring MVC', '.NET', 'Entity Framework', 'Hibernate', 'JSF', 'Node.js'],
  },
  {
    id: 'integration',
    items: ['Apache Kafka', { term: 'eventDriven' }, { term: 'messageQueues' }, { term: 'restServices' }, { term: 'soapServices' }],
  },
  {
    id: 'data',
    items: ['Couchbase', 'Microsoft SQL Server', 'MongoDB', 'Redis', 'PostgreSQL', 'MySQL'],
  },
  { id: 'cloud', items: ['Red Hat OpenShift', 'AWS', 'Azure', 'GitHub Actions'] },
  { id: 'observability', items: ['Dynatrace', 'Prometheus', 'Graylog'] },
  { id: 'testing', items: ['Postman', 'SoapUI', 'REST Assured'] },
  { id: 'web', items: ['React', 'Next.js', 'Bootstrap', 'jQuery', 'HTML', 'CSS'] },
  {
    id: 'tools',
    items: ['Agile / Scrum', 'Jira', 'Git', 'Maven', 'IntelliJ IDEA', 'Visual Studio', 'VS Code', 'Eclipse'],
  },
  { id: 'ai', items: aiTools },
  { id: 'explored', items: [{ term: 'androidDevelopment' }, 'Web3', { term: 'smartContracts' }] },
] as const satisfies readonly SkillGroupFacts[];
export type SkillGroupId = (typeof skillGroups)[number]['id'];

interface ProjectFacts {
  readonly id: string;
  readonly name?: string;
  readonly year: string;
  readonly stack: readonly string[];
  /** Public repository. Leave out when the code should not be linked. */
  readonly repository?: string;
  readonly plansUrl?: string;
}

export const projects = [
  {
    id: 'courierTracker',
    name: 'Courier Tracker API',
    year: '2024',
    stack: ['Java 17', 'Spring Boot 3', 'Spring Security', 'JWT', 'Spring Data JPA', 'OpenAPI', 'GitHub Actions'],
    repository: 'https://github.com/ErgunKargun/CourierTrackerApi',
  },
  {
    id: 'solutionCube',
    name: 'SolutionCube',
    year: '2021',
    stack: ['Java', 'Spring Boot', 'Quartz', 'MongoDB Atlas', 'Heroku'],
  },
  {
    id: 'website',
    year: '2026',
    stack: ['Claude Code', 'Astro', 'TypeScript', 'Playwright', 'GitHub Actions'],
    repository: 'https://github.com/ErgunKargun/ergunkargun.github.io',
  },
  {
    id: 'satir',
    plansUrl: 'https://line-server.ergunkargun.workers.dev',
    name: 'Satır',
    year: '2026',
    stack: ['TypeScript', 'WXT', 'IndexedDB', 'Cloudflare Workers'],
    repository: 'https://github.com/ErgunKargun/line',
  },
] as const satisfies readonly ProjectFacts[];
export type ProjectId = (typeof projects)[number]['id'];

export const education = [
  { id: 'university', start: '2011', end: '2016' },
  { id: 'highSchool', start: '2007', end: '2011' },
] as const;
export type EducationId = (typeof education)[number]['id'];
