import type { Note } from "./profile-schema";
import { setupNote } from "./starlab-setup-note";

export const todayIntro = {
  opening: "In the first two articles, I wrote about why I built StarLab and how it evolved.",
  definition: "StarLab is a repository I use as my agents’ working environment.",
  introduction:
    "It’s been pretty stable lately. I’m very happy with how it works, so I thought I’d draw a picture of what it looks like today.",
  transition: "I’ll go through each part in a bit more detail.",
};
export const todayStory = [
  { type: "heading", id: "home", text: "Keeping the working environment clean" },
  {
    type: "paragraph",
    text: "I keep the instructions, skills and programs I use across projects in that one folder.",
  },
  { type: "figure", name: "repository" },
  {
    type: "paragraph",
    text: "In the last article, I wrote about finding skills scattered across multiple harnesses. Now the ones I share across projects live in `.agents/skills/`.",
  },
  {
    type: "paragraph",
    text: "That makes it easy to manage my skills. I can go through the folder, trim an instruction or remove a skill I no longer use.",
  },
  { type: "paragraph", text: "A clean environment helps my agents run smoothly." },
  { type: "heading", id: "read", text: "Where I start" },
  {
    type: "paragraph",
    text: "I usually start in Codex or Antigravity. Whichever harness I use, I open a new thread in StarLab. I keep my instructions, shared context and daily activity logs there. The harness is just a layer on top, so StarLab itself is agent-agnostic.",
  },
  { type: "figure", name: "sidebars" },
  { type: "heading", id: "tools", text: "Where the work goes" },
  {
    type: "tools",
    entries: [
      {
        marks: ["drive"],
        text: [
          "**Google Drive** is my long-term archive. I keep all my important files there, along with large files and my original work. `AGENTS.md` points to `docs/agents/archives.md`, which explains what to archive and where to find it.",
        ],
      },
      {
        marks: ["notion"],
        text: [
          "I use **Notion** pages to collaborate with my agents. Notion also makes it easy for me to open and read my Markdown files from anywhere.",
          "I track tasks and alerts on my daily board. I also keep my instructions for sorting my inbox and checking my calendar in Notion. When I ask an agent to help with either, `AGENTS.md` points it to the right Notion page.",
        ],
      },
      {
        marks: ["codex", "antigravity"],
        text: [
          "Each harness keeps its own **conversation history**. A local service on my Mac mini reviews transcripts from Codex and Antigravity and records the day’s work in StarLab.",
        ],
      },
    ],
  },
  { type: "heading", id: "two-machines", text: "How I use StarLab across devices" },
  {
    type: "paragraph",
    text: "My Mac mini is my main workstation. It runs 24/7 and handles most of my work. I usually connect to it from my MacBook, though I sometimes work directly on the laptop too.",
  },
  {
    type: "paragraph",
    text: "Each Mac has its own copy of StarLab. I use Git to keep the instructions, skills and scripts in sync so my agents have the same working environment on both machines.",
  },
  {
    type: "paragraph",
    text: "While my MacBook is awake, a scheduled job copies new conversation transcripts to the mini. That gives me one place to review my work across both Macs.",
  },
  {
    type: "machines",
    caption:
      "Git syncs the working files. A separate job copies only text transcripts, leaving images, caches and app databases behind.",
  },
  { type: "heading", id: "overnight", text: "How StarLab improves over time" },
  {
    type: "paragraph",
    text: "At the same time each day, the macOS scheduler starts a review of the previous day’s work. An agent drafts a note if there’s anything to record. Python checks the format and length, and a second model call checks the facts against the logs.",
  },
  {
    type: "daily",
    caption:
      "If a check fails, the agent gets feedback and can revise the note before it goes into StarLab.",
  },
  {
    type: "paragraph",
    text: "Each week, an agent looks for recurring problems in my daily notes, failed runs and open issues. It can then suggest changes to the way I work.",
  },
  {
    type: "paragraph",
    text: "A daily health check looks for stopped services, problems in my repositories and missed jobs. It records the results in Notion.",
  },
  {
    type: "paragraph",
    text: "If a check fails on StarLab’s main branch, an agent can try a fix in a separate working copy. I allow only small, narrowly scoped fixes to merge automatically. They have to pass the tests and an independent review by another model.",
  },
  {
    type: "paragraph",
    text: "When I need to step in, I get a **Needs Human** card on my Notion board.",
  },
  { type: "figure", name: "decisions" },
  {
    type: "bridge",
    text: "My daily notes capture what I do. The changes I choose to keep say something about how I like to work.",
  },
  { type: "figure", name: "personal" },
  {
    type: "paragraph",
    text: "Models and agents change rapidly. I keep my environment and workflows in StarLab so I can build on what I’ve learned and get more consistent results.",
  },
] as const;
export const todayClosing = "The next agent doesn’t need to start from scratch.";

export const todayNote: Note = {
  status: "published",
  slug: "what-starlab-looks-like-today",
  title: "What StarLab Looks Like Today",
  series: "Evolving with Agents · 03",
  summary:
    "StarLab is where my agents work. Here’s how I use it across different agents and devices, and how it improves over time.",
  followUpTo: setupNote.slug,
  readingMinutes: 5,
  publishedOn: "2026-12-20",
  paragraphs: [
    todayIntro.opening,
    todayIntro.definition,
    todayIntro.introduction,
    todayIntro.transition,
    ...todayStory
      .flatMap((block): string[] => {
        switch (block.type) {
          case "figure":
            return [];
          case "tools":
            return block.entries.flatMap(({ text }) => [...text]);
          case "machines":
          case "daily":
            return [block.caption];
          default:
            return [block.text];
        }
      })
      .map((text) => text.replace(/[`*]/g, "")),
    todayClosing,
  ],
};
