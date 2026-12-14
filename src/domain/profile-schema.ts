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

const ExampleFileSchema = z.object({
  project: z.string().min(1),
  topic: z.string().min(1),
  kind: z.enum(["Memory", "Skills", "Context"]),
  path: z.string().regex(/^[a-z-]+\/[a-z-]+\.md$/),
  earlier: z.string().min(1),
  current: z.string().min(1),
});

export type ExampleKind = z.infer<typeof ExampleFileSchema>["kind"];

const WorkspaceSchema = z.object({
  agentId: z.enum(["codex", "gemini", "shopping-agent"]),
  examples: z.array(ExampleFileSchema).length(3),
});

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

const WorkImage = z.string().regex(/^\/work\/[a-z0-9-]+\/[a-z0-9-]+\.(?:webp|png)$/);
const GalleryImage = z.object({ name: z.string().min(1), src: WorkImage });
const GalleryEntry = z.union([
  GalleryImage.extend({ note: z.string().min(1) }),
  GalleryImage.extend({
    id: z.enum(["coast", "hong-kong", "yellow", "parked"]),
    thumbnail: WorkImage,
    source: z.url(),
    credit: z.string().min(1),
    license: z.string().min(1),
  }),
]);

export type Photo = Extract<z.infer<typeof GalleryEntry>, { thumbnail: string }>;
export type LaunchPage = Extract<z.infer<typeof GalleryEntry>, { note: string }>;

export const ProjectMediaSchema = z.object({
  piano: z
    .object({
      credit: z.string().min(1),
      name: z.string().min(1),
      source: z.url(),
      license: z.string().min(1),
      licenseUrl: z.url(),
      modifications: z.string().min(1),
    })
    .optional(),
  kind: z.enum(["image", "video"]),
  src: z.string().min(1),
  alt: z.string().min(1),
  gallery: z
    .array(GalleryEntry)
    .min(1)
    .refine(
      (images) => new Set(images.map(({ src }) => src)).size === images.length,
      "Each supporting image needs its own path.",
    )
    .readonly()
    .optional(),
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
  metricCaption: z.string().min(1).optional(),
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

const ExhibitSlug = z.enum(["webpilot", "survey-editor", "phone-launch", "ai-annotation"]);

const NoteSchema = z.strictObject({
  status: z.literal("published"),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  publishedOn: z.iso.date(),
  title: z.string().trim().min(1),
  paragraphs: z.array(z.string().trim().min(1)).min(1),
  exhibit: ExhibitSlug.optional(),
  followUpTo: z.string().min(1).optional(),
});
export type Note = z.infer<typeof NoteSchema>;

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
    exampleLabel: z.string().min(1),
    workspaces: z
      .array(WorkspaceSchema)
      .length(3)
      .refine(
        (workspaces) =>
          new Set(workspaces.map(({ agentId }) => agentId)).size === workspaces.length &&
          new Set(workspaces.flatMap(({ examples }) => examples.map(({ path }) => path))).size ===
            9,
        "Each workspace needs its own agent and distinct example files.",
      ),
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
          new Set(moments.map(({ agentId }) => agentId)).size === moments.length &&
          moments.every(({ agentId, chats }) => chats.some((chat) => chat.agentId === agentId)),
        "Each agent needs a distinct moment with its own chat.",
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
  gallery: z.array(ExhibitSlug).min(1),
  notes: z.array(NoteSchema),
  designNotes: z.array(DesignNoteSchema).min(3),
  colophon: z.object({
    summary: z.string().min(1),
    workHistoryNote: z.string().min(1),
  }),
});

export function samplePhotos(project: ProjectItem) {
  return project.media?.gallery?.filter((entry): entry is Photo => "thumbnail" in entry) ?? [];
}

export function launchPages(project: ProjectItem) {
  return project.media?.gallery?.filter((entry): entry is LaunchPage => "note" in entry) ?? [];
}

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
)
  .refine(
    ({ projects }) =>
      projects.every((project) => {
        if (project.slug === "phone-launch") {
          return (
            !!project.media?.piano &&
            launchPages(project).length === 4 &&
            project.media.gallery?.length === 4
          );
        }
        if (project.slug === "ai-annotation") {
          return (
            new Set(samplePhotos(project).map(({ id }) => id)).size === 4 &&
            project.media?.gallery?.length === 4
          );
        }
        return true;
      }),
    {
      path: ["projects"],
      message: "Expected four launch captures with piano credits and four distinct sample photos.",
    },
  )
  .refine(
    ({ notes, gallery }) => {
      const bySlug = new Map(notes.map((note) => [note.slug, note]));
      return (
        bySlug.size === notes.length &&
        notes.every(({ exhibit, followUpTo, publishedOn }) => {
          if (exhibit && !gallery.includes(exhibit)) return false;
          if (!followUpTo) return true;
          const original = bySlug.get(followUpTo);
          return original && original.publishedOn < publishedOn;
        })
      );
    },
    {
      path: ["notes"],
      message: "Notes require unique paths, selected exhibits and earlier originals.",
    },
  );

export type Profile = z.infer<typeof ProfileSchema>;

export function galleryProjects({ projects, gallery }: Pick<Profile, "projects" | "gallery">) {
  const selected = gallery.map((slug) => {
    const exhibit = projects.find((project) => project.slug === slug);
    if (!exhibit?.role) throw new Error(`Missing exhibit or role for ${slug}.`);
    return { ...exhibit, slug, role: exhibit.role };
  });
  const other = projects.filter((project) => !gallery.some((slug) => slug === project.slug));
  return { selected, other };
}

export type Exhibit = ReturnType<typeof galleryProjects>["selected"][number];
