import { describe, expect, it } from "vitest";
import { PROFILE } from "@/domain/profile-data";
import { galleryProjects } from "@/domain/profile-schema";
import {
  buildSectionHashUrl,
  findExhibit,
  findPortrait,
  homeSections,
  parseInitialSurface,
  parseSectionHash,
  primaryNavItems,
  resolveNavForSection,
  resolveScrolledSection,
  resolveSurfaceSearch,
} from "../studio-view-model";

describe("studio single-page navigation view model", () => {
  it("links to the Notes directory from the first publication", () => {
    expect(primaryNavItems(0).map((item) => item.label)).toEqual(["StarLab", "Work", "About"]);
    for (const count of [1, 2, 3]) {
      const items = primaryNavItems(count);
      expect(items.map((item) => item.label)).toEqual(["StarLab", "Work", "Notes", "About"]);
      expect(items[2]?.path).toBe("/notes/");
    }
  });

  it("includes home highlights in section navigation only from the third publication", () => {
    for (const count of [0, 1, 2]) {
      expect(parseSectionHash("#notes", homeSections(count))).toBeNull();
    }
    expect(parseSectionHash("#notes", homeSections(3))).toBe("notes");
    expect(resolveNavForSection("notes")).toBe("notes");
  });

  it("maps scrolled sections cleanly to active nav items", () => {
    expect(resolveNavForSection("top")).toBeNull();
    expect(resolveNavForSection("starlab")).toBe("starlab");
    expect(resolveNavForSection("work")).toBe("work");
    expect(resolveNavForSection("about")).toBe("about");
    expect(resolveNavForSection("contact")).toBe("about");
  });

  it("builds and parses section hash URLs while preserving query parameters", () => {
    expect(buildSectionHashUrl("/", "top")).toBe("/");
    expect(buildSectionHashUrl("/", "starlab")).toBe("/#starlab");
    expect(buildSectionHashUrl("/", "work")).toBe("/#work");
    expect(buildSectionHashUrl("/", "contact", "?ref=home")).toBe("/?ref=home#contact");
    expect(buildSectionHashUrl("/", "top", "?ref=home")).toBe("/?ref=home");
    expect(parseSectionHash("#starlab")).toBe("starlab");
    expect(parseSectionHash("#tools")).toBe("work");
    expect(parseSectionHash("#thinking")).toBe("starlab");
    expect(parseSectionHash("#about")).toBe("about");
    expect(parseSectionHash("#contact")).toBe("contact");
    expect(parseSectionHash("#home")).toBe("top");
    expect(parseSectionHash("")).toBe("top");
  });

  it("leaves detail links and unfamiliar hashes to their own destinations", () => {
    expect(parseSectionHash("#webpilot")).toBeNull();
    expect(parseSectionHash("#unknown")).toBeNull();
  });

  it("resolves active section from scroll coordinates and bottom boundary", () => {
    const positions = [
      { id: "starlab" as const, top: 560 },
      { id: "work" as const, top: 1400 },
      { id: "contact" as const, top: 3200 },
    ];

    expect(
      resolveScrolledSection({
        scrollTop: 50,
        viewportHeight: 900,
        docHeight: 3700,
        sectionPositions: positions,
      }),
    ).toBe("top");

    expect(
      resolveScrolledSection({
        scrollTop: 500,
        viewportHeight: 900,
        docHeight: 3700,
        sectionPositions: positions,
      }),
    ).toBe("starlab");

    expect(
      resolveScrolledSection({
        scrollTop: 1300,
        viewportHeight: 900,
        docHeight: 3700,
        sectionPositions: positions,
      }),
    ).toBe("work");

    expect(
      resolveScrolledSection({
        scrollTop: 2800,
        viewportHeight: 900,
        docHeight: 3700,
        sectionPositions: positions,
      }),
    ).toBe("contact");
  });

  it("resolves only selected project links in gallery order", () => {
    const { selected, other } = galleryProjects(PROFILE);
    expect(selected[0]?.slug).toBe("webpilot");
    expect(other.map((project) => project.slug)).toEqual(["comet", "snap"]);
    expect(findExhibit(selected, "#webpilot")?.name).toBe("WebPilot");
    for (const hash of ["#snap", "#comet", "#work", "#unknown"]) {
      expect(findExhibit(selected, hash)).toBeUndefined();
    }
  });

  it("recognizes each portrait pair and leaves other destinations alone", () => {
    expect(findPortrait("#green-sphere")).toMatchObject({
      agent: "codex",
      inside: "Builds steps",
      outside: "Looks for clues",
    });
    expect(findPortrait("#purple-cube")).toMatchObject({
      agent: "gemini",
      inside: "Sorts files",
      outside: "Carries notes",
    });
    expect(findPortrait("#orange-triangle")).toMatchObject({
      agent: "shopping-agent",
      inside: "Adds sunlight",
      outside: "Spots ideas",
    });
    expect(findPortrait("#work")).toBeUndefined();
    expect(findPortrait("#webpilot")).toBeUndefined();
  });

  it("parses the surface query parameter safely", () => {
    expect(parseInitialSurface("agent")).toBe("agent");
    expect(parseInitialSurface("other")).toBe("human");
    expect(resolveSurfaceSearch("?surface=agent&ref=hero")).toEqual({
      agent: true,
      search: "ref=hero",
    });
    expect(resolveSurfaceSearch("?ref=hero")).toEqual({
      agent: false,
      search: "?ref=hero",
    });
  });
});
