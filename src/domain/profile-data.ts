import { ProfileSchema, type Profile } from "./profile-schema";
import { SITE_URL } from "./site-config";

const rawProfile: Profile = {
  version: "3.1.0",
  updatedAt: "2026-12-07",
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
    tagline: "Lift your context out of siloed agent harnesses into one externalized brain you own.",
    beforeTitle: "Before: deep vertical agent silos",
    beforeSubtitle: "Every vendor harness traps its own sessions, memory, and rules.",
    beforeHumanLabel: "Manual sync by you",
    beforeLoadLabel: "High cognitive load",
    beforeSilos: [
      {
        id: "chat-silo",
        name: "Chat app",
        layers: ["Model", "Closed harness", "Trapped memory"],
      },
      {
        id: "ide-silo",
        name: "Coding IDE",
        layers: ["Model", "Closed harness", "Trapped rules"],
      },
      {
        id: "mobile-silo",
        name: "Mobile bot",
        layers: ["Model", "Closed harness", "Trapped context"],
      },
    ],
    bridgeLabel: "Externalize your brain into StarLab OS",
    afterTitle: "StarLab: Personal Agent OS",
    afterSubtitle:
      "Role-based agents plug in on top. Shared context lives underneath, refined through deterministic schedules and human sign-off.",
    agentRoles: [
      {
        id: "orchestrator",
        name: "Orchestrator",
        short: "Always-on daily coordinator & priorities",
        examples: ["ChatGPT dot", "Grok Bot"],
        detail:
          "Acts as the primary daily brain across inbox, calendar, notes, and priorities, without locking into any single model vendor.",
        pathHint: "Role: Orchestrator (swappable cloud & mobile agents)",
        accent: "amber",
      },
      {
        id: "specialists",
        name: "Specialist Agents",
        short: "Coding, research & domain execution",
        examples: ["Codex", "Antigravity", "Claude Code"],
        detail:
          "Domain-focused coding and research harnesses plug into the exact same memory, standards, and guardrails with zero manual copy-paste.",
        pathHint: "Role: Specialist Agents (coding, research, etc.)",
        accent: "indigo",
      },
    ],
    swappableAdditions: [
      {
        id: "research-agent",
        name: "Research Agent",
        targetRole: "specialists",
      },
      {
        id: "next-model",
        name: "Next Model",
        targetRole: "orchestrator",
      },
    ],
    coreTitle: "Shared OS Core",
    coreSubtitle: "Externalized brain you own (static SSoT)",
    corePillars: [
      {
        id: "memory",
        name: "Memory",
        short: "Profile, glossary, ADRs & daily logs",
        detail:
          "Two-tier Git-native memory keeps curated preferences compact and chronological daily logs on demand across every agent.",
        pathHint: "memory/user-profile.md + GLOSSARY.md + memory/daily/",
        accent: "indigo",
      },
      {
        id: "skills",
        name: "Skills",
        short: "Reusable workflows, standards & taste",
        detail:
          "Repo-tracked skills, engineering standards, and explicit veto lessons load progressively on trigger instead of bloating prompts.",
        pathHint: ".agents/skills/ + CODING_STANDARDS.md + taste-and-vetoes.md",
        accent: "teal",
      },
      {
        id: "guardrails",
        name: "Guardrails",
        short: "Authority tiers, isolation & boundaries",
        detail:
          "Scoped autonomy tiers, isolated git worktrees, and strict private-versus-public boundaries define what agents may touch.",
        pathHint: "docs/agents/guardrails.md + worktree isolation",
        accent: "amber",
      },
    ],
    loopTitle: "Evolution Loop",
    loopSubtitle: "Deterministic runtime (dynamic cycle)",
    loopStages: [
      {
        id: "schedules",
        name: "OS Schedules & Distill",
        short: "Native cron jobs, zero LLM polling",
        detail:
          "OS-native schedules skip idle days at zero token cost, distilling sessions, commits, and operations into compact logs and weekly proposals.",
        pathHint: "OS scheduler -> nightly distill & weekly retro",
        accent: "teal",
      },
      {
        id: "evals",
        name: "Verification & Evals",
        short: "Fast checks + fresh-context Judge",
        detail:
          "Deterministic checks verify technical correctness while an independent fresh-context Judge grades subjective outputs against Pass/Fail rubrics.",
        pathHint: "Deterministic checks + evals/*/rubric.md",
        accent: "indigo",
      },
      {
        id: "validation",
        name: "Human Sign-Off",
        short: "PR & Issue gate before updating Core",
        detail:
          "You step out of manual sync and into calm validation: durable rule, skill, and memory upgrades land only after explicit PR or Issue approval.",
        pathHint: "Validation gate -> approved PR updates Core",
        accent: "amber",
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
        signal: "20-30 Engineers · +30% Efficiency",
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
