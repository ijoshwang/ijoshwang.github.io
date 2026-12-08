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
    "### Swappable Agents",
    ...starlab.agentRoles.map(
      (role) =>
        `- **${role.name}** (${role.examples.join(", ")}, etc.): ${role.short}. ${role.detail}`,
    ),
    "",
    "### Shared OS Core",
    ...starlab.corePillars.map(
      (pillar) => `- **${pillar.name}**: ${pillar.short}. ${pillar.detail}`,
    ),
    "",
    "### Deterministic Runtime & Evolution Loop",
    ...starlab.loopStages.map((stage) => `- **${stage.name}**: ${stage.short}. ${stage.detail}`),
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
