import { partitionProjectsByTier, type Profile } from "./profile-schema";

export function formatLlmsTxt(profile: Profile): string {
  const { identity, starlab, projects, designNotes, colophon } = profile;

  const { flagship: flagshipProjects, tools: toolProjects } = partitionProjectsByTier(projects);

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
    "### Agent Entries",
    ...starlab.agentEntries.map((entry) => `- **${entry.name}**: ${entry.role}`),
    "",
    "### 4-Layer Architecture",
    ...starlab.corePillars.map((pillar) => `- **${pillar.name}**: ${pillar.detail}`),
    "",
    `### ${starlab.evolutionLoop.title}`,
    starlab.evolutionLoop.summary,
    ...starlab.evolutionLoop.beats.map(
      (beat) => `- **${beat.title}** (${beat.cadence}): ${beat.detail}`,
    ),
    "",
    "### Evolution",
    ...starlab.evolution.map((step) => `- **${step.phase} ${step.title}**: ${step.detail}`),
    "",
    "### Foundational Scenarios",
    ...starlab.scenarios.map(
      (scenario) => `- **${scenario.indexLabel} ${scenario.shortLabel}**: ${scenario.summary}`,
    ),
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
