import { z } from "zod";

export const AccentToneSchema = z.enum(["indigo", "amber", "teal"]);
export type AccentTone = z.infer<typeof AccentToneSchema>;

export const StarLabAgentIdSchema = z.enum([
  "chatgpt-dot",
  "grok-bot",
  "codex",
  "antigravity",
  "claude-code",
]);
export type StarLabAgentId = z.infer<typeof StarLabAgentIdSchema>;

export const StarLabAgentRoleGroupSchema = z.enum(["orchestrator", "specialists"]);
export type StarLabAgentRoleGroup = z.infer<typeof StarLabAgentRoleGroupSchema>;

export const StarLabCorePillarIdSchema = z.enum(["memory", "skills", "guardrails"]);
export type StarLabCorePillarId = z.infer<typeof StarLabCorePillarIdSchema>;

export const StarLabLoopStageIdSchema = z.enum(["schedules", "evals", "validation"]);
export type StarLabLoopStageId = z.infer<typeof StarLabLoopStageIdSchema>;

export const StarLabScenarioIdSchema = z.enum([
  "swap-agents",
  "daily-ops",
  "proactive-shopping",
  "self-evolution",
]);
export type StarLabScenarioId = z.infer<typeof StarLabScenarioIdSchema>;

export const StarLabBeforeSiloSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  layers: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
});
export type StarLabBeforeSilo = z.infer<typeof StarLabBeforeSiloSchema>;

export const StarLabAgentChipSchema = z.object({
  id: StarLabAgentIdSchema,
  name: z.string().min(1),
  roleGroup: StarLabAgentRoleGroupSchema,
  short: z.string().min(1),
  accent: AccentToneSchema,
});
export type StarLabAgentChip = z.infer<typeof StarLabAgentChipSchema>;

export const StarLabCorePillarSchema = z.object({
  id: StarLabCorePillarIdSchema,
  name: z.string().min(1),
  short: z.string().min(1),
  detail: z.string().min(1),
  accent: AccentToneSchema,
});
export type StarLabCorePillar = z.infer<typeof StarLabCorePillarSchema>;

export const StarLabLoopStageSchema = z.object({
  id: StarLabLoopStageIdSchema,
  name: z.string().min(1),
  short: z.string().min(1),
  detail: z.string().min(1),
  accent: AccentToneSchema,
});
export type StarLabLoopStage = z.infer<typeof StarLabLoopStageSchema>;

export const StarLabApprovalItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  scopeBadge: z.string().min(1),
});
export type StarLabApprovalItem = z.infer<typeof StarLabApprovalItemSchema>;

export const StarLabScenarioSchema = z.object({
  id: StarLabScenarioIdSchema,
  shortLabel: z.string().min(1),
  headline: z.string().min(1),
  summary: z.string().min(1),
  accent: AccentToneSchema,
  activeAgentIds: z.array(StarLabAgentIdSchema).min(1),
  activePillarIds: z.array(StarLabCorePillarIdSchema).min(1),
  activeLoopStageIds: z.array(StarLabLoopStageIdSchema),
  checkedRules: z.array(z.string().min(1)).optional(),
  orchestratorPushLabel: z.string().min(1).optional(),
  approvalItems: z.array(StarLabApprovalItemSchema).optional(),
  requiresApproval: z.boolean(),
  approveActionLabel: z.string().min(1).optional(),
  approvedNote: z.string().min(1).optional(),
  updatesCoreOnApprove: z.boolean().optional(),
});
export type StarLabScenario = z.infer<typeof StarLabScenarioSchema>;

export const ProjectMediaSchema = z.object({
  kind: z.enum(["image", "video"]),
  src: z.string().min(1),
  alt: z.string().min(1),
});
export type ProjectMedia = z.infer<typeof ProjectMediaSchema>;

export const ProjectItemSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  tier: z.enum(["flagship", "tool"]),
  name: z.string().min(1),
  tagline: z.string().min(1),
  role: z.string().min(1).optional(),
  period: z.string().min(1),
  metricBadge: z.string().min(1),
  summary: z.string().min(1),
  highlights: z.array(z.string().min(1)).optional(),
  craftNote: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1),
  media: ProjectMediaSchema.optional(),
  links: z.array(
    z.object({
      label: z.string().min(1),
      href: z.string().url(),
    }),
  ),
});
export type ProjectItem = z.infer<typeof ProjectItemSchema>;

export const DesignNoteSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  body: z.string().min(1),
});
export type DesignNote = z.infer<typeof DesignNoteSchema>;

const ProfileFields = z.object({
  version: z.string().min(1),
  updatedAt: z.string().min(1),
  identity: z.object({
    name: z.string().min(1),
    fullName: z.string().min(1),
    role: z.string().min(1),
    location: z.string().min(1),
    availability: z.string().min(1),
    bio: z.tuple([z.string().min(1), z.string().min(1)]),
    heroHeadlineLines: z.tuple([z.string().min(1), z.string().min(1)]),
    heroSubheadline: z.string().min(1),
    heroCtaLabel: z.string().min(1),
    contact: z.object({
      email: z.string().email(),
      github: z.string().url(),
      linkedin: z.string().url(),
      website: z.string().url(),
    }),
  }),
  starlab: z.object({
    id: z.literal("starlab"),
    eyebrow: z.string().min(1),
    name: z.string().min(1),
    period: z.string().min(1),
    tagline: z.string().min(1),
    summary: z.string().min(1),
    beforeTitle: z.string().min(1),
    beforeSubtitle: z.string().min(1),
    beforeHumanLabel: z.string().min(1),
    beforeHumanSummary: z.string().min(1),
    beforeLoadLabel: z.string().min(1),
    beforeSilos: z.array(StarLabBeforeSiloSchema).length(3),
    bridgeRulesLabel: z.string().min(1),
    bridgeLabel: z.string().min(1),
    externalLayerLabel: z.string().min(1),
    osTitle: z.string().min(1),
    osSubtitle: z.string().min(1),
    agentChips: z.array(StarLabAgentChipSchema).length(5),
    coreTitle: z.string().min(1),
    coreSubtitle: z.string().min(1),
    corePillars: z.array(StarLabCorePillarSchema).length(3),
    loopTitle: z.string().min(1),
    loopSubtitle: z.string().min(1),
    loopStages: z.array(StarLabLoopStageSchema).length(3),
    scenarios: z.array(StarLabScenarioSchema).length(4),
  }),
  projects: z.array(ProjectItemSchema).min(1),
  gallery: z.array(z.string().min(1)).min(1),
  designNotes: z.array(DesignNoteSchema).min(3),
  colophon: z.object({
    summary: z.string().min(1),
    workHistoryNote: z.string().min(1),
  }),
});

export const ProfileSchema = ProfileFields.refine(
  ({ projects, gallery }) => {
    const bySlug = new Map(projects.map((project) => [project.slug, project]));
    return (
      bySlug.size === projects.length &&
      new Set(gallery).size === gallery.length &&
      gallery.every((slug) => bySlug.get(slug)?.role)
    );
  },
  { path: ["gallery"], message: "Each exhibit needs a unique project slug and a role." },
);

export type Profile = z.infer<typeof ProfileSchema>;

export function galleryProjects({ projects, gallery }: Pick<Profile, "projects" | "gallery">) {
  const selected = gallery.map((slug) => {
    const exhibit = projects.find((project) => project.slug === slug);
    if (!exhibit?.role) throw new Error(`Missing exhibit or role for ${slug}.`);
    return { ...exhibit, role: exhibit.role };
  });
  const other = projects.filter((project) => !gallery.includes(project.slug));
  return { selected, other };
}
