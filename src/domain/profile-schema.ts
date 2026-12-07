import { z } from "zod";

export const StarLabAgentEntryIdSchema = z.enum([
  "codex",
  "gemini",
  "grok-bot",
  "chatgpt-dot",
  "claude-code",
  "next-model",
]);
export type StarLabAgentEntryId = z.infer<typeof StarLabAgentEntryIdSchema>;

export const StarLabModuleIdSchema = z.enum(["memory", "skills", "schedule", "evolution"]);
export type StarLabModuleId = z.infer<typeof StarLabModuleIdSchema>;

export const AccentToneSchema = z.enum(["indigo", "amber", "teal"]);
export type AccentTone = z.infer<typeof AccentToneSchema>;

export const StarLabAgentEntrySchema = z.object({
  id: StarLabAgentEntryIdSchema,
  name: z.string().min(1),
  role: z.string().min(1),
  accent: AccentToneSchema,
});
export type StarLabAgentEntry = z.infer<typeof StarLabAgentEntrySchema>;

export const StarLabChaosItemSchema = z.object({
  id: z.string().min(1),
  windowLabel: z.string().min(1),
  friction: z.string().min(1),
  tag: z.string().min(1),
});
export type StarLabChaosItem = z.infer<typeof StarLabChaosItemSchema>;

export const StarLabModuleSchema = z.object({
  id: StarLabModuleIdSchema,
  name: z.string().min(1),
  short: z.string().min(1),
  detail: z.string().min(1),
  pathHint: z.string().min(1),
  accent: AccentToneSchema,
});
export type StarLabModule = z.infer<typeof StarLabModuleSchema>;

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
  status: z.string().min(1).optional(),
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

export const JourneyEraSchema = z.object({
  id: z.string().min(1),
  period: z.string().min(1),
  role: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  signal: z.string().min(1),
});
export type JourneyEra = z.infer<typeof JourneyEraSchema>;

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
    contact: z.object({
      email: z.string().email(),
      github: z.string().url(),
      linkedin: z.string().url(),
      website: z.string().url(),
    }),
  }),
  starlab: z.object({
    id: z.literal("starlab"),
    name: z.string().min(1),
    period: z.string().min(1),
    tagline: z.string().min(1),
    beforeTitle: z.string().min(1),
    beforeSubtitle: z.string().min(1),
    beforeLoadLabel: z.string().min(1),
    chaosItems: z.array(StarLabChaosItemSchema).length(4),
    afterTitle: z.string().min(1),
    afterSubtitle: z.string().min(1),
    agentEntries: z.array(StarLabAgentEntrySchema).length(4),
    onboardableAgents: z.array(StarLabAgentEntrySchema).min(1),
    modules: z.array(StarLabModuleSchema).length(4),
  }),
  projects: z.array(ProjectItemSchema).min(1),
  about: z.object({
    headline: z.string().min(1),
    intro: z.string().min(1),
    eras: z.array(JourneyEraSchema).length(4),
  }),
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
