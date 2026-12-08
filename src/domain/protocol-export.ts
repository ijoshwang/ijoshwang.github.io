import { partitionProjectsByTier, type Profile } from "./profile-schema";

export function formatLlmsTxt(profile: Profile): string {
  const { identity, starlab, projects, designNotes, colophon } = profile;

  const { flagship: flagshipProjects, tools: toolProjects } = partitionProjectsByTier(projects);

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
    `## Operating Foundation: ${starlab.name} (${starlab.period})`,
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
    "## Products Built on StarLab",
    "",
    ...flagshipProjects.map((project) => {
      const linkSuffix =
        project.links.length > 0
          ? ` | ${project.links.map((l) => `[${l.label}](${l.href})`).join(", ")}`
          : "";
      return `- **${project.name}** (${project.metricBadge}, ${project.period}): ${project.tagline}. ${project.summary}${linkSuffix}`;
    }),
    "",
    "## Craft & Tools Built on StarLab",
    "",
    ...toolProjects.map(
      (project) =>
        `- **${project.name}** (${project.metricBadge}, ${project.period}): ${project.tagline}. ${project.summary}`,
    ),
    "",
    "## Design Notes",
    "",
    ...designNotes.map((note) => `- **${note.title}** ${note.body}`),
    "",
    "## Colophon & Work History",
    "",
    colophon.summary,
    `${colophon.workHistoryNote} LinkedIn: ${identity.contact.linkedin} | Email: ${identity.contact.email}`,
    "",
  ];

  return lines.join("\n");
}

export function formatProfileJson(profile: Profile): string {
  return JSON.stringify(profile, null, 2);
}
