export type ThemeMode = "light" | "dark";
export type SurfaceMode = "human" | "agent";
export type SectionId = "top" | "starlab" | "work" | "tools" | "thinking" | "contact";
export type NavSectionId = "starlab" | "work" | "thinking" | "contact";

export interface NavItem {
  id: NavSectionId;
  label: string;
  href: string;
}

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: "starlab", label: "StarLab", href: "/#starlab" },
  { id: "work", label: "Work", href: "/#work" },
  { id: "thinking", label: "Thinking", href: "/#thinking" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export function resolveNavForSection(section: SectionId): NavSectionId | null {
  if (section === "starlab") return "starlab";
  if (section === "work" || section === "tools") return "work";
  if (section === "thinking") return "thinking";
  if (section === "contact") return "contact";
  return null;
}

export function buildSectionHashUrl(pathname: string, section: SectionId, search = ""): string {
  const cleanPath = pathname || "/";
  const cleanSearch = search ? (search.startsWith("?") ? search : `?${search}`) : "";
  if (section === "top") {
    return `${cleanPath}${cleanSearch}`;
  }
  return `${cleanPath}${cleanSearch}#${section}`;
}

export function parseSectionHash(hash: string): SectionId {
  const normalized = hash.replace(/^#/, "").toLowerCase();
  if (
    normalized === "starlab" ||
    normalized === "work" ||
    normalized === "tools" ||
    normalized === "thinking" ||
    normalized === "contact"
  ) {
    return normalized;
  }
  return "top";
}

export interface SectionPosition {
  id: SectionId;
  top: number;
}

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

  const focusLine = scrollTop + viewportHeight * 0.34;
  let current: SectionId = "top";
  for (const section of sectionPositions) {
    if (section.top <= focusLine) {
      current = section.id;
    }
  }
  return current;
}

export function parseInitialTheme(raw: string | null): ThemeMode {
  return raw === "dark" ? "dark" : "light";
}

export function parseInitialSurface(raw: string | null): SurfaceMode {
  return raw === "agent" ? "agent" : "human";
}
