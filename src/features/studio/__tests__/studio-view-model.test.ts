import { describe, expect, it } from "vitest";
import { PROFILE } from "@/domain/profile-data";
import { galleryProjects } from "@/domain/profile-schema";
import { buildPinGrid, parseCssColor, wrapAngle } from "../magnetic-field-engine";
import {
  buildSectionHashUrl,
  findExhibit,
  parseInitialSurface,
  parseInitialTheme,
  parseSectionHash,
  PRIMARY_NAV_ITEMS,
  resolveNavForSection,
  resolveScrolledSection,
} from "../studio-view-model";

describe("studio single-page navigation view model", () => {
  it("exposes StarLab, Work, and About in reading order", () => {
    expect(PRIMARY_NAV_ITEMS.map((item) => item.label)).toEqual(["StarLab", "Work", "About"]);
    expect(PRIMARY_NAV_ITEMS.map((item) => item.id)).toEqual(["starlab", "work", "about"]);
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
    expect(buildSectionHashUrl("/", "contact", "?theme=dark")).toBe("/?theme=dark#contact");
    expect(buildSectionHashUrl("/", "top", "?theme=dark")).toBe("/?theme=dark");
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

  it("parses theme and surface query parameters safely", () => {
    expect(parseInitialTheme("dark")).toBe("dark");
    expect(parseInitialTheme(null)).toBe("light");
    expect(parseInitialSurface("agent")).toBe("agent");
    expect(parseInitialSurface("other")).toBe("human");
  });
});

describe("magnetic light field engine", () => {
  it("builds a bounded symmetric pin lattice and parses CSS colors safely", () => {
    const { pins, spacing } = buildPinGrid(1200, 540);
    expect(spacing).toBe(32);
    expect(pins.length).toBeGreaterThan(200);
    expect(pins.every((pin) => pin.x >= 0 && pin.x <= 1200 && pin.y >= 0 && pin.y <= 540)).toBe(
      true,
    );

    const fallback = { r: 0, g: 0, b: 0 };
    expect(parseCssColor("#4f46e5", fallback)).toEqual({ r: 79, g: 70, b: 229 });
    expect(parseCssColor("rgb(13, 148, 136)", fallback)).toEqual({ r: 13, g: 148, b: 136 });
    expect(parseCssColor("invalid", fallback)).toEqual(fallback);
    expect(wrapAngle(Math.PI * 3)).toBeCloseTo(Math.PI, 5);
  });
});
