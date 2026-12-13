import { ProfileSchema, type Profile } from "./profile-schema";
import { SITE_URL } from "./site-config";

const rawProfile: Profile = {
  version: "3.2.0-starlab",
  updatedAt: "2026-12-08",
  identity: {
    name: "Josh Wang",
    fullName: "Huijun (Josh) Wang",
    role: "AI Builder",
    location: "Hong Kong / Worldwide Remote",
    availability: "Open to Senior & Staff AI, Agent, or Full-Stack Roles",
    heroHeadlineLines: ["Building my", "Personal Agent OS."],
    heroSubheadline: "Evolving together with agents in the Agentic Era.",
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
    tagline: "StarLab is a personal agent OS that evolves with you.",
    summary:
      "The shared memory, skills, schedules, and guardrails are yours.\nYou can work across devices and switch AI models freely.",
    beforeTitle: "Before StarLab",
    beforeSubtitle: "Each agent has its own sessions, memory, and roles.",
    beforeHumanLabel: "You coordinate the agents",
    beforeHumanSummary:
      "You copy and paste context between tools, remember where each agent left off, and decide what each one does next.",
    beforeLoadLabel: "98% cognitive overload",
    beforeSilos: [
      {
        id: "chat-silo",
        name: "Desktop app",
        layers: ["Model", "Harness", "Separate context"],
      },
      {
        id: "ide-silo",
        name: "CLI",
        layers: ["Model", "Harness", "Separate context"],
      },
      {
        id: "mobile-silo",
        name: "Remote control",
        layers: ["Model", "Harness", "Separate context"],
      },
    ],
    bridgeRulesLabel: "Surface hidden rules from different harnesses",
    bridgeLabel: "Externalize your brain into StarLab OS",
    externalLayerLabel: "Active agents",
    osTitle: "StarLab OS",
    osSubtitle: "Shared OS Core + deterministic evolution loop underneath vendor harnesses.",
    agentChips: [
      {
        id: "chatgpt-dot",
        name: "ChatGPT dot",
        roleGroup: "orchestrator",
        short: "Daily coordinator",
        accent: "amber",
      },
      {
        id: "grok-bot",
        name: "Grok Bot",
        roleGroup: "orchestrator",
        short: "Chief of staff",
        accent: "amber",
      },
      {
        id: "codex",
        name: "Codex",
        roleGroup: "specialists",
        short: "Coding agent",
        accent: "indigo",
      },
      {
        id: "antigravity",
        name: "Antigravity",
        roleGroup: "specialists",
        short: "Coding & research",
        accent: "teal",
      },
      {
        id: "claude-code",
        name: "Claude Code",
        roleGroup: "specialists",
        short: "Coding agent",
        accent: "indigo",
      },
    ],
    coreTitle: "Shared OS Core",
    coreSubtitle: "Externalized brain you own",
    corePillars: [
      {
        id: "memory",
        name: "Memory",
        short: "Profile, glossary, ADRs & daily logs",
        detail:
          "Two-tier Git-native memory keeps curated preferences compact and chronological logs on demand across every agent.",
        accent: "indigo",
      },
      {
        id: "skills",
        name: "Skills",
        short: "Reusable workflows, standards & taste",
        detail:
          "Repo-tracked skills, coding standards, and explicit veto lessons load progressively on trigger.",
        accent: "teal",
      },
      {
        id: "guardrails",
        name: "Guardrails",
        short: "Authority A0-A4, worktrees & boundaries",
        detail:
          "Scoped autonomy tiers, isolated git worktrees, and strict trust boundaries govern what agents may touch.",
        accent: "amber",
      },
    ],
    loopTitle: "Evolution Loop",
    loopSubtitle: "Deterministic runtime",
    loopStages: [
      {
        id: "schedules",
        name: "OS Schedules & Distill",
        short: "Native cron jobs, zero LLM polling",
        detail:
          "Deterministic schedules skip idle days at zero token cost, running recurring checks and distilling daily sessions.",
        accent: "teal",
      },
      {
        id: "evals",
        name: "Verification & Evals",
        short: "Fast checks + fresh-context Judge",
        detail:
          "Deterministic checks verify technical correctness while an independent fresh-context Judge grades subjective outputs on Pass/Fail rubrics.",
        accent: "indigo",
      },
      {
        id: "validation",
        name: "Human Sign-Off",
        short: "Approval & PR gate before Core updates",
        detail:
          "External side effects pause for your approval, and durable OS upgrades only land via reviewable PRs.",
        accent: "amber",
      },
    ],
    scenarios: [
      {
        id: "swap-agents",
        shortLabel: "Swap Agents",
        headline: "Hot-swap coding agents mid-task on the exact same Shared OS Core.",
        summary:
          "Specialist coding agents switch seamlessly on an isolated feature worktree without re-briefing rules, memory, or architecture decisions.",
        accent: "indigo",
        activeAgentIds: ["codex", "antigravity", "claude-code"],
        activePillarIds: ["memory", "skills", "guardrails"],
        activeLoopStageIds: ["evals"],
        requiresApproval: false,
      },
      {
        id: "daily-ops",
        shortLabel: "Daily Ops",
        headline: "Scheduled daily run triages work and pushes an approval queue to Orchestrator.",
        summary:
          "An OS schedule runs automatically, compiles routine context under A0-A3 autonomy, and pushes only external A4 actions up to your Orchestrator for one-click approval.",
        accent: "amber",
        activeAgentIds: ["chatgpt-dot", "grok-bot"],
        activePillarIds: ["memory", "guardrails"],
        activeLoopStageIds: ["schedules", "validation"],
        orchestratorPushLabel: "Push: 2 actions to approve",
        approvalItems: [
          { id: "reply", label: "Send follow-up email", scopeBadge: "A4 External" },
          { id: "release", label: "Publish public site update", scopeBadge: "A4 Public" },
        ],
        requiresApproval: true,
        approveActionLabel: "Approve list",
        approvedNote: "Approved. Orchestrator released both A4 actions cleanly.",
      },
      {
        id: "proactive-shopping",
        shortLabel: "Proactive Shopping",
        headline:
          "Scheduled restock checks household rules, prepares one cart, and evolves prices.",
        summary:
          "Zero manual prompting: a scheduled cooldown check verifies unit-price history, vouchers, and free delivery with no filler, then pushes a ready cart to Orchestrator and saves verified prices back to Memory.",
        accent: "teal",
        activeAgentIds: ["chatgpt-dot"],
        activePillarIds: ["memory", "skills", "guardrails"],
        activeLoopStageIds: ["schedules", "validation"],
        checkedRules: [
          "7-day cooldown elapsed",
          "Unit-price history matched",
          "Best voucher + free delivery",
          "Zero filler items",
        ],
        orchestratorPushLabel: "Push: Cart ready",
        approvalItems: [
          {
            id: "cart",
            label: "4 weekly staples · Best voucher applied",
            scopeBadge: "A4 Checkout",
          },
        ],
        requiresApproval: true,
        approveActionLabel: "Approve cart",
        approvedNote: "Order confirmed. Verified unit prices written back to Memory.",
        updatesCoreOnApprove: true,
      },
      {
        id: "self-evolution",
        shortLabel: "Self-Evolution Loop",
        headline: "Core and Evolution Loop interlock automatically to draft, verify, and PR fixes.",
        summary:
          "Deterministic schedules spot recurring friction, draft a targeted rule fix, verify it through a fresh-context Judge rubric, and open a reviewable PR that upgrades Shared OS Core only after your sign-off.",
        accent: "indigo",
        activeAgentIds: ["chatgpt-dot", "codex", "antigravity"],
        activePillarIds: ["memory", "skills", "guardrails"],
        activeLoopStageIds: ["schedules", "evals", "validation"],
        approvalItems: [
          {
            id: "pr-fix",
            label: "PR: Codify repeated UI taste rule (Judge 3/3 Pass)",
            scopeBadge: "PR Gate",
          },
        ],
        requiresApproval: true,
        approveActionLabel: "Approve PR",
        approvedNote: "PR merged. Shared OS Core upgraded for every plugged-in agent.",
        updatesCoreOnApprove: true,
      },
    ],
  },
  gallery: ["webpilot", "phone-launch"],
  projects: [
    {
      id: "webpilot",
      slug: "webpilot",
      tier: "flagship",
      name: "WebPilot",
      role: "I built the AI research workspace and its Chrome extension.",
      tagline: "AI research workspace and Chrome extension",
      period: "2023–2024",
      metricBadge: "The Chrome Web Store featured the extension, which reached 50,000 users.",
      summary:
        "WebPilot paired an AI research and writing workspace with a Chrome extension for asking questions about web pages.",
      highlights: [
        "AI search let you find answers on the live web and follow the links to check the sources.",
        "The Chrome extension let you summarize a page or ask questions about it without leaving your tab.",
        "The workspace let you edit your draft in blocks and export it as a PDF.",
      ],
      craftNote:
        "Readers could check the sources beside an answer. In Chrome, they could ask questions without leaving the page they were reading.",
      stack: [
        "Next.js",
        "Node.js",
        "TypeScript",
        "Chrome Extensions",
        "BlockNote",
        "Server-Sent Events (SSE)",
        "Puppeteer",
        "Docker",
        "Google Cloud",
      ],
      media: {
        kind: "image",
        src: "/work/webpilot/cover.webp",
        alt: "WebPilot search results showing an answer about WASP-39 b and a column of source links",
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
      id: "phone-launch",
      slug: "phone-launch",
      tier: "flagship",
      name: "Smartisan launch sites",
      role: "I led the frontend team that made these launches interactive.",
      tagline: "Interactive phone launches",
      period: "2013–2018",
      summary: "Tap a phone to turn on the piano. Then sweep across all seven colours.",
      craftNote:
        "On the Jianguo launch page, every phone followed the same wave. We wanted the colours to play like piano keys. The music never shipped. Here’s how it could have sounded.",
      metricBadge:
        "The seven backs come from the original desktop page. The motion is recreated. The piano, melody and touch controls are new.",
      stack: ["JavaScript", "CSS"],
      media: {
        kind: "image",
        src: "/work/phone-launch/jianguo-motion.webp",
        alt: "Seven colourful phones on the Jianguo overview page",
      },
      links: [],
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
