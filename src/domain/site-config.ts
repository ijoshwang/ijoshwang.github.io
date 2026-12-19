export const SITE_URL = "https://ijoshwang.github.io" as const;

export const NOTES_PATH = "/notes/";

export function notePath(slug: string) {
  return `${NOTES_PATH}${slug}/`;
}

export const WORK_SECTION_LABEL = "Selected work";

export const GA_MEASUREMENT_ID = "G-ZMRVGPYHV3" as const;
