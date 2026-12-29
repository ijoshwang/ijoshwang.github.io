import { cometNote } from "./comet-note";
import { annotationExercise, annotationLead, annotationPhotos } from "./annotation";
import { ProfileSchema, type Profile } from "./profile-schema";
import { launchCaptures, launchNotes } from "./smartisan";
import { SITE_URL } from "./site-config";
import { starlabNote } from "./starlab-note";
import { todayNote } from "./starlab-today-note";
import { setupNote } from "./starlab-setup-note";

const rawProfile: Profile = {
  version: "4.0.0",
  updatedAt: "2026-12-29",
  identity: {
    name: "Josh Wang",
    fullName: "Huijun (Josh) Wang",
    role: "AI Builder",
    location: "Hong Kong / Worldwide Remote",
    availability: "Open to Senior & Staff AI, Agent, or Full-Stack Roles",
    bio: [
      "I turn complex workflows into simple tools people enjoy using.",
      "From industrial design and engineering leadership to building with AI agents, I care most about simplicity, craftsmanship, and making hard work feel effortless.",
    ],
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
    eyebrow: "Current experiment",
    name: "StarLab",
    period: "2026 to present",
    tagline: "A personal agent OS that keeps working between sessions.",
    summary: "I can switch models and agents while keeping my knowledge, skills and rules.",
    beforeTitle: "Before StarLab",
    beforeSubtitle: "My memory, skills and project notes were scattered across tools.",
    beforeHumanLabel: "I had to keep multiple agents in sync.",
    beforeHumanSummary: "Which project do I open for this session?",
    beforeLoadLabel: "Did I sync the latest changes everywhere?",
    exampleLabel: "Example projects and Git history. These revisions are illustrative.",
    workspaces: [
      {
        agentId: "codex",
        examples: [
          {
            project: "COMET",
            topic: "Local translation",
            path: "comet/context.md",
            earlier: "Translate a selection from the current page.",
            current: "Use the local model to translate selected text without leaving the page.",
            kind: "Context",
          },
          {
            project: "Survey editor",
            topic: "Question blocks",
            path: "survey/memory.md",
            earlier: "Use a fixed sequence of questions.",
            current: "Let authors reorder question blocks without losing their branching rules.",
            kind: "Memory",
          },
          {
            project: "Snap",
            topic: "Screenshot text",
            path: "snap/check.md",
            earlier: "Find the text in a selected area.",
            current: "Let me correct the captured text before sending it to COMET.",
            kind: "Skills",
          },
        ],
      },
      {
        agentId: "gemini",
        examples: [
          {
            project: "Portfolio site",
            topic: "Mobile navigation",
            path: "site/context.md",
            earlier: "Keep the phone menu compact.",
            current: "Put the menu on the left and keep GitHub visible.",
            kind: "Context",
          },
          {
            project: "Annotation Tools",
            topic: "Label shortcuts",
            path: "labels/memory.md",
            earlier: "Switch between labeling tools with the toolbar.",
            current: "Keep the current selection when I switch from a box to a mask.",
            kind: "Memory",
          },
          {
            project: "Launch site",
            topic: "Motion tests",
            path: "launch/check.md",
            earlier: "Check the phone animation on a desktop.",
            current:
              "Check the scroll sequence on small screens and offer a still version for reduced motion.",
            kind: "Skills",
          },
        ],
      },
      {
        agentId: "shopping-agent",
        examples: [
          {
            project: "News reader",
            topic: "Delivery checks",
            path: "reader/check.md",
            earlier: "Check if the reading app is online.",
            current: "Check when the last edition arrived, even if the app is online.",
            kind: "Skills",
          },
          {
            project: "Inbox agent",
            topic: "Meeting conflicts",
            path: "inbox/context.md",
            earlier: "Draft a reply to invitations.",
            current:
              "Check my calendar before suggesting a time. Leave replies in drafts for approval.",
            kind: "Context",
          },
          {
            project: "Cart monitor",
            topic: "Price limits",
            path: "cart/memory.md",
            earlier: "Ask for approval before payment.",
            current: "Ask me again if the final price changes after approval.",
            kind: "Memory",
          },
        ],
      },
    ],
    bridgeRulesLabel:
      "My projects stay in place. Their context and reusable skills move into StarLab.",
    bridgeLabel: "I brought my project history together.",
    externalLayerLabel: "Active agents",
    osTitle: "StarLab OS",
    osSubtitle: "My agents use the same files. I can see every change and choose what to share.",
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
        id: "gemini",
        name: "Gemini",
        roleGroup: "specialists",
        short: "Coding & research",
        accent: "teal",
      },
      {
        id: "shopping-agent",
        name: "Hermes",
        roleGroup: "specialists",
        short: "Workflow agent",
        accent: "amber",
      },
    ],
    coreTitle: "Shared OS Core",
    coreSubtitle: "One Git repository I control.",
    corePillars: [
      {
        id: "memory",
        name: "Memory & context",
        short: "My preferences, decisions and project notes",
        detail:
          "Two-tier Git-native memory keeps curated preferences compact and chronological logs on demand across every agent.",
        accent: "indigo",
      },
      {
        id: "skills",
        name: "Skills",
        short: "Workflows you can reuse across agents",
        detail:
          "Repo-tracked skills, coding standards, and explicit veto lessons load progressively on trigger.",
        accent: "teal",
      },
      {
        id: "guardrails",
        name: "Guardrails",
        short: "What agents can do on their own",
        detail:
          "Scoped autonomy tiers, isolated git worktrees, and strict trust boundaries govern what agents may touch.",
        accent: "amber",
      },
    ],
    loopTitle: "Evolution Loop",
    loopSubtitle: "I review each change",
    loopStages: [
      {
        id: "schedules",
        name: "Schedules & distillation",
        short: "Find recurring patterns in the logs",
        detail:
          "Deterministic schedules skip idle days at zero token cost, running recurring checks and distilling daily sessions.",
        accent: "teal",
      },
      {
        id: "evals",
        name: "Verification & Evals",
        short: "Test a proposed change",
        detail:
          "Deterministic checks verify technical correctness while an independent fresh-context Judge grades subjective outputs on Pass/Fail rubrics.",
        accent: "indigo",
      },
      {
        id: "validation",
        name: "Human Sign-Off",
        short: "I decide what enters the core",
        detail:
          "External side effects pause for your approval, and durable OS upgrades only land via reviewable PRs.",
        accent: "amber",
      },
    ],
    dayTitle: "A day with StarLab",
    dayDescription: "Scripted chats and sample notes. No live actions.",
    moments: [
      {
        id: "brief",
        time: "07:30",
        title: "Morning brief",
        tab: "Brief",
        agentId: "chatgpt-dot",
        action: "brings me my reading and what needs my attention.",
        note: "Keep translations offline",
        reads: [],
        chats: [
          {
            agentId: "chatgpt-dot",
            greeting: "Morning, Josh. I picked 3 stories. You have 2 requests.",
            prompt: "Keep today’s translations offline.",
            reply: "I’ll save that in StarLab.",
          },
        ],
      },
      {
        id: "console",
        time: "08:15",
        title: "System check",
        tab: "Review",
        agentId: "grok-bot",
        action: "checks system health and flags decisions for me.",
        note: "Ask before paying",
        reads: ["brief"],
        chats: [
          {
            agentId: "grok-bot",
            greeting: "All systems healthy. Start both builds?",
            prompt: "Yes. Ask me before any release or payment.",
            reply: "On it. Translation stays on your Mac.",
          },
        ],
      },
      {
        id: "coding",
        time: "10:00",
        title: "Parallel builds",
        tab: "Build",
        agentId: "codex",
        action:
          "works on Snap in one chat. Gemini works on COMET in another. Both read my offline preference.",
        note: "Two builds to review",
        reads: ["brief"],
        chats: [
          {
            agentId: "codex",
            project: "Snap",
            prompt: "Add text capture to Snap.",
            reply: "Ready to test. The text stays on your Mac.",
          },
          {
            agentId: "gemini",
            project: "COMET",
            prompt: "Add phrase translation.",
            reply: "COMET now translates offline.",
          },
        ],
      },
      {
        id: "cart",
        time: "17:30",
        title: "Weekly shop",
        tab: "Shop",
        agentId: "shopping-agent",
        action: "prepares the weekly cart and waits for my approval.",
        note: "Cart awaiting approval",
        reads: ["console"],
        chats: [
          {
            agentId: "shopping-agent",
            greeting: "Your weekly cart is ready. Coffee, oats and towels for HK$180.",
            prompt: "Did you check out?",
            reply: "No. I’m waiting for your OK.",
          },
        ],
      },
      {
        id: "journal",
        time: "22:00",
        title: "Daily journal",
        tab: "Journal",
        agentId: "gemini",
        action: "turns the day’s notes into a journal and suggests what to keep.",
        note: "Journal drafted",
        reads: ["brief", "console", "coding", "cart"],
        chats: [
          {
            agentId: "gemini",
            prompt: "How did today go?",
            reply: "Two builds ready. Cart on hold. I drafted your journal for review.",
            followUp: "Keep translations offline tomorrow, too?",
          },
        ],
      },
    ],
  },
  gallery: ["webpilot", "survey-editor", "ai-annotation", "phone-launch"],
  projects: [
    {
      id: "webpilot",
      slug: "webpilot",
      tier: "flagship",
      name: "WebPilot",
      role: "I built the AI research workspace and its Chrome extension.",
      tagline: "Search the web with AI and summarize pages in Chrome.",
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
      id: "survey-editor",
      slug: "survey-editor",
      tier: "flagship",
      name: "Survey Platform",
      role: "I designed the editor and led the team that built it.",
      tagline: "Build surveys by editing and rearranging questions in place.",
      period: "2021–2022",
      metricBadge: "3 min → 30 sec",
      metricCaption: "Time to create a survey at Kuaishou",
      summary:
        "I made the survey itself the editor. Each question is a block you can edit, answer and move in place.",
      craftNote:
        "Adding a question meant finding a hidden menu, filling out a form and confirming it. We took a cue from Notion. You could type, press Enter for the next option and change a whole block without starting over.",
      highlights: [
        "Only this demo lets you answer while you edit. The original editor had a separate preview.",
        "I’ve illustrated the purchased form from memory.",
      ],
      stack: ["TypeScript", "React"],
      links: [],
    },
    {
      id: "ai-annotation",
      slug: "ai-annotation",
      tier: "flagship",
      name: "Annotation Tools",
      role: "I led the redesign and brought separate labeling tools into one workspace.",
      tagline: "Label images, 3D point clouds and audio recordings.",
      period: "2019–2020",
      summary: `${annotationLead} Try the box and keypoint tools on a car and its wheels.`,
      craftNote:
        "Each task used to have its own panel of tools. I designed the APIs and helped unify the data model. A vehicle could own both a box and a set of wheel points. We kept those links intact when people changed the box.",
      metricBadge: "Over 30%",
      metricCaption: "Reported productivity gain across the broader redesign",
      highlights: [
        annotationExercise,
        ...annotationPhotos.map(({ name, credit, license }) => `${name} · ${credit} (${license})`),
      ],
      stack: ["TypeScript"],
      media: {
        kind: "image",
        src: annotationPhotos[0].src,
        alt: "Blue sports car parked beside the road",
        gallery: annotationPhotos,
      },
      links: [],
    },
    {
      id: "phone-launch",
      slug: "phone-launch",
      tier: "flagship",
      name: "Phone Launch Sites",
      role: "I led the frontend team that made these launches interactive.",
      tagline: "Compare colours, unbox a Smartisan phone and inspect the details.",
      period: "2016–2018",
      highlights: Object.values(launchNotes),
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
        gallery: launchCaptures,
        piano: {
          credit: "Alexander Holm",
          name: "Salamander Grand Piano",
          source: "https://github.com/Tonejs/audio/tree/master/salamander",
          license: "CC BY 3.0",
          licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
          modifications: "transposed, shaped and mixed in the browser",
        },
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
  notes: [cometNote, todayNote, setupNote, starlabNote],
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
