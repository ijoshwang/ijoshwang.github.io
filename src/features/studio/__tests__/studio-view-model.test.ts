import { describe, expect, it } from "vitest";
import { PROFILE } from "@/domain/profile-data";
import { partitionProjectsByTier } from "@/domain/profile-schema";
import { buildPinGrid, parseCssColor, wrapAngle } from "../magnetic-field-engine";
import {
  buildSectionHashUrl,
  parseInitialSurface,
  parseInitialTheme,
  parseSectionHash,
  PRIMARY_NAV_ITEMS,
  resolveNavForSection,
  resolveScrolledSection,
} from "../studio-view-model";

describe("studio single-page navigation view model", () => {
  it("exposes four minimal top-level section anchors starting with StarLab foundation", () => {
    expect(PRIMARY_NAV_ITEMS.map((item) => item.id)).toEqual([
      "starlab",
      "work",
      "thinking",
      "contact",
    ]);
  });

  it("maps scrolled sections cleanly to active nav items", () => {
    expect(resolveNavForSection("top")).toBeNull();
    expect(resolveNavForSection("starlab")).toBe("starlab");
    expect(resolveNavForSection("work")).toBe("work");
    expect(resolveNavForSection("tools")).toBe("work");
    expect(resolveNavForSection("thinking")).toBe("thinking");
    expect(resolveNavForSection("contact")).toBe("contact");
  });

  it("builds and parses section hash URLs while preserving query parameters", () => {
    expect(buildSectionHashUrl("/", "top")).toBe("/");
    expect(buildSectionHashUrl("/", "starlab")).toBe("/#starlab");
    expect(buildSectionHashUrl("/", "work")).toBe("/#work");
    expect(buildSectionHashUrl("/", "thinking", "?theme=dark")).toBe("/?theme=dark#thinking");
    expect(buildSectionHashUrl("/", "top", "?theme=dark")).toBe("/?theme=dark");
    expect(parseSectionHash("#starlab")).toBe("starlab");
    expect(parseSectionHash("#tools")).toBe("tools");
    expect(parseSectionHash("#unknown")).toBe("top");
  });

  it("resolves active section from scroll coordinates and bottom boundary", () => {
    const positions = [
      { id: "starlab" as const, top: 560 },
      { id: "work" as const, top: 1400 },
      { id: "tools" as const, top: 2100 },
      { id: "thinking" as const, top: 2700 },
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

  it("partitions projects cleanly by flagship and tool tiers", () => {
    const { flagship, tools } = partitionProjectsByTier(PROFILE.projects);
    expect(flagship.map((project) => project.id)).toEqual(["webpilot"]);
    expect(tools.map((project) => project.id)).toEqual(["comet", "snap"]);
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
