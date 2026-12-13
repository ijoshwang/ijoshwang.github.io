export const SITE_URL = "https://ijoshwang.github.io" as const;

export function notePath(slug: string) {
  return `/notes/${slug}/`;
}

export const WORK_SECTION_LABEL = "Selected work";
