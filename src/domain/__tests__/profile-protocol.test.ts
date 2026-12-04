import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PROFILE } from "@/domain/profile-data";
import { ProfileSchema } from "@/domain/profile-schema";
import { formatLlmsTxt, formatProfileJson } from "@/domain/protocol-export";
import { SITE_URL } from "@/domain/site-config";

const SRC_ROOT = path.resolve(import.meta.dirname, "../..");
const THIS_TEST_FILE = path.resolve(import.meta.filename);
const PERSONAL_PHONE_PATTERN = /(?:\x2b852[ \t-]?)?\b\d{4}[ \t-]?\d{4}\b/;
const BANNED_CODENAME_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
  { label: "internal codename speedforce", regex: /\bspeedforce\b/i },
  { label: "internal codename flashpoint", regex: /\bflashpoint\b/i },
  { label: "retired codename cortex", regex: /\bcortex\b/i },
  { label: "retired codename openclaw", regex: /\bopenclaw\b/i },
  { label: "retired codename hermes", regex: /\bhermes\b/i },
  { label: "internal codename barry", regex: /\bbarry\b/i },
];

function collectSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

describe("profile single source of truth", () => {
  it("validates against the strict Zod schema and contains no phone number or em-dashes", () => {
    const parsed = ProfileSchema.parse(PROFILE);
    const serialized = formatProfileJson(parsed);

    expect(serialized).not.toMatch(/\+\d{2,3}[\s-]?\d{4}/);
    expect(serialized).not.toMatch(PERSONAL_PHONE_PATTERN);
    expect(serialized).not.toContain("—");
    expect(parsed.identity.contact.email).toBe("ijoshwang@gmail.com");
    expect(SITE_URL).toBe("https://ijoshwang.github.io");
    expect(parsed.identity.contact.website).toBe(SITE_URL);
    expect("career" in parsed).toBe(false);
    expect("education" in parsed).toBe(false);
    expect(parsed.designNotes).toHaveLength(3);
  });

  it("curates StarLab 4-layer Operating Foundation plus WebPilot, COMET, and Snap without listing the site itself", () => {
    expect(PROFILE.starlab.id).toBe("starlab");
    expect(PROFILE.starlab.eyebrow).toBe("Operating foundation");
    expect(PROFILE.starlab.evolution).toHaveLength(3);
    expect(PROFILE.starlab.agentEntries.map((entry) => entry.name)).toEqual([
      "Grok Bot",
      "ChatGPT dot",
      "Codex",
      "Gemini",
    ]);
    expect(PROFILE.starlab.corePillars.map((pillar) => pillar.id)).toEqual([
      "memory",
      "skills",
      "evals",
      "authority",
    ]);
    expect(PROFILE.starlab.corePillars.map((pillar) => pillar.name)).toEqual([
      "Memory & Context",
      "Skills & Taste",
      "Evals & Verification",
      "Authority & Boundaries",
    ]);
    expect(PROFILE.starlab.evolutionLoop.beats.map((beat) => beat.id)).toEqual([
      "nightly",
      "weekly",
      "judge",
      "sign-off",
    ]);
    expect(PROFILE.starlab.scenarios.map((s) => s.id)).toEqual([
      "parallel-worktree-build",
      "overnight-synthesis-judge",
      "scoped-life-ops-signoff",
    ]);

    expect(PROFILE.projects.map((p) => p.id)).toEqual(["webpilot", "comet", "snap"]);
    expect(PROFILE.projects.filter((p) => p.tier === "flagship").map((p) => p.id)).toEqual([
      "webpilot",
    ]);
    expect(PROFILE.projects.filter((p) => p.tier === "tool").map((p) => p.id)).toEqual([
      "comet",
      "snap",
    ]);
    expect(PROFILE.projects.some((p) => p.id === "ijoshwang-site")).toBe(false);
  });

  it("exports /llms.txt with StarLab 4-layer foundation, overnight evolution loop, public agent entries, and works", () => {
    const llms = formatLlmsTxt(PROFILE);

    expect(llms).toContain("# Huijun (Josh) Wang | AI Builder & Full-Stack Systems Engineer");
    expect(llms).toContain("## Operating Foundation: StarLab");
    expect(llms).toContain("### Agent Entries");
    expect(llms).toContain("### 4-Layer Architecture");
    expect(llms).toContain("Memory & Context");
    expect(llms).toContain("Skills & Taste");
    expect(llms).toContain("Evals & Verification");
    expect(llms).toContain("Authority & Boundaries");
    expect(llms).toContain("### Overnight Self-Evolution Loop");
    expect(llms).toContain("04:00 HKT");
    expect(llms).toContain("Monday 05:00 HKT");
    expect(llms).toContain("Independent Judge");
    expect(llms).toContain("Grok Bot");
    expect(llms).toContain("ChatGPT dot");
    expect(llms).toContain("Codex");
    expect(llms).toContain("Gemini");
    expect(llms).toContain("Parallel Worktree Build");
    expect(llms).toContain("Overnight Synthesis & Judge Gate");
    expect(llms).toContain("Scoped Life Ops & Human Sign-Off");
    expect(llms).toContain("## Products Built on StarLab");
    expect(llms).toContain("WebPilot");
    expect(llms).toContain("COMET");
    expect(llms).toContain("Snap");
    expect(llms).toContain("## Design Notes");
    expect(llms).not.toContain("## Career History");
    expect(llms).not.toContain("## Education");
    expect(llms).not.toMatch(PERSONAL_PHONE_PATTERN);
    expect(llms).not.toContain("—");
    expect(llms).not.toMatch(/\bSpec #\d+\b/i);
  });

  it("detects a synthetic phone number with or without formatting", () => {
    const groups = ["9999", "9999"];
    expect(groups.join("")).toMatch(PERSONAL_PHONE_PATTERN);
    expect(groups.join(" ")).toMatch(PERSONAL_PHONE_PATTERN);
    expect(groups.join("-")).toMatch(PERSONAL_PHONE_PATTERN);
  });

  it("detects internal or retired codename violations while allowing public product names", () => {
    const syntheticLeaks = [
      "Powered by Speedforce Home Repo",
      "Migrated from flashpoint governance",
      "Read-only Cortex dashboard",
      "Replaced OpenClaw adapter",
      "Retired Hermes scheduler",
      "Agent Barry dispatched task",
    ];

    for (const sample of syntheticLeaks) {
      const matched = BANNED_CODENAME_PATTERNS.some(({ regex }) => regex.test(sample));
      expect(matched, `Expected banned pattern to match: ${sample}`).toBe(true);
    }

    const allowedSamples = [
      "Track one task across Grok Bot and Codex",
      "Avoid flash of unstyled content on theme switch",
    ];
    for (const sample of allowedSamples) {
      const matched = BANNED_CODENAME_PATTERNS.some(({ regex }) => regex.test(sample));
      expect(matched, `Expected allowed sample not to match: ${sample}`).toBe(false);
    }
  });

  it("keeps public source files free of phone numbers, private links, local paths, and internal codenames", () => {
    const bannedPatterns: Array<{ label: string; regex: RegExp }> = [
      { label: "HK phone prefix", regex: /\x2b852/ },
      { label: "phone-like digits", regex: PERSONAL_PHONE_PATTERN },
      { label: "private Notion URL", regex: /app\.notion\.com/i },
      { label: "local macOS home path", regex: /\/Users\// },
    ];

    const violations: string[] = [];
    for (const file of collectSourceFiles(SRC_ROOT)) {
      const content = fs.readFileSync(file, "utf8");
      const rel = path.relative(SRC_ROOT, file);
      for (const { label, regex } of bannedPatterns) {
        if (regex.test(content)) {
          violations.push(`${rel}: matched ${label}`);
        }
      }
      if (path.resolve(file) !== THIS_TEST_FILE) {
        for (const { label, regex } of BANNED_CODENAME_PATTERNS) {
          if (regex.test(content)) {
            violations.push(`${rel}: matched ${label}`);
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
