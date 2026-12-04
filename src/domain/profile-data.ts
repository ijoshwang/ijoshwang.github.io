import { ProfileSchema, type Profile } from "./profile-schema";
import { SITE_URL } from "./site-config";

const rawProfile: Profile = {
  version: "2.2.0-foundation",
  updatedAt: "2026-12-04",
  identity: {
    name: "Josh Wang",
    fullName: "Huijun (Josh) Wang",
    role: "AI Builder & Full-Stack Systems Engineer",
    location: "Hong Kong / Worldwide Remote",
    availability: "Open to Senior & Staff AI or Full-Stack Roles",
    heroHeadlineLines: ["I'm building my", "Personal Agent OS."],
    heroSubheadline: "An AI builder shipping products and tools, evolving alongside agents.",
    heroCtaLabel: "Explore StarLab",
    contact: {
      email: "ijoshwang@gmail.com",
      github: "https://github.com/ijoshwang",
      linkedin: "https://www.linkedin.com/in/ijoshwang/",
      website: SITE_URL,
    },
  },
  starlab: {
    id: "starlab",
    eyebrow: "Operating foundation",
    name: "StarLab",
    period: "2026 to present",
    tagline:
      "A 4-layer closed-loop personal agent OS uniting memory, taste, evals, and authority across every agent I run.",
    summary:
      "Grok Bot, ChatGPT dot, Codex, and Gemini all operate on top of one Git-native Home Repo where memory compounds overnight, independent Judge rubrics verify quality, and human sign-off governs every boundary.",
    coreLabel: "StarLab Foundation",
    coreSublabel: "4-Layer Closed-Loop Agent OS",
    evolution: [
      {
        id: "siloed-chats",
        phase: "01",
        title: "Siloed chats",
        detail: "Useful context trapped in separate agent threads with constant manual copy-paste.",
        stageSummary:
          "Each agent ran in its own closed window. Decisions and taste lessons made in one thread never reached the next tool.",
      },
      {
        id: "custom-gateways",
        phase: "02",
        title: "Custom gateways",
        detail: "Hand-rolled polling bots that burned tokens and broke whenever models shifted.",
        stageSummary:
          "Routing every model through custom middleware created a fragile bottleneck and noisy write-only automation instead of clarity.",
      },
      {
        id: "shared-context-os",
        phase: "03",
        title: "Closed-loop OS",
        detail:
          "Swappable agents anchored to 4 durable layers, overnight self-evolution, independent Judge rubrics, and human sign-off.",
        stageSummary:
          "Models stay interchangeable at the edge while memory, skills, evals, authority boundaries, and overnight synthesis compound in the center.",
      },
    ],
    agentEntries: [
      {
        id: "grok-bot",
        name: "Grok Bot",
        role: "Mobile & fast ops",
        accent: "indigo",
      },
      {
        id: "chatgpt-dot",
        name: "ChatGPT dot",
        role: "Always-on cloud agent",
        accent: "amber",
      },
      {
        id: "codex",
        name: "Codex",
        role: "Coding workbench",
        accent: "teal",
      },
      {
        id: "gemini",
        name: "Gemini",
        role: "Research & synthesis",
        accent: "indigo",
      },
    ],
    corePillars: [
      {
        id: "memory",
        name: "Memory & Context",
        detail: "2-tier Git-native memory, curated profile & daily logs",
        accent: "indigo",
      },
      {
        id: "skills",
        name: "Skills & Taste",
        detail: "Repo-tracked skills, standards & explicit veto lessons",
        accent: "teal",
      },
      {
        id: "evals",
        name: "Evals & Verification",
        detail: "Deterministic checks, Pass/Fail rubrics & fresh-context Judge",
        accent: "indigo",
      },
      {
        id: "authority",
        name: "Authority & Boundaries",
        detail: "Scoped autonomy, worktree isolation & human sign-off gates",
        accent: "amber",
      },
    ],
    evolutionLoop: {
      title: "Overnight Self-Evolution Loop",
      summary:
        "Two-beat synthesis turns cross-host daily sessions into compounding memory and PR proposals without ever auto-editing main.",
      beats: [
        {
          id: "nightly",
          cadence: "04:00 HKT nightly",
          title: "Daily synthesis",
          detail: "Distills cross-host sessions, commits, and ops into structured daily memory.",
          accent: "indigo",
        },
        {
          id: "weekly",
          cadence: "Monday 05:00 HKT",
          title: "Weekly zoom-out retro",
          detail: "Surfaces recurring friction to propose skill upgrades or deletions.",
          accent: "teal",
        },
        {
          id: "judge",
          cadence: "Fresh-context gate",
          title: "Independent Judge",
          detail: "Scores drafts against binary Pass/Fail rubrics in an isolated context.",
          accent: "indigo",
        },
        {
          id: "sign-off",
          cadence: "PR & Issue gate",
          title: "Human sign-off",
          detail:
            "Curated memory, taste rules, and skills only land on main after explicit review.",
          accent: "amber",
        },
      ],
    },
    scenarios: [
      {
        id: "parallel-worktree-build",
        indexLabel: "01",
        shortLabel: "Parallel Worktree Build",
        title: "Build isolated features in parallel git worktrees with shared rules and evals",
        summary:
          "Codex and Gemini read the same Home Repo memory, skills, and coding standards inside isolated git worktrees, running deterministic verification before opening a clean PR for review.",
        flowCaption:
          "Codex & Gemini -> Memory, Skills & Evals -> Isolated worktree verified for PR review.",
        accent: "indigo",
        activeAgentIds: ["codex", "gemini"],
        activePillarIds: ["memory", "skills", "evals", "authority"],
        activeLoopBeatIds: ["sign-off"],
        contextPath: "worktrees/feat-branch + scripts/check.py",
        beforeState:
          "Agents colliding in one checkout, forgetting taste rules, or shipping unverified diffs.",
        afterState:
          "Parallel worktrees pass deterministic checks cleanly while main stays protected behind PR review.",
        requiresApproval: false,
      },
      {
        id: "overnight-synthesis-judge",
        indexLabel: "02",
        shortLabel: "Overnight Synthesis & Judge Gate",
        title: "Synthesize daily work at 04:00 HKT and verify with a fresh-context Judge",
        summary:
          "Nightly 04:00 HKT synthesis distills cross-host sessions into daily logs and Monday 05:00 HKT retros find recurring friction. An independent Judge scores drafts on binary Pass/Fail rubrics before queuing a PR for human sign-off.",
        flowCaption:
          "04:00 HKT nightly & Monday 05:00 HKT retro -> Fresh-context Judge -> PR paused for human sign-off.",
        accent: "teal",
        activeAgentIds: ["codex", "gemini"],
        activePillarIds: ["memory", "skills", "evals", "authority"],
        activeLoopBeatIds: ["nightly", "weekly", "judge", "sign-off"],
        contextPath: "memory/daily/ + evals/judge-rubric.md",
        beforeState:
          "Hard-won lessons evaporated after each session, or unattended loops drifted without quality checks.",
        afterState:
          "Daily log passed fresh-context Judge rubrics; weekly rule proposal paused for your PR sign-off.",
        requiresApproval: true,
        gateActionLabel: "Approve PR proposal",
        gateApprovedNote:
          "Approved by you. Curated taste rule merged via PR; daily memory keeps compounding.",
      },
      {
        id: "scoped-life-ops-signoff",
        indexLabel: "03",
        shortLabel: "Scoped Life Ops & Human Sign-Off",
        title:
          "Run scoped daily ops across mobile and cloud agents, pausing before irreversible actions",
        summary:
          "Grok Bot and ChatGPT dot coordinate inbox triage, reading queues, and household ops using scoped Notion workflows and standing rules, halting cleanly at the authority gate whenever money or external sends are involved.",
        flowCaption:
          "Grok Bot & ChatGPT dot -> Memory & Authority -> Paused at human sign-off gate.",
        accent: "amber",
        activeAgentIds: ["grok-bot", "chatgpt-dot"],
        activePillarIds: ["memory", "authority"],
        activeLoopBeatIds: ["sign-off"],
        contextPath: "ops/scoped-workflows + authority-gate",
        beforeState:
          "Scattered mobile chats or granting broad credentials to an unsupervised assistant.",
        afterState:
          "Routine ops reconciled quietly under least-privilege rules; external action paused for your click.",
        requiresApproval: true,
        gateActionLabel: "Approve action",
        gateApprovedNote:
          "Approved by you. Scoped action released and logged cleanly to shared records.",
      },
    ],
  },
  projects: [
    {
      id: "webpilot",
      slug: "webpilot",
      tier: "flagship",
      name: "WebPilot",
      tagline: "0-to-1 AI search workspace and Chrome Web Store featured extension",
      period: "2023 to 2024",
      metricBadge: "50k users · 4.6 rating · 1.9k GitHub stars",
      summary:
        "Architected and shipped webpilot.ai from scratch in two months and its Chrome Extension in one month, pairing a Notion-style BlockNote editor with low-latency SSE streaming and Puppeteer PDF export.",
      craftNote:
        "Fast streaming typography and block-level editing kept long AI research sessions calm and readable.",
      stack: ["Next.js", "Node.js", "TypeScript", "BlockNote", "SSE", "Puppeteer", "Docker", "GCP"],
      media: {
        kind: "placeholder",
        alt: "WebPilot visual showcase coming soon",
        placeholderLabel: "Visual showcase coming soon",
        placeholderDetail: "Product walkthrough & captures in preparation",
        motif: "workspace",
      },
      links: [
        { label: "webpilot.ai", href: "https://www.webpilot.ai/" },
        { label: "GitHub", href: "https://github.com/webpilot-ai/Webpilot" },
        {
          label: "Chrome Web Store",
          href: "https://chromewebstore.google.com/detail/webpilot-copilot-for-all/biaggnjibplcfekllonekbonhfgchopo",
        },
      ],
    },
    {
      id: "comet",
      slug: "comet",
      tier: "tool",
      name: "COMET",
      tagline: "Contextual on-page English lookup across macOS and Chrome",
      period: "2026",
      metricBadge: "macOS & Chrome",
      summary:
        "A lightweight reading companion built to explain English words and phrases right inside the surrounding sentence, replacing slow context-switching dictionary tabs with one instant floating popover.",
      craftNote:
        "Built with coding agents as a personal daily utility with deterministic routing rules and regression checks.",
      stack: ["TypeScript", "Chrome Extension", "macOS", "Context Routing"],
      media: {
        kind: "placeholder",
        alt: "COMET product preview coming soon",
        placeholderLabel: "Showcase in progress",
        placeholderDetail: "Clean-desk demo capture coming soon",
        motif: "lens",
      },
      links: [],
    },
    {
      id: "snap",
      slug: "snap",
      tier: "tool",
      name: "Snap",
      tagline: "Zero-dependency Swift capture, annotation, and SSH clipboard flow",
      period: "2026",
      metricBadge: "Zero-dep Swift",
      summary:
        "A native macOS menu-bar tool written purely with AppKit, ScreenCaptureKit, and Vision for instant vector annotations, one-step OCR handoff to COMET, and direct image clipboard forwarding into remote SSH coding sessions.",
      craftNote:
        "Compiled straight with swiftc and make, keeping memory footprint tiny and capture latency instant.",
      stack: ["Swift", "AppKit", "ScreenCaptureKit", "Vision OCR", "SSH"],
      media: {
        kind: "placeholder",
        alt: "Snap workflow preview coming soon",
        placeholderLabel: "Showcase in progress",
        placeholderDetail: "Capture & SSH clip coming soon",
        motif: "capture",
      },
      links: [],
    },
  ],
  designNotes: [
    {
      id: "context-outlives-models",
      title: "Context outlives models.",
      body: "Models rotate every quarter. Shared rules, living boards, and legible state are what actually compound.",
    },
    {
      id: "deterministic-first",
      title: "Deterministic first, agent second.",
      body: "Let code and clear permissions handle repeatable work quietly; save AI for ambiguity and real judgment.",
    },
    {
      id: "build-focused-tools",
      title: "Build the tool you wish existed.",
      body: "Small, focused utilities built with coding agents remove more daily friction than bloated platforms.",
    },
  ],
  colophon: {
    summary:
      "Built with Next.js, TypeScript, and one typed schema driving both this exhibition and its machine-readable endpoints.",
    workHistoryNote:
      "For full work history or a tailored CV, connect on LinkedIn or reach out by email.",
  },
};

export const PROFILE: Profile = ProfileSchema.parse(rawProfile);
