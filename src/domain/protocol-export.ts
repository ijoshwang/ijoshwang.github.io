import { galleryProjects, type Profile, type ProjectMedia } from "./profile-schema";
import { notePath, WORK_SECTION_LABEL } from "./site-config";

function pianoCredit(piano: ProjectMedia["piano"]) {
  if (!piano) return [];
  const { credit, name, source, license, licenseUrl, modifications } = piano;
  return [
    `- Piano samples by ${credit}, [${name}](${source}) ([${license}](${licenseUrl})), ${modifications}.`,
  ];
}

export function formatLlmsTxt(profile: Profile): string {
  const { identity, starlab, designNotes } = profile;

  const { selected, other } = galleryProjects(profile);

  const orchestrators = starlab.agentChips.filter((chip) => chip.roleGroup === "orchestrator");
  const specialists = starlab.agentChips.filter((chip) => chip.roleGroup === "specialists");

  const agents = new Map(starlab.agentChips.map(({ id, name }) => [id, name]));
  const notes = new Map(starlab.moments.map(({ id, note }) => [id, note]));

  const lines: string[] = [
    `# ${identity.fullName} | ${identity.role}`,
    "",
    `> ${identity.heroHeadlineLines.join(" ")} ${identity.heroSubheadline}`,
    "",
    `- **Location:** ${identity.location}`,
    `- **Availability:** ${identity.availability}`,
    `- **Website:** ${identity.contact.website}`,
    `- **GitHub:** ${identity.contact.github}`,
    `- **LinkedIn:** ${identity.contact.linkedin}`,
    `- **Email:** ${identity.contact.email}`,
    `- **Updated:** ${profile.updatedAt}`,
    "",
    `## ${starlab.name}`,
    "",
    `${starlab.tagline} ${starlab.summary}`,
    "",
    "### External Layer: Active Agents",
    `- **Orchestrator**: ${orchestrators.map((item) => item.name).join(", ")} (daily coordinator & mobile ops)`,
    `- **Specialist Agents**: ${specialists.map((item) => item.name).join(", ")} (coding, research & domain execution)`,
    "",
    `### ${starlab.coreTitle} (${starlab.coreSubtitle})`,
    ...starlab.corePillars.map((pillar) => `- **${pillar.name}**: ${pillar.detail}`),
    "",
    `### ${starlab.loopTitle} (${starlab.loopSubtitle})`,
    ...starlab.loopStages.map((stage) => `- **${stage.name}**: ${stage.detail}`),
    "",
    `### ${starlab.exampleLabel}`,
    ...starlab.workspaces.flatMap(({ agentId, examples }) =>
      examples.map(
        ({ project, topic, kind, path, earlier, current }) =>
          `- **${project} · ${topic}** (${agents.get(agentId)}, ${kind}, ${path}). Earlier version: ${earlier} Current version: ${current}`,
      ),
    ),
    "",
    `### ${starlab.dayTitle}`,
    "",
    starlab.dayDescription,
    "",
    ...starlab.moments.flatMap(({ time, title, chats, reads, note }) => [
      `#### ${time} · ${title}`,
      ...(reads.length ? [`- Reads: ${reads.map((id) => notes.get(id)).join(", ")}`] : []),
      ...chats.flatMap(({ agentId, project, greeting, prompt, reply, followUp }) => {
        const agent = agents.get(agentId);
        return [
          `- **${agent}${project ? ` (${project})` : ""}**`,
          ...(greeting ? [`  - ${agent}: ${greeting}`] : []),
          `  - Josh: ${prompt}`,
          `  - ${agent}: ${reply}`,
          ...(followUp ? [`  - ${agent}: ${followUp}`] : []),
        ];
      }),
      `- Sample note: ${note}`,
      "",
    ]),
    `## ${WORK_SECTION_LABEL}`,
    "",
    ...selected.flatMap((project) => [
      `### [${project.name}](${identity.contact.website}/#${project.slug}) (${project.period})`,
      "",
      project.tagline,
      project.summary,
      project.role,
      project.craftNote,
      project.metricCaption
        ? `${project.metricCaption} · ${project.metricBadge}`
        : project.metricBadge,
      ...(project.highlights ?? []).map((highlight) => `- ${highlight}`),
      ...pianoCredit(project.media?.piano),
      ...project.links.map((link) => `- [${link.label}](${link.href})`),
      "",
    ]),
    "## Other projects",
    "",
    ...other.map(
      (project) =>
        `- **${project.name}** (${project.metricBadge}, ${project.period}): ${project.tagline}. ${project.summary}`,
    ),
    "",
    ...(profile.notes.length
      ? [
          "## Notes",
          "",
          ...profile.notes.map(
            ({ slug, title, publishedOn }) =>
              `- [${title}](${identity.contact.website}${notePath(slug)}) · ${publishedOn}`,
          ),
          "",
        ]
      : []),
    "## About",
    "",
    ...identity.bio.flatMap((paragraph) => [paragraph, ""]),
    "## Design Notes",
    "",
    ...designNotes.map((note) => `- **${note.title}** ${note.body}`),
    "",
  ];

  return lines.join("\n");
}

export function formatProfileJson(profile: Profile): string {
  return JSON.stringify(profile, null, 2);
}
