import { ProfileSchema, type Profile } from "./profile-schema";
import { SITE_URL } from "./site-config";

const rawProfile: Profile = {
  version: "2.1.0-exhibition",
  updatedAt: "2026-12-01",
  identity: {
    name: "Josh Wang",
    fullName: "Huijun (Josh) Wang",
    role: "AI Builder & Full-Stack Systems Engineer",
    location: "Hong Kong / Worldwide Remote",
    availability: "Open to Senior & Staff AI or Full-Stack Roles",
    heroHeadlineLines: ["I'm building my", "Personal Agent OS."],
    heroSubheadline: "An AI builder shipping products and tools, evolving alongside agents.",
    heroCtaLabel: "Explore work",
    contact: {
      email: "ijoshwang@gmail.com",
      github: "https://github.com/ijoshwang",
      linkedin: "https://www.linkedin.com/in/ijoshwang/",
      website: SITE_URL,
    },
  },
  starlab: {
    id: "starlab",
    name: "StarLab",
    period: "2026 to present",
    tagline:
      "One shared core for rules, Notion docs, task boards, and permissions across every agent I use.",
    summary:
      "Grok Bot, ChatGPT dot, Codex, and Gemini all enter through one StarLab layer where humans and agents collaborate on living rules, boards, and scoped permissions to drive real daily workflows.",
    coreLabel: "StarLab Core",
    coreSublabel: "Human + Agent Collaboration Layer",
    evolution: [
      {
        id: "siloed-chats",
        phase: "01",
        title: "Siloed chats",
        detail: "Useful context trapped in separate agent threads with constant manual copy-paste.",
        stageSummary:
          "Each agent ran in its own closed window. Decisions made in one thread never reached the next tool.",
      },
      {
        id: "custom-gateways",
        phase: "02",
        title: "Custom gateways",
        detail: "Hand-rolled middleware bots that burned tokens and broke whenever models shifted.",
        stageSummary:
          "Routing every model through custom polling glue created a fragile single bottleneck instead of clarity.",
      },
      {
        id: "shared-context-os",
        phase: "03",
        title: "StarLab OS",
        detail:
          "Multiple swappable agents anchored to shared rules, Notion docs, task boards, and explicit permissions.",
        stageSummary:
          "Models and agents stay interchangeable at the edge while rules, boards, permissions, and human sign-off stay durable in the center.",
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
        id: "rules",
        name: "Rules & Docs",
        detail: "Shared rules, Home Repo & Notion docs",
        accent: "indigo",
      },
      {
        id: "boards",
        name: "Task Boards",
        detail: "Live kanban & cross-agent tracking",
        accent: "teal",
      },
      {
        id: "permissions",
        name: "Permissions",
        detail: "Scoped access & human approval gates",
        accent: "amber",
      },
    ],
    scenarios: [
      {
        id: "cross-agent-handoff",
        indexLabel: "01",
        shortLabel: "Cross-Agent Handoff",
        title: "Track one task smoothly across Grok Bot, ChatGPT dot, and Codex",
        summary:
          "Update priorities on the go in Grok Bot or ChatGPT dot; StarLab updates shared rules and task boards so Codex resumes the exact same work at your desk with zero copy-paste.",
        flowCaption:
          "Grok Bot & ChatGPT dot -> StarLab Rules & Task Boards -> Codex resumes live task.",
        accent: "indigo",
        activeAgentIds: ["grok-bot", "chatgpt-dot", "codex"],
        activePillarIds: ["rules", "boards"],
        contextPath: "boards/active-tasks.md",
        beforeState: "Task changes buried in mobile chats while Codex reads yesterday's plan.",
        afterState:
          "Every agent shares one live task board and standing rules, keeping handoffs effortless.",
        requiresApproval: false,
      },
      {
        id: "shopping-workflow",
        indexLabel: "02",
        shortLabel: "Shopping Workflow",
        title: "Coordinate household shopping rules, then pause for human sign-off",
        summary:
          "Shared shopping docs and standing preferences inside StarLab guide ChatGPT dot and Grok Bot to build the shortlist, then halt cleanly at the permissions gate before money moves.",
        flowCaption:
          "ChatGPT dot & Grok Bot -> StarLab Rules & Permissions -> Paused at human sign-off.",
        accent: "amber",
        activeAgentIds: ["grok-bot", "chatgpt-dot"],
        activePillarIds: ["rules", "permissions"],
        contextPath: "workflows/shopping-list.md",
        beforeState: "Scattered household messages and forgotten restock reminders.",
        afterState: "Shortlist prepared from shared rules; order paused for your explicit click.",
        requiresApproval: true,
        gateActionLabel: "Approve order",
        gateApprovedNote: "Approved by you. Order released and logged to the shared Notion list.",
      },
      {
        id: "expense-tracking",
        indexLabel: "03",
        shortLabel: "Expense Tracking",
        title: "Track bills with scoped read-only permissions and quiet ledgers",
        summary:
          "Least-privilege permissions govern statement intake into StarLab's shared financial docs and rules, logging routine bills quietly and surfacing only anomalies for human review.",
        flowCaption:
          "Scoped intake via ChatGPT dot & Gemini -> StarLab Permissions & Rules -> Quiet ledger sync.",
        accent: "teal",
        activeAgentIds: ["chatgpt-dot", "gemini"],
        activePillarIds: ["permissions", "rules"],
        contextPath: "ledger/monthly-expenses.json",
        beforeState: "Manual bill logging or handing broad financial credentials to an open chat.",
        afterState:
          "Scoped read-only rules reconciled 14 bills quietly; 1 unusual charge surfaced for review.",
        requiresApproval: false,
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
