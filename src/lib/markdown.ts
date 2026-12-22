import type { Resume } from '../data/resume.ts';
import { getUi } from '../i18n/index.ts';

const bullets = (items: readonly string[]) => items.map((item) => `- ${item}`).join('\n');

/** The resume as GitHub Flavored Markdown, in the same order as the PDF. */
export function resumeToMarkdown(resume: Resume, site: string) {
  const ui = getUi(resume.locale);
  const text = ui.resume;

  const roles = resume.roles.map((role) =>
    [
      `### ${role.title}, ${role.company}`,
      `**${role.startLabel} – ${role.endLabel}** | ${role.context}, ${role.location}`,
      role.summary,
      bullets(role.highlights),
      `**${ui.experience.technologies}:** ${role.stack.join(', ')}`,
    ].join('\n\n'),
  );

  const projects = resume.projects.map((project) =>
    [
      `### ${project.name}`,
      `**${project.year}** | ${project.kind}${project.repository ? ` | [${ui.projects.source}](${project.repository})` : ''}`,
      project.description,
      `**${ui.projects.technologies}:** ${project.stack.join(', ')}`,
    ].join('\n\n'),
  );

  const education = resume.education.map((entry) =>
    [
      `### ${entry.degree}, ${entry.school}`,
      `**${entry.start} – ${entry.end}** | ${entry.location}`,
      ...(entry.note ? [entry.note] : []),
    ].join('\n\n'),
  );

  const parts = [
    `# ${resume.name}`,
    `**${resume.position}**`,
    `${resume.location} | [LinkedIn](${resume.links.linkedin}) | [GitHub](${resume.links.github}) | [${text.website}](${site})`,

    `## ${text.summary}`,
    resume.summary,

    `## ${text.experience}`,
    ...roles,

    `## ${ui.ai.resumeTitle}`,
    resume.ai.intro,
    bullets([
      ...resume.ai.stages.map((stage) => `**${stage.title}:** ${stage.items.join(', ')}`),
      `**${ui.ai.tools}:** ${resume.ai.tools.join(', ')}`,
    ]),

    `## ${text.skills}`,
    bullets(
      resume.skillGroups.map((group) => `**${group.label}:** ${group.items.map((item) => item.label).join(', ')}`),
    ),

    `## ${text.projects}`,
    ...projects,

    `## ${text.education}`,
    ...education,

    `## ${text.languages}`,
    bullets(resume.languages.map((language) => `${language.name} (${language.level})`)),

    `## ${text.interests}`,
    resume.interests,

    '---',
    `${text.updated}: ${resume.updated.label}. ${text.generatedFrom} <${site}>`,
  ];

  return `${parts.join('\n\n')}\n`;
}
