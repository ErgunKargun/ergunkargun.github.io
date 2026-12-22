import type { EducationId, ProjectId, RoleId, SkillGroupId, Term } from '../facts.ts';

/**
 * Everything about the resume that has to be written once per language.
 *
 * Because the records below are keyed by the ids in `facts.ts`, adding a role,
 * project or skill group there makes the type checker point at each language that
 * still needs a text for it.
 */
export interface ResumeProse {
  /** Title and employer in one natural phrase. */
  position: string;
  location: string;
  /** Opening paragraph of the resume. `{aiTools}` stands for the list in `facts.ts`. */
  summary: `${string}{aiTools}${string}`;
  roles: Record<RoleId, RoleProse>;
  skills: Record<SkillGroupId, string>;
  terms: Record<Term, string>;
  ai: AiProse;
  projects: Record<ProjectId, ProjectProse>;
  education: Record<EducationId, EducationProse>;
  languages: readonly { name: string; level: string }[];
  interests: string;
}

export interface RoleProse {
  title: string;
  /** What the company is, for readers who do not know it. */
  context: string;
  location: string;
  summary: string;
  highlights: readonly string[];
}

export interface AiProse {
  /** The field itself, as a keyword for search engines. */
  name: string;
  intro: string;
  stages: readonly { title: string; items: readonly string[] }[];
  principle: string;
}

export interface ProjectProse {
  /** Only needed when the name itself is translated. */
  name?: string;
  kind: string;
  description: string;
  /** The problem it solves and how. */
  detail: string;
}

export interface EducationProse {
  school: string;
  degree: string;
  location: string;
  note?: string;
}
