import { z } from "zod";

export const StarLabAgentEntryIdSchema = z.enum(["grok-bot", "chatgpt-dot", "codex", "gemini"]);
export type StarLabAgentEntryId = z.infer<typeof StarLabAgentEntryIdSchema>;

export const StarLabCorePillarIdSchema = z.enum(["memory", "skills", "evals", "authority"]);
export type StarLabCorePillarId = z.infer<typeof StarLabCorePillarIdSchema>;

export const StarLabLoopBeatIdSchema = z.enum(["nightly", "weekly", "judge", "sign-off"]);
export type StarLabLoopBeatId = z.infer<typeof StarLabLoopBeatIdSchema>;

export const StarLabEvolutionIdSchema = z.enum([
  "siloed-chats",
  "custom-gateways",
  "shared-context-os",
]);
export type StarLabEvolutionId = z.infer<typeof StarLabEvolutionIdSchema>;

export const AccentToneSchema = z.enum(["indigo", "amber", "teal"]);
export type AccentTone = z.infer<typeof AccentToneSchema>;

export const StarLabEvolutionStepSchema = z.object({
  id: StarLabEvolutionIdSchema,
  phase: z.string().min(1),
  title: z.string().min(1),
  detail: z.string().min(1),
  stageSummary: z.string().min(1),
});
export type StarLabEvolutionStep = z.infer<typeof StarLabEvolutionStepSchema>;

export const StarLabAgentEntrySchema = z.object({
  id: StarLabAgentEntryIdSchema,
  name: z.string().min(1),
  role: z.string().min(1),
  accent: AccentToneSchema,
});
export type StarLabAgentEntry = z.infer<typeof StarLabAgentEntrySchema>;

export const StarLabCorePillarSchema = z.object({
  id: StarLabCorePillarIdSchema,
  name: z.string().min(1),
  detail: z.string().min(1),
  accent: AccentToneSchema,
});
export type StarLabCorePillar = z.infer<typeof StarLabCorePillarSchema>;

export const StarLabLoopBeatSchema = z.object({
  id: StarLabLoopBeatIdSchema,
  cadence: z.string().min(1),
  title: z.string().min(1),
  detail: z.string().min(1),
  accent: AccentToneSchema,
});
export type StarLabLoopBeat = z.infer<typeof StarLabLoopBeatSchema>;

export const StarLabEvolutionLoopSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  beats: z.array(StarLabLoopBeatSchema).length(4),
});
export type StarLabEvolutionLoop = z.infer<typeof StarLabEvolutionLoopSchema>;

export const StarLabScenarioSchema = z.object({
  id: z.string().min(1),
  indexLabel: z.string().min(1),
  shortLabel: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  flowCaption: z.string().min(1),
  accent: AccentToneSchema,
  activeAgentIds: z.array(StarLabAgentEntryIdSchema).min(1),
  activePillarIds: z.array(StarLabCorePillarIdSchema).min(1),
  activeLoopBeatIds: z.array(StarLabLoopBeatIdSchema).min(1),
  contextPath: z.string().min(1),
  beforeState: z.string().min(1),
  afterState: z.string().min(1),
  requiresApproval: z.boolean(),
  gateActionLabel: z.string().min(1).optional(),
  gateApprovedNote: z.string().min(1).optional(),
});
export type StarLabScenario = z.infer<typeof StarLabScenarioSchema>;

export const PlaceholderMotifSchema = z.enum(["workspace", "lens", "capture"]);
export type PlaceholderMotif = z.infer<typeof PlaceholderMotifSchema>;

export const ProjectMediaSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("image"),
    src: z.string().min(1),
    alt: z.string().min(1),
  }),
  z.object({
    kind: z.literal("video"),
    src: z.string().min(1),
    alt: z.string().min(1),
  }),
  z.object({
    kind: z.literal("placeholder"),
    alt: z.string().min(1),
    placeholderLabel: z.string().min(1),
    placeholderDetail: z.string().min(1),
    motif: PlaceholderMotifSchema,
  }),
]);
export type ProjectMedia = z.infer<typeof ProjectMediaSchema>;

export const ProjectItemSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  tier: z.enum(["flagship", "tool"]),
  name: z.string().min(1),
  tagline: z.string().min(1),
  period: z.string().min(1),
  metricBadge: z.string().min(1),
  summary: z.string().min(1),
  craftNote: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1),
  media: ProjectMediaSchema,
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

export const ProfileSchema = z.object({
  version: z.string().min(1),
  updatedAt: z.string().min(1),
  identity: z.object({
    name: z.string().min(1),
    fullName: z.string().min(1),
    role: z.string().min(1),
    location: z.string().min(1),
    availability: z.string().min(1),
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
    coreLabel: z.string().min(1),
    coreSublabel: z.string().min(1),
    evolution: z.array(StarLabEvolutionStepSchema).length(3),
    agentEntries: z.array(StarLabAgentEntrySchema).length(4),
    corePillars: z.array(StarLabCorePillarSchema).length(4),
    evolutionLoop: StarLabEvolutionLoopSchema,
    scenarios: z.array(StarLabScenarioSchema).length(3),
  }),
  projects: z.array(ProjectItemSchema).min(1),
  designNotes: z.array(DesignNoteSchema).min(3),
  colophon: z.object({
    summary: z.string().min(1),
    workHistoryNote: z.string().min(1),
  }),
});

export type Profile = z.infer<typeof ProfileSchema>;

export function partitionProjectsByTier(projects: readonly ProjectItem[]): {
  flagship: ProjectItem[];
  tools: ProjectItem[];
} {
  const flagship: ProjectItem[] = [];
  const tools: ProjectItem[] = [];
  for (const project of projects) {
    if (project.tier === "flagship") {
      flagship.push(project);
    } else {
      tools.push(project);
    }
  }
  return { flagship, tools };
}
