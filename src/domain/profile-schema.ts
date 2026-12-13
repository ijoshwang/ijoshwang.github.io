import { z } from "zod";

export const AccentToneSchema = z.enum(["indigo", "amber", "teal"]);
export type AccentTone = z.infer<typeof AccentToneSchema>;

export const StarLabAgentIdSchema = z.enum([
  "chatgpt-dot",
  "grok-bot",
  "codex",
  "gemini",
  "shopping-agent",
]);
export type StarLabAgentId = z.infer<typeof StarLabAgentIdSchema>;

export const StarLabAgentRoleGroupSchema = z.enum(["orchestrator", "specialists"]);
export type StarLabAgentRoleGroup = z.infer<typeof StarLabAgentRoleGroupSchema>;

export const StarLabCorePillarIdSchema = z.enum(["memory", "skills", "guardrails"]);
export type StarLabCorePillarId = z.infer<typeof StarLabCorePillarIdSchema>;

export const StarLabLoopStageIdSchema = z.enum(["schedules", "evals", "validation"]);
export type StarLabLoopStageId = z.infer<typeof StarLabLoopStageIdSchema>;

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

const MomentIdSchema = z.enum(["brief", "console", "coding", "cart", "journal"]);
export type MomentId = z.infer<typeof MomentIdSchema>;

const ScriptedChatSchema = z.object({
  agentId: StarLabAgentIdSchema,
  project: z.enum(["Snap", "COMET"]).optional(),
  greeting: z.string().min(1).optional(),
  prompt: z.string().min(1),
  reply: z.string().min(1),
  followUp: z.string().min(1).optional(),
});
export type ScriptedChat = z.infer<typeof ScriptedChatSchema>;

const StarLabMomentSchema = z.object({
  id: MomentIdSchema,
  time: z.enum(["07:30", "08:15", "10:00", "17:30", "22:00"]),
  title: z.string().min(1),
  tab: z.string().min(1),
  agentId: StarLabAgentIdSchema,
  action: z.string().min(1),
  note: z.string().min(1),
  reads: z.array(MomentIdSchema),
  chats: z.array(ScriptedChatSchema).min(1).max(2),
});
export type StarLabMoment = z.infer<typeof StarLabMomentSchema>;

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
  highlights: z.array(z.string().min(1)).optional(),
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
    agentChips: z
      .array(StarLabAgentChipSchema)
      .length(5)
      .refine(
        (chips) => new Set(chips.map(({ id }) => id)).size === chips.length,
        "Each agent needs a distinct ID.",
      ),
    coreTitle: z.string().min(1),
    coreSubtitle: z.string().min(1),
    corePillars: z.array(StarLabCorePillarSchema).length(3),
    loopTitle: z.string().min(1),
    loopSubtitle: z.string().min(1),
    loopStages: z.array(StarLabLoopStageSchema).length(3),
    dayTitle: z.string().min(1),
    dayDescription: z.string().min(1),
    moments: z
      .array(StarLabMomentSchema)
      .length(5)
      .refine(
        (moments) => new Set(moments.map(({ id }) => id)).size === moments.length,
        "Each moment needs a distinct ID.",
      )
      .refine(
        (moments) =>
          moments.every(({ reads }, i) =>
            reads.every((source) => moments.slice(0, i).some(({ id }) => id === source)),
          ),
        "A moment can only read notes from earlier in the day.",
      ),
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
