import { describe, expect, it } from "vitest";
import { SITE_URL } from "../site-config";
import { PROFILE } from "../profile-data";
import { ProfileSchema } from "../profile-schema";
import { formatLlmsTxt, formatProfileJson } from "../protocol-export";

const first = {
  status: "published",
  slug: "sample-original",
  publishedOn: "2026-01-02",
  title: "Sample original",
  paragraphs: ["Example first paragraph."],
  exhibit: "webpilot",
};

describe("published writing", () => {
  it("keeps principles independent and rejects drafts or unapproved pieces at the public boundary", () => {
    const profile = ProfileSchema.parse({ ...PROFILE, notes: [] });
    expect(profile.designNotes.length).toBeGreaterThanOrEqual(3);
    expect(JSON.parse(formatProfileJson(profile)).notes).toEqual([]);
    expect(formatLlmsTxt(profile)).not.toMatch(/^## Notes$/m);
    for (const status of ["draft", undefined]) {
      expect(ProfileSchema.safeParse({ ...profile, notes: [{ ...first, status }] }).success).toBe(
        false,
      );
    }
  });
  it("gives each published piece a stable path and keeps the original in both protocols", () => {
    const next = {
      ...first,
      slug: "sample-update",
      title: "Sample update",
      followUpTo: first.slug,
      publishedOn: "2026-01-04",
    };
    const profile = ProfileSchema.parse({ ...PROFILE, notes: [first, next] });
    expect(JSON.parse(formatProfileJson(profile)).notes).toEqual([first, next]);
    const text = formatLlmsTxt(profile);
    expect(text).toContain(`[Sample original](${SITE_URL}/notes/sample-original/)`);
    expect(text).toContain(`[Sample update](${SITE_URL}/notes/sample-update/)`);
  });
  it("starts Personal Software independently of the StarLab series", () => {
    const comet = PROFILE.notes.find((note) => note.slug === "how-to-build-a-translation-app");
    expect(comet?.series).toBe("Personal Software · 01");
    expect(comet?.followUpTo).toBeUndefined();
    const starlab = PROFILE.notes.filter((note) => note.series?.startsWith("Evolving with Agents"));
    expect(starlab).toHaveLength(3);
    expect(starlab.map((note) => note.followUpTo)).not.toContain(comet?.slug);
  });
  it("rejects ambiguous paths and links to absent exhibits or originals", () => {
    for (const notes of [
      [first, first],
      [{ ...first, slug: "../" }],
      [{ ...first, exhibit: "snap" }],
      [{ ...first, followUpTo: "missing" }],
      [{ ...first, followUpTo: first.slug }],
    ]) {
      expect(ProfileSchema.safeParse({ ...PROFILE, notes }).success).toBe(false);
    }
  });
});
