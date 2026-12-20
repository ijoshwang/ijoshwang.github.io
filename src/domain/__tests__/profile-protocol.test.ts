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
  { label: "internal codename flashpoint", regex: /\bflashpoint\b/i },
  { label: "retired codename cortex", regex: /\bcortex\b/i },
  { label: "retired codename openclaw", regex: /\bopenclaw\b/i },
  { label: "internal codename barry", regex: /\bbarry\b/i },
];

// The essay credits the public project already named in the timeline's logo credits.
// Allow that single attribution only. All other uses of the retired name still fail.
const publicCredit = "I borrowed a few ideas from OpenClaw and LLM Wiki.";
function checkCodenamesIn(file: string, text: string) {
  return file === "domain/starlab-setup-note.ts" ? text.replace(publicCredit, "") : text;
}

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

describe("profile protocol and privacy boundaries", () => {
  it("validates against the strict Zod schema and preserves JSON export invariants", () => {
    const parsed = ProfileSchema.parse(PROFILE);
    const serialized = formatProfileJson(parsed);

    expect(serialized).not.toMatch(/\+\d{2,3}[\s-]?\d{4}/);
    expect(serialized).not.toMatch(PERSONAL_PHONE_PATTERN);
    expect(serialized).not.toContain("—");
    expect(parsed.version).toMatch(/^4\.\d+\.\d+$/);
    expect(formatLlmsTxt(parsed)).toContain(parsed.updatedAt);
    expect(parsed.identity.contact.website).toBe(SITE_URL);
    expect("career" in parsed).toBe(false);
    expect("education" in parsed).toBe(false);
  });

  it("exports /llms.txt matching the structural protocol contract without leaking private fields", () => {
    const llms = formatLlmsTxt(PROFILE);

    expect(llms).toContain(`# ${PROFILE.identity.fullName} | ${PROFILE.identity.role}`);
    expect(llms).toContain(`## ${PROFILE.starlab.name}`);
    expect(llms).toContain(`${PROFILE.starlab.tagline} ${PROFILE.starlab.summary}`);
    expect(llms).toContain("## Selected work");
    expect(llms).not.toContain("Products Built on StarLab");
    for (const pillar of PROFILE.starlab.corePillars) {
      expect(llms).toContain(pillar.name);
    }
    for (const project of PROFILE.projects) {
      expect(llms).toContain(project.name);
      for (const highlight of project.highlights ?? []) {
        expect(llms).toContain(highlight);
      }
    }
    expect(llms).toContain("## Design Notes");
    expect(llms).not.toContain("## Career History");
    expect(llms).not.toContain("## Education");
    expect(llms).not.toMatch(PERSONAL_PHONE_PATTERN);
    expect(llms).not.toContain("—");
    expect(llms).not.toMatch(/\bSpec #\d+\b/i);
  });

  it("exports five scripted moments including independent builds sharing the morning preference", () => {
    const publicDay = JSON.parse(formatProfileJson(PROFILE)).starlab;
    expect(publicDay.dayDescription).toMatch(/scripted/i);
    expect(publicDay.agentChips.map(({ name }: { name: string }) => name)).toEqual([
      "ChatGPT dot",
      "Grok Bot",
      "Codex",
      "Gemini",
      "Hermes",
    ]);
    expect(formatLlmsTxt(PROFILE)).toContain("Hermes: Your weekly cart is ready.");
    expect(publicDay.moments).toMatchObject([
      { time: "07:30", agentId: "chatgpt-dot", note: "Keep translations offline" },
      { time: "08:15", agentId: "grok-bot", note: "Ask before paying" },
      {
        time: "10:00",
        reads: ["brief"],
        chats: [
          {
            agentId: "codex",
            project: "Snap",
            prompt: "Add text capture to Snap.",
            reply: expect.stringContaining("on your Mac"),
          },
          {
            agentId: "gemini",
            project: "COMET",
            prompt: "Add phrase translation.",
            reply: expect.stringContaining("offline"),
          },
        ],
      },
      {
        time: "17:30",
        agentId: "shopping-agent",
        reads: ["console"],
        note: "Cart awaiting approval",
      },
      { time: "22:00", agentId: "gemini", note: "Journal drafted" },
    ]);
    expect(publicDay).not.toHaveProperty("scenarios");
  });

  it("publishes the same illustrated exchanges and reused notes in the text protocol", () => {
    const text = formatLlmsTxt(PROFILE);
    expect(text).toContain("A day with StarLab");
    expect(text).toContain("Scripted chats and sample notes. No live actions.");
    for (const { time, title, note, chats } of PROFILE.starlab.moments) {
      expect(text).toContain(time + " · " + title);
      expect(text).toContain(note);
      for (const chat of chats) {
        expect(text).toContain(chat.prompt);
        expect(text).toContain(chat.reply);
      }
    }
    const builds = text.split("10:00 · Parallel builds")[1]?.split("17:30 · Weekly shop")[0];
    expect(builds).toContain("Keep translations offline");
    expect(builds).toContain("Codex (Snap)");
    expect(builds).toContain("Gemini (COMET)");
    expect(text).not.toMatch(/Interactive Scenarios|Order confirmed|PR merged/);
  });

  it("publishes labelled example revisions without real repository references", () => {
    const { starlab } = JSON.parse(formatProfileJson(PROFILE));
    expect(starlab.exampleLabel).toMatch(/example.+history/i);
    const llms = formatLlmsTxt(PROFILE);
    expect(llms).toContain(starlab.exampleLabel);
    const files = PROFILE.starlab.workspaces.flatMap(({ examples }) => examples);
    expect(new Set(files.map((file) => file.path)).size).toBe(9);
    expect(files[0]).toMatchObject({
      project: "COMET",
      path: "comet/context.md",
      earlier: "Translate a selection from the current page.",
      current: expect.stringContaining("local model"),
    });
    for (const file of files) {
      expect(file.path).toMatch(/^[a-z-]+\/[a-z-]+\.md$/);
      expect(llms).toContain(file.current);
      expect(llms).toContain(file.earlier);
    }
  });

  it("assigns every active agent its own illustrated exchange", () => {
    const missing = structuredClone(PROFILE);
    missing.starlab.moments[4]!.agentId = "codex";
    expect(ProfileSchema.safeParse(missing).success).toBe(false);
    const swapped = structuredClone(PROFILE);
    swapped.starlab.moments[4]!.chats[0]!.agentId = "codex";
    expect(ProfileSchema.safeParse(swapped).success).toBe(false);
  });

  it("rejects a day where an agent reads a note that does not exist yet", () => {
    const invalid = structuredClone(PROFILE);
    invalid.starlab.moments[2]!.reads.push("journal");
    expect(ProfileSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects missing agents and empty or duplicate moments", () => {
    const broken = structuredClone(PROFILE);
    broken.starlab.agentChips[0] = broken.starlab.agentChips[1]!;
    expect(ProfileSchema.safeParse(broken).success).toBe(false);
    const repeated = structuredClone(PROFILE);
    repeated.starlab.moments[4] = repeated.starlab.moments[0]!;
    expect(ProfileSchema.safeParse(repeated).success).toBe(false);
    const missing = structuredClone(PROFILE);
    missing.starlab.moments[2]!.chats = [];
    expect(ProfileSchema.safeParse(missing).success).toBe(false);
  });

  it("keeps simulated status claims and internal authority levels out of the public profile", () => {
    for (const payload of [formatProfileJson(PROFILE), formatLlmsTxt(PROFILE)]) {
      expect(payload).not.toMatch(/98% cognitive|A0-A4|Order confirmed|PR merged/);
    }
  });

  it("keeps the opening identity and experiment consistent in both formats", () => {
    const { identity } = ProfileSchema.parse(JSON.parse(formatProfileJson(PROFILE)));
    expect(identity.name).toBe("Josh Wang");
    expect(identity.role).toBe("AI Builder");
    expect(identity.location).toContain("Hong Kong");
    expect(identity.heroHeadlineLines.join(" ")).toBe("Building my Personal Agent OS.");
    expect(identity.heroSubheadline).toBe("Evolving together with agents in the Agentic Era.");
    const text = formatLlmsTxt(PROFILE);
    expect(text).toContain(identity.heroHeadlineLines.join(" ") + " " + identity.heroSubheadline);
    expect(identity).not.toHaveProperty("heroCtaLabel");
  });

  it("shares the short public bio and contact with readers of both formats", () => {
    const { identity } = ProfileSchema.parse(JSON.parse(formatProfileJson(PROFILE)));
    expect(identity.bio).toHaveLength(2);
    const llms = formatLlmsTxt(PROFILE);
    for (const paragraph of identity.bio) expect(llms).toContain(paragraph);
    expect(identity.contact.email).toBe("ijoshwang@gmail.com");
    expect(llms).toContain(identity.contact.email);
  });

  it("exports a curated gallery separately from profile-only tools", () => {
    const profile = ProfileSchema.parse(JSON.parse(formatProfileJson(PROFILE)));
    expect(profile.gallery[0]).toBe("webpilot");
    for (const slug of ["snap", "comet"]) {
      expect(profile.gallery).not.toContain(slug);
      expect(profile.projects.find((project) => project.slug === slug)?.links).toEqual([]);
    }
    for (const gallery of [["missing"], ["webpilot", "webpilot"], ["snap"]]) {
      expect(ProfileSchema.safeParse({ ...profile, gallery }).success).toBe(false);
    }
  });

  it("rejects a gallery project without an interactive exhibit even if it has a role", () => {
    const project = { ...PROFILE.projects[0], id: "new-work", slug: "new-work", name: "New work" };
    const candidate = {
      ...PROFILE,
      projects: [...PROFILE.projects, project],
      gallery: ["new-work"],
    };
    expect(ProfileSchema.safeParse(candidate).success).toBe(false);
  });

  it("credits WebPilot and distinguishes its historical milestone from current counters", () => {
    const llms = formatLlmsTxt(PROFILE);
    for (const output of [llms, formatProfileJson(PROFILE)]) {
      expect(output).toContain("I built the AI research workspace and its Chrome extension.");
      expect(output).toContain("The Chrome Web Store featured the extension");
      expect(output).toContain("reached 50,000 users");
      expect(output).not.toMatch(/4\.6 rating|1\.9k GitHub stars|50k users/);
      expect(output).toContain("2023–2024");
      expect(output).toContain("https://www.webpilot.ai/");
      expect(output).toContain("https://github.com/webpilot-ai/Webpilot");
      expect(output).toContain(
        "https://chromewebstore.google.com/detail/webpilot-copilot-for-all/biaggnjibplcfekllonekbonhfgchopo",
      );
    }
    expect(llms).toContain(`[WebPilot](${SITE_URL}/#webpilot)`);
    expect(llms).not.toMatch(/#(?:comet|snap)\b/);
  });

  it("credits the survey editor team and attributes the result to the original workflow", () => {
    const profile = ProfileSchema.parse(JSON.parse(formatProfileJson(PROFILE)));
    expect(profile.gallery[1]).toBe("survey-editor");
    const survey = profile.projects.find(({ slug }) => slug === "survey-editor");
    expect(survey).toMatchObject({
      name: "Survey Platform",
      period: "2021–2022",
      role: "I designed the editor and led the team that built it.",
      metricBadge: "3 min → 30 sec",
      metricCaption: "Time to create a survey at Kuaishou",
      links: [],
    });
    const llms = formatLlmsTxt(PROFILE);
    expect(llms).toContain(`[Survey Platform](${SITE_URL}/#survey-editor) (2021–2022)`);
    for (const output of [llms, JSON.stringify(survey)]) {
      expect(output).toContain("I designed the editor and led the team that built it.");
      expect(output).toContain("3 min → 30 sec");
      expect(output).toContain("Time to create a survey at Kuaishou");
      expect(output).toContain("from memory");
      expect(output).toContain("answer while you edit");
    }
  });

  it("credits the Smartisan launch team and distinguishes the new piano from the launch", () => {
    const profile = ProfileSchema.parse(JSON.parse(formatProfileJson(PROFILE)));
    expect(profile.gallery[3]).toBe("phone-launch");
    const launch = profile.projects.find(({ slug }) => slug === "phone-launch");
    expect(launch).toMatchObject({
      name: "Phone Launch Sites",
      period: "2016–2018",
      role: "I led the frontend team that made these launches interactive.",
      links: [],
    });
    const llms = formatLlmsTxt(PROFILE);
    expect(llms).toContain(`[Phone Launch Sites](${SITE_URL}/#phone-launch) (2016–2018)`);
    for (const output of [llms, JSON.stringify(launch)]) {
      expect(output).toContain("I led the frontend team that made these launches interactive.");
      expect(output).toContain("The music never shipped.");
      for (const credit of [
        "Alexander Holm",
        "Salamander Grand Piano",
        "CC BY 3.0",
        "https://github.com/Tonejs/audio/tree/master/salamander",
        "https://creativecommons.org/licenses/by/3.0/",
        "transposed, shaped and mixed in the browser",
      ])
        expect(output).toContain(credit);
      expect(output).not.toMatch(/https?:\/\/[^/]*smartisan\./i);
    }
  });

  it("groups the three desktop captures and both recorded interactions with Jianguo", () => {
    const profile = ProfileSchema.parse(JSON.parse(formatProfileJson(PROFILE)));
    const launches = profile.projects.filter(({ slug }) => slug === "phone-launch");
    expect(launches).toHaveLength(1);
    expect(profile.gallery.filter((slug) => slug === "phone-launch")).toHaveLength(1);
    const text = formatLlmsTxt(PROFILE);
    expect(text.match(/#phone-launch\)/g)).toHaveLength(1);
    for (const output of [text, JSON.stringify(launches[0])]) {
      expect(output).toContain("M1 box");
      expect(output).toContain("T2 magnifier");
      expect(output).toMatch(/three desktop captures/i);
      expect(output).toContain("These images come from Smartisan’s public desktop pages.");
      expect(output).toMatch(/controls (here )?are new/i);
    }
  });

  it("rejects missing piano credits and galleries with the wrong media type", () => {
    const profile = structuredClone(PROFILE);
    const phone = profile.projects.find(({ slug }) => slug === "phone-launch")!.media!;
    const photos = profile.projects.find(({ slug }) => slug === "ai-annotation")!.media!;
    const piano = phone.piano;
    delete phone.piano;
    expect(ProfileSchema.safeParse(profile).success).toBe(false);
    phone.piano = piano;
    [phone.gallery, photos.gallery] = [photos.gallery, phone.gallery];
    expect(ProfileSchema.safeParse(profile).success).toBe(false);
  });

  it("publishes all three local Smartisan captures and four credited sample photos", () => {
    const { projects } = ProfileSchema.parse(JSON.parse(formatProfileJson(PROFILE)));
    const images = (slug: string) => projects.find((p) => p.slug === slug)?.media?.gallery;
    const captures = images("phone-launch");
    expect(captures?.map(({ src }) => src)).toEqual([
      "/work/phone-launch/t2-live.webp",
      "/work/phone-launch/m1-live.webp",
      "/work/phone-launch/jianguopro-live.webp",
    ]);
    expect(images("ai-annotation")).toMatchObject([
      { src: "/work/ai-annotation/coast.webp", credit: "Kace Rodriguez" },
      { src: "/work/ai-annotation/hong-kong.webp", credit: "Redd Angelo" },
      { src: "/work/ai-annotation/yellow.webp", credit: "Michail Sapiton" },
      { src: "/work/ai-annotation/parked.webp", credit: "Public Domain Images" },
    ]);
    const invalid = structuredClone(PROFILE);
    const photo = invalid.projects.find(({ slug }) => slug === "ai-annotation")!.media!
      .gallery![0]!;
    photo.src = "https://example.org/photo.webp";
    expect(ProfileSchema.safeParse(invalid).success).toBe(false);
  });

  it("credits the broader annotation redesign separately from the exercise", () => {
    const profile = ProfileSchema.parse(JSON.parse(formatProfileJson(PROFILE)));
    expect(profile.gallery).toEqual(["webpilot", "survey-editor", "ai-annotation", "phone-launch"]);
    const project = profile.projects.find(({ slug }) => slug === "ai-annotation");
    expect(project).toMatchObject({
      name: "Annotation Tools",
      period: "2019–2020",
      role: "I led the redesign and brought separate labeling tools into one workspace.",
      links: [],
    });
    const text = formatLlmsTxt(PROFILE);
    expect(text).toContain(`[Annotation Tools](${SITE_URL}/#ai-annotation) (2019–2020)`);
    for (const output of [text, JSON.stringify(project)]) {
      expect(output).toContain("3D point clouds and audio recordings");
      expect(output).toContain("I led the redesign");
      expect(output).toContain("I designed the APIs");
      expect(output).toContain("Over 30%");
      expect(output).toMatch(/Reported productivity gain across the broader redesign/i);
      expect(output).toMatch(/sample photos/i);
      expect(output).toMatch(/replay and adjustable rings are new/i);
    }
  });

  it("detects a synthetic phone number with or without formatting", () => {
    const groups = ["9999", "9999"];
    expect(groups.join("")).toMatch(PERSONAL_PHONE_PATTERN);
    expect(groups.join(" ")).toMatch(PERSONAL_PHONE_PATTERN);
    expect(groups.join("-")).toMatch(PERSONAL_PHONE_PATTERN);
  });

  it("detects internal or retired codename violations while allowing public product names", () => {
    const article = "domain/starlab-setup-note.ts";
    expect(checkCodenamesIn(article, publicCredit)).toBe("");
    expect(checkCodenamesIn(article, publicCredit + " OpenClaw adapter")).toBe(" OpenClaw adapter");
    expect(checkCodenamesIn("other.ts", publicCredit)).toBe(publicCredit);
    const syntheticLeaks = [
      "Migrated from flashpoint governance",
      "Read-only Cortex dashboard",
      "Replaced OpenClaw adapter",
      "Agent Barry dispatched task",
    ];

    for (const sample of syntheticLeaks) {
      const matched = BANNED_CODENAME_PATTERNS.some(({ regex }) => regex.test(sample));
      expect(matched, `Expected banned pattern to match: ${sample}`).toBe(true);
    }

    const allowedSamples = [
      "Track one task across Grok Bot and Codex",
      "Hermes prepares the weekly cart and waits for approval",
      "Avoid flash of unstyled content on theme switch",
      "Built on public SpeedForce (ijoshwang/speedforce) upstream workflows",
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
        const code = checkCodenamesIn(rel, content);
        for (const { label, regex } of BANNED_CODENAME_PATTERNS) {
          if (regex.test(code)) {
            violations.push(`${rel}: matched ${label}`);
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
