import { galleryProjects, type Profile } from "./profile-schema";
import { WORK_SECTION_LABEL } from "./site-config";

export function formatLlmsTxt(profile: Profile): string {
  const { identity, starlab, designNotes } = profile;

  const { selected, other } = galleryProjects(profile);

  const orchestrators = starlab.agentChips.filter((chip) => chip.roleGroup === "orchestrator");
  const specialists = starlab.agentChips.filter((chip) => chip.roleGroup === "specialists");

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
    `### 1. ${starlab.coreTitle} (${starlab.coreSubtitle})`,
    ...starlab.corePillars.map((pillar) => `- **${pillar.name}**: ${pillar.detail}`),
    "",
    `### 2. ${starlab.loopTitle} (${starlab.loopSubtitle})`,
    ...starlab.loopStages.map((stage) => `- **${stage.name}**: ${stage.detail}`),
    "",
    "### Interactive Scenarios",
    ...starlab.scenarios.map((scenario) => `- **${scenario.shortLabel}**: ${scenario.summary}`),
    "",
    `## ${WORK_SECTION_LABEL}`,
    "",
    ...selected.flatMap((project) => [
      `### [${project.name}](${identity.contact.website}/#${project.slug}) (${project.period})`,
      "",
      project.summary,
      project.role,
      project.craftNote,
      project.metricBadge,
      ...(project.highlights ?? []).map((highlight) => `- ${highlight}`),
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
