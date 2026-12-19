import { NOTES_PATH } from "@/domain/site-config";
import type { ProjectItem, Profile, Note } from "@/domain/profile-schema";

export type SurfaceMode = "human" | "agent";
export type NavSectionId = "starlab" | "work" | "notes" | "about";
export type SectionId = "top" | "contact" | NavSectionId;

export interface NavItem {
  id: NavSectionId;
  label: string;
  path?: string;
}

const ALL_NAV_ITEMS: readonly NavItem[] = [
  { id: "starlab", label: "StarLab" },
  { id: "work", label: "Work" },
  { id: "notes", label: "Notes", path: NOTES_PATH },
  { id: "about", label: "About" },
];

const BASE_NAV_ITEMS = ALL_NAV_ITEMS.filter(({ id }) => id !== "notes");

export function hasNotesIndex(publishedCount: number) {
  return publishedCount >= 3;
}

export function primaryNavItems(publishedCount: number) {
  return publishedCount > 0 ? ALL_NAV_ITEMS : BASE_NAV_ITEMS;
}

// The directory has its own URL. Its highlights join the home page at three posts.
export function homeSections(publishedCount: number) {
  return hasNotesIndex(publishedCount) ? ALL_NAV_ITEMS : BASE_NAV_ITEMS;
}

export function resolveNavForSection(section: SectionId): NavSectionId | null {
  if (section === "contact") return "about";
  return section === "top" ? null : section;
}

export function buildSectionHashUrl(pathname: string, section: SectionId, search = ""): string {
  const cleanPath = pathname || "/";
  const cleanSearch = search ? (search.startsWith("?") ? search : `?${search}`) : "";
  if (section === "top") {
    return `${cleanPath}${cleanSearch}`;
  }
  return `${cleanPath}${cleanSearch}#${section}`;
}

export function parseSectionHash(
  hash: string,
  items: readonly NavItem[] = BASE_NAV_ITEMS,
): SectionId | null {
  const normalized = hash.replace(/^#/, "").toLowerCase();
  if (!normalized || normalized === "home" || normalized === "top") return "top";
  if (normalized === "contact") return "contact";
  if (normalized === "tools") return "work";
  if (normalized === "thinking") return "starlab";
  return items.find((item) => item.id === normalized)?.id ?? null;
}

export interface SectionPosition {
  id: SectionId;
  top: number;
}

export const READING_LINE_RATIO = 0.34;

export function resolveScrolledSection({
  scrollTop,
  viewportHeight,
  docHeight,
  sectionPositions,
}: {
  scrollTop: number;
  viewportHeight: number;
  docHeight: number;
  sectionPositions: readonly SectionPosition[];
}): SectionId {
  if (scrollTop < 160) return "top";
  if (docHeight - (scrollTop + viewportHeight) < 96) return "contact";

  const focusLine = scrollTop + viewportHeight * READING_LINE_RATIO;
  let current: SectionId = "top";
  for (const section of sectionPositions) {
    if (section.top <= focusLine) {
      current = section.id;
    }
  }
  return current;
}

export function parseInitialSurface(raw: string | null): SurfaceMode {
  return raw === "agent" ? "agent" : "human";
}

export function resolveSurfaceSearch(urlSearch: string): { agent: boolean; search: string } {
  const params = new URLSearchParams(urlSearch);
  const agent = parseInitialSurface(params.get("surface")) === "agent";
  if (agent) params.delete("surface", "agent");
  return { agent, search: agent ? params.toString() : urlSearch };
}

export function findExhibit<T extends ProjectItem>(projects: readonly T[], hash: string) {
  return projects.find((project) => hash === `#${project.slug}`);
}

export const PORTRAITS = [
  {
    slug: "green-sphere",
    agent: "codex",
    inside: "Builds steps",
    outside: "Looks for clues",
  },
  {
    slug: "purple-cube",
    agent: "gemini",
    inside: "Sorts files",
    outside: "Carries notes",
  },
  {
    slug: "orange-triangle",
    agent: "shopping-agent",
    inside: "Adds sunlight",
    outside: "Spots ideas",
  },
] as const;

export type Portrait = (typeof PORTRAITS)[number];

export function findPortrait(hash: string) {
  return PORTRAITS.find(({ slug }) => hash === `#${slug}`);
}

export function isChristmasVisit(arrival: Date): boolean {
  const calendar = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Hong_Kong",
    month: "numeric",
    day: "numeric",
  }).formatToParts(arrival);
  const month = Number(calendar.find((part) => part.type === "month")?.value);
  const day = Number(calendar.find((part) => part.type === "day")?.value);
  return month === 12 && day >= 18 && day <= 26;
}

export function newestFirst(notes: readonly Note[]) {
  return notes.toSorted((a, b) => b.publishedOn.localeCompare(a.publishedOn));
}

export function notesFor(notes: readonly Note[], exhibit?: string) {
  return notes.filter((note) => note.exhibit === exhibit);
}

export function articleLinks(profile: Profile, note: Note) {
  const exhibit = profile.projects.find(({ slug }) => slug === note.exhibit);
  const related = profile.notes.filter(
    ({ slug, followUpTo }) => slug === note.followUpTo || followUpTo === note.slug,
  );
  return { exhibit, related };
}
