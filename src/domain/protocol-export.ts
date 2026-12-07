import { partitionProjectsByTier, type Profile } from "./profile-schema";

export function formatLlmsTxt(profile: Profile): string {
  const { identity, starlab, projects, about, colophon } = profile;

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
    `${starlab.tagline} ${starlab.afterSubtitle}`,
    "",
    "### Swappable Agent Entries",
    ...starlab.agentEntries.map((entry) => `- **${entry.name}**: ${entry.role}`),
    "",
    "### Modular Core",
    ...starlab.modules.map((mod) => `- **${mod.name}**: ${mod.short}. ${mod.detail}`),
    "",
    "## Selected Work",
    "",
    ...flagshipProjects.map((project) => {
      const linkSuffix =
        project.links.length > 0
          ? ` | ${project.links.map((l) => `[${l.label}](${l.href})`).join(", ")}`
          : "";
      return `- **${project.name}** (${project.metricBadge}, ${project.period}): ${project.tagline}. ${project.summary}${linkSuffix}`;
    }),
    "",
    "## Daily Tools",
    "",
    ...toolProjects.map(
      (project) =>
        `- **${project.name}** (${project.metricBadge}, ${project.period}): ${project.tagline}. ${project.summary}`,
    ),
    "",
    "## About & Journey",
    "",
    about.intro,
    ...about.eras.map((era) => `- **${era.period} (${era.role})**: ${era.summary}`),
    "",
    "## Colophon & Contact",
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
