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
  resolveActiveNav,
  resolveNavForSection,
  resolveScrolledSection,
} from "../studio-view-model";

describe("studio navigation view model", () => {
  it("exposes four minimal top-level nav items with dedicated About route", () => {
    expect(PRIMARY_NAV_ITEMS.map((item) => item.id)).toEqual([
      "starlab",
      "work",
      "about",
      "contact",
    ]);
    expect(PRIMARY_NAV_ITEMS.find((item) => item.id === "about")?.kind).toBe("route");
  });

  it("maps scrolled sections and routes cleanly to active nav items", () => {
    expect(resolveNavForSection("top")).toBeNull();
    expect(resolveNavForSection("starlab")).toBe("starlab");
    expect(resolveNavForSection("work")).toBe("work");
    expect(resolveNavForSection("tools")).toBe("work");
    expect(resolveNavForSection("contact")).toBe("contact");

    expect(resolveActiveNav("/about", "top")).toBe("about");
    expect(resolveActiveNav("/about/", "contact")).toBe("about");
    expect(resolveActiveNav("/", "starlab")).toBe("starlab");
  });

  it("builds and parses section hash URLs while preserving query parameters", () => {
    expect(buildSectionHashUrl("/", "top")).toBe("/");
    expect(buildSectionHashUrl("/", "starlab")).toBe("/#starlab");
    expect(buildSectionHashUrl("/", "work")).toBe("/#work");
    expect(buildSectionHashUrl("/", "contact", "?theme=light")).toBe("/?theme=light#contact");
    expect(parseSectionHash("#starlab")).toBe("starlab");
    expect(parseSectionHash("#tools")).toBe("tools");
    expect(parseSectionHash("#unknown")).toBe("top");
  });

  it("resolves active section from scroll coordinates and bottom boundary", () => {
    const positions = [
      { id: "starlab" as const, top: 460 },
      { id: "work" as const, top: 1200 },
      { id: "tools" as const, top: 1850 },
      { id: "contact" as const, top: 2400 },
    ];

    expect(
      resolveScrolledSection({
        scrollTop: 50,
        viewportHeight: 900,
        docHeight: 2800,
        sectionPositions: positions,
      }),
    ).toBe("top");

    expect(
      resolveScrolledSection({
        scrollTop: 420,
        viewportHeight: 900,
        docHeight: 2800,
        sectionPositions: positions,
      }),
    ).toBe("starlab");

    expect(
      resolveScrolledSection({
        scrollTop: 1100,
        viewportHeight: 900,
        docHeight: 2800,
        sectionPositions: positions,
      }),
    ).toBe("work");

    expect(
      resolveScrolledSection({
        scrollTop: 1950,
        viewportHeight: 900,
        docHeight: 2800,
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
    const { pins, spacing } = buildPinGrid(1200, 440);
    expect(spacing).toBe(32);
    expect(pins.length).toBeGreaterThan(150);
    expect(pins.every((pin) => pin.x >= 0 && pin.x <= 1200 && pin.y >= 0 && pin.y <= 440)).toBe(
      true,
    );

    const fallback = { r: 0, g: 0, b: 0 };
    expect(parseCssColor("#4f46e5", fallback)).toEqual({ r: 79, g: 70, b: 229 });
    expect(parseCssColor("rgb(13, 148, 136)", fallback)).toEqual({ r: 13, g: 148, b: 136 });
    expect(parseCssColor("invalid", fallback)).toEqual(fallback);
    expect(wrapAngle(Math.PI * 3)).toBeCloseTo(Math.PI, 5);
  });
});
