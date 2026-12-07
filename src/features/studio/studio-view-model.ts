export type ThemeMode = "light" | "dark";
export type SurfaceMode = "human" | "agent";
export type SectionId = "top" | "starlab" | "work" | "tools" | "contact";
export type NavItemId = "starlab" | "work" | "about" | "contact";

export type NavItem =
  | { id: "starlab" | "work" | "contact"; label: string; href: string; kind: "section" }
  | { id: "about"; label: string; href: string; kind: "route" };

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: "starlab", label: "StarLab", href: "/#starlab", kind: "section" },
  { id: "work", label: "Work", href: "/#work", kind: "section" },
  { id: "about", label: "About", href: "/about", kind: "route" },
  { id: "contact", label: "Contact", href: "/#contact", kind: "section" },
];

export function resolveNavForSection(section: SectionId): NavItemId | null {
  if (section === "starlab") return "starlab";
  if (section === "work" || section === "tools") return "work";
  if (section === "contact") return "contact";
  return null;
}

export function resolveActiveNav(pathname: string, section: SectionId): NavItemId | null {
  if (pathname.startsWith("/about")) return "about";
  if (pathname === "/" || pathname === "") return resolveNavForSection(section);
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
  if (scrollTop < 140) return "top";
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
