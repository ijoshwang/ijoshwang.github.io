import { ProfileSchema, type Profile } from "./profile-schema";
import { SITE_URL } from "./site-config";

const rawProfile: Profile = {
  version: "3.0.0-refined",
  updatedAt: "2026-12-06",
  identity: {
    name: "Josh Wang",
    fullName: "Huijun (Josh) Wang",
    role: "AI & Full-Stack Builder",
    location: "Hong Kong / Worldwide Remote",
    availability: "Open to Senior & Staff AI, Agent, or Full-Stack roles",
    heroHeadlineLines: ["Building my", "Personal Agent OS."],
    heroSubheadline: "Evolving together with agents in the Agentic Era.",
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
    tagline: "One personal context in Git. Plug in any agent and let everything compound.",
    beforeTitle: "Before: isolated agents",
    beforeSubtitle: "Context scattered across chat threads. You become the manual sync layer.",
    beforeLoadLabel: "High cognitive load",
    chaosItems: [
      {
        id: "web-chat",
        windowLabel: "Web Chat",
        friction: "Re-explain your taste and project context every new thread.",
        tag: "Forgotten rules",
      },
      {
        id: "ide-agent",
        windowLabel: "IDE Agent",
        friction: "No memory of decisions made in another tool an hour ago.",
        tag: "Context drift",
      },
      {
        id: "mobile-bot",
        windowLabel: "Mobile Bot",
        friction: "Disconnected from repo standards, notes, and schedules.",
        tag: "Siloed state",
      },
      {
        id: "human-glue",
        windowLabel: "Manual Sync",
        friction: "Constant copy-paste across tools while hard-won lessons evaporate.",
        tag: "Cognitive tax",
      },
    ],
    afterTitle: "With StarLab: unified personal OS",
    afterSubtitle:
      "Own your memory, skills, and schedules in one place. Add or swap any agent anytime.",
    agentEntries: [
      {
        id: "codex",
        name: "Codex",
        role: "Coding workbench",
        accent: "indigo",
      },
      {
        id: "gemini",
        name: "Gemini",
        role: "Research & synthesis",
        accent: "teal",
      },
      {
        id: "grok-bot",
        name: "Grok Bot",
        role: "Mobile & fast ops",
        accent: "indigo",
      },
      {
        id: "chatgpt-dot",
        name: "ChatGPT dot",
        role: "Always-on cloud",
        accent: "amber",
      },
    ],
    onboardableAgents: [
      {
        id: "claude-code",
        name: "Claude Code",
        role: "Onboarded agent",
        accent: "teal",
      },
      {
        id: "next-model",
        name: "Next Model",
        role: "Future drop-in",
        accent: "amber",
      },
    ],
    modules: [
      {
        id: "memory",
        name: "Memory",
        short: "One Git-native personal context owned by you",
        detail:
          "Profile, taste vetoes, and daily logs live in one repo so every agent entry shares the exact same ground truth.",
        pathHint: "memory/user-profile.md + memory/daily/",
        accent: "indigo",
      },
      {
        id: "skills",
        name: "Unified Skills",
        short: "Shared workflows, standards, and taste rules",
        detail:
          "Reusable skills and explicit engineering standards load on trigger across every agent without manual prompting.",
        pathHint: ".agents/skills/ + CODING_STANDARDS.md",
        accent: "teal",
      },
      {
        id: "schedule",
        name: "Schedule",
        short: "Predictable routines and overnight synthesis",
        detail:
          "Nightly 04:00 HKT session distillation and Monday retros keep context fresh without manual babysitting.",
        pathHint: "04:00 HKT nightly · Mon 05:00 HKT retro",
        accent: "amber",
      },
      {
        id: "evolution",
        name: "Self-Evolution",
        short: "Fresh-context Judge and human sign-off gates",
        detail:
          "Recurring friction turns into proposed rule upgrades checked by an independent Judge before landing on main.",
        pathHint: "evals/judge-rubric.md -> PR sign-off",
        accent: "indigo",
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
      status: "Archived · Open source",
      metricBadge: "50k users · 4.6 rating · 1.9k GitHub stars",
      summary:
        "Solo full-stack build of webpilot.ai in two months and its Chrome Extension in one month, pairing BlockNote editing with SSE streaming and Puppeteer PDF export.",
      craftNote:
        "An early, focused AI web product no longer actively maintained, kept here as an honest record of 0-to-1 delivery speed and real adoption.",
      stack: ["Next.js", "Node.js", "TypeScript", "BlockNote", "SSE", "Puppeteer", "Docker", "GCP"],
      media: {
        kind: "placeholder",
        alt: "WebPilot visual showcase",
        placeholderLabel: "Clean capture slot",
        placeholderDetail: "Real WebPilot screenshot replaces this plate",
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
      tagline: "In-context English lookup across macOS and Chrome",
      period: "2026",
      metricBadge: "macOS & Chrome",
      summary:
        "Explains selected words and sentences inside the page you are reading via one floating popover, replacing slow dictionary tab-switching.",
      craftNote: "Built with coding agents as a daily reading companion with shared local models.",
      stack: ["TypeScript", "Chrome Extension", "macOS"],
      media: {
        kind: "placeholder",
        alt: "COMET demo capture pending",
        placeholderLabel: "Demo capture pending",
        placeholderDetail: "Clean-desk clip coming soon",
        motif: "lens",
      },
      links: [],
    },
    {
      id: "snap",
      slug: "snap",
      tier: "tool",
      name: "Snap",
      tagline: "Zero-dependency Swift capture, OCR, and SSH clipboard flow",
      period: "2026",
      metricBadge: "Zero-dep Swift",
      summary:
        "Native macOS menu-bar screenshot and vector annotation tool with Vision OCR handoff to COMET and direct PNG forwarding into remote SSH coding sessions.",
      craftNote: "Compiled straight with swiftc and make on AppKit and ScreenCaptureKit.",
      stack: ["Swift", "AppKit", "ScreenCaptureKit", "Vision OCR", "SSH"],
      media: {
        kind: "placeholder",
        alt: "Snap demo capture pending",
        placeholderLabel: "Demo capture pending",
        placeholderDetail: "Capture & SSH clip coming soon",
        motif: "capture",
      },
      links: [],
    },
  ],
  about: {
    headline: "Twenty years of building.",
    intro:
      "Started from industrial design, moved straight into software engineering, and spent two decades turning complex systems into simple, intuitive tools.",
    eras: [
      {
        id: "design-frontend",
        period: "2006 to 2013",
        role: "Design & Frontend",
        title: "Industrial design roots to web craft",
        summary:
          "Built consumer web products, CMS foundations, and reusable UI libraries from scratch with a strong focus on clarity and usability.",
        signal: "UI Craft · First Principles",
      },
      {
        id: "team-lead-scale",
        period: "2013 to 2020",
        role: "Team Lead & Scale",
        title: "High-traffic web and multimodal AI tools",
        summary:
          "Led 20 to 30 engineer teams delivering sub-2s product launches (95 Lighthouse) and an all-in-one multimodal AI annotation suite (+30% efficiency).",
        signal: "20–30 Engineers · +30% Efficiency",
      },
      {
        id: "product-platform",
        period: "2020 to 2023",
        role: "Product & Platform",
        title: "Unifying fragmented tools into cohesive SaaS",
        summary:
          "Partnered across product, design, and engineering to consolidate 20+ internal tools into 3 Notion-style self-serve platforms serving 3M MAU.",
        signal: "20+ Tools -> 3 Platforms · 3M MAU",
      },
      {
        id: "ai-builder",
        period: "2023 to present",
        role: "AI & Full-Stack Builder",
        title: "Back to hands-on 0-to-1 building",
        summary:
          "Shipped WebPilot (50k users, 1.9k GitHub stars), modernized a legacy Rails portal into Next.js + Go, and architected StarLab alongside native utilities.",
        signal: "0-to-1 AI · Next.js / Go / Swift",
      },
    ],
  },
  colophon: {
    summary: "Built with Next.js, TypeScript, and one typed schema.",
    workHistoryNote: "Full work history on LinkedIn, or reach out by email.",
  },
};

export const PROFILE: Profile = ProfileSchema.parse(rawProfile);
