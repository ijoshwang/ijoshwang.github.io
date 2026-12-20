import type { Note } from "./profile-schema";
import { starlabNote } from "./starlab-note";

export type SetupBlock =
  | { type: "paragraph"; text: string; style?: "opening" }
  | { type: "heading"; id: string; text: string }
  | { type: "sample"; kind: "tree-block" | "sample multi"; text: string }
  | { type: "prompt"; number: number; label: string; text: string }
  | { type: "illustration"; figure: "harness" | "shared-rules" | "memory-loop" | "chrome-agent" };

export const setupStory: SetupBlock[] = [
  {
    type: "paragraph",
    style: "opening",
    text: "Whether I was using Codex or Antigravity, I’d open the same folder first. That’s [how StarLab began].",
  },
  {
    type: "paragraph",
    text: "Now that my agents had a home, I had to decide how to furnish it. I wanted to switch models halfway through a project and pick up where I’d left off.",
  },
  {
    type: "paragraph",
    text: "Trying a new model sometimes meant switching to a different *harness*, the environment that runs the agent. That could change the instructions, skills and memory available to the model.",
  },
  {
    type: "paragraph",
    text: "I started by comparing the global files that Codex, Antigravity and Claude Code use for instructions, skills and tool settings.",
  },
  {
    type: "illustration",
    figure: "harness",
  },
  {
    type: "paragraph",
    text: "Each harness organizes its files differently. Even the name of the instructions file varies.",
  },
  {
    type: "paragraph",
    text: "I wanted to write my rules once, in StarLab, and have all three read them from the same file.",
  },
  {
    type: "heading",
    id: "instructions",
    text: "Instructions",
  },
  {
    type: "paragraph",
    text: "I could paste the same rule into `AGENTS.md`, `GEMINI.md` and `CLAUDE.md`. Every change would mean editing three files.",
  },
  {
    type: "paragraph",
    text: "So I moved my global instructions into `config/global.AGENTS.md` in StarLab. I can edit them in one place and take them with me when I switch tools.",
  },
  {
    type: "paragraph",
    text: "A *symlink* lets each harness find the shared file. I can also point one of those links to a file with additional rules.",
  },
  {
    type: "illustration",
    figure: "shared-rules",
  },
  {
    type: "paragraph",
    text: "In the diagram, `GEMINI.md` points to `config/antigravity.AGENTS.md`.",
  },
  {
    type: "sample",
    kind: "sample multi",
    text: "Follow [the shared rules](./global.AGENTS.md) first.\n\nRecord the path of each SKILL.md used.",
  },
  {
    type: "paragraph",
    text: "Device-specific rules can go in `config/<device>.AGENTS.md`.",
  },
  {
    type: "sample",
    kind: "tree-block",
    text: "config/\n├── global.AGENTS.md\n├── antigravity.AGENTS.md\n└── <device>.AGENTS.md",
  },
  {
    type: "heading",
    id: "skills",
    text: "Skills",
  },
  {
    type: "paragraph",
    text: "For skills, all three harnesses agree on a filename. Anyone can write a `SKILL.md` file and share it online.",
  },
  {
    type: "paragraph",
    text: "Whenever I found a skill that looked useful, I’d install it globally so I could use it across projects.",
  },
  {
    type: "paragraph",
    text: "I once asked Hermes and Codex to research the same topic. Even with the same model and reasoning settings, they produced very different reports.",
  },
  {
    type: "paragraph",
    text: "When I asked why, Codex pointed out that the two agents had used different skills.",
  },
  {
    type: "paragraph",
    text: "Some of the built-in skills seemed powerful, but they felt like magic to me. I never quite knew what to expect.",
  },
  {
    type: "paragraph",
    text: "I wanted full control over my skills. I needed to know exactly which ones were installed, which an agent could use on its own and which I had to call myself.",
  },
  {
    type: "paragraph",
    text: "I went through the skills I’d installed globally, moved the ones I understood and still needed into StarLab and removed the rest.",
  },
  {
    type: "prompt",
    number: 1,
    label: "Organize my skills",
    text: "Group my global skills by source. Leave built-in and plugin skills alone. Flag any you can’t identify and ask me which personal skills to keep. Copy those into StarLab’s `.agents/skills/` and track them in Git. Remove only the global copies I approve.",
  },
  {
    type: "paragraph",
    text: "I felt more comfortable editing my skills once I could see exactly what I’d changed and undo it in Git.",
  },
  {
    type: "heading",
    id: "memory",
    text: "Memory",
  },
  {
    type: "paragraph",
    text: "With memory enabled, a harness can carry details from one conversation to the next. When I switch harnesses, those details don’t automatically come with me.",
  },
  {
    type: "paragraph",
    text: "I looked at several third-party memory systems and open-source projects. Most felt too complicated for what I needed.",
  },
  {
    type: "paragraph",
    text: "I borrowed a few ideas from OpenClaw and LLM Wiki. In StarLab, I ended up with a short profile and a folder of daily notes.",
  },
  {
    type: "sample",
    kind: "tree-block",
    text: "memory/\n├── user-profile.md\n└── daily/\n    └── YYYY-MM-DD.md",
  },
  {
    type: "paragraph",
    text: "I keep `user-profile.md` under 2,000 characters. It describes who I am and what I do. In StarLab’s `AGENTS.md`, I ask agents to read it only when that background is relevant.",
  },
  {
    type: "prompt",
    number: 2,
    label: "Create my profile",
    text: "Save only the information I approve. Describe who I am and what I do in `memory/user-profile.md`. Update StarLab’s `AGENTS.md` to tell agents to read my profile only when it’s relevant.",
  },
  {
    type: "paragraph",
    text: "Each harness keeps its own conversation history. StarLab summarizes the day’s work in `memory/daily/`. Agents read those notes as needed and can check the original conversation to verify a decision.",
  },
  {
    type: "prompt",
    number: 3,
    label: "Set up daily memory",
    text: "Set up a nightly task to summarize the day’s available Codex and Antigravity chats and Git commits in `memory/daily/YYYY-MM-DD.md`. Once a week, review the notes for recurring feedback and flag anything in my profile that’s out of date. Show me the evidence and suggest specific edits. Wait for my approval before updating my profile.",
  },
  {
    type: "illustration",
    figure: "memory-loop",
  },
  {
    type: "paragraph",
    text: "With each update I approve, the next agent has a little more to build on.",
  },
  {
    type: "heading",
    id: "workspace",
    text: "Workspace",
  },
  {
    type: "paragraph",
    text: "I keep a short index of my projects in StarLab. The files and decisions for each project stay in its own repository.",
  },
  {
    type: "paragraph",
    text: "The repositories sit side by side. I’ve used `paperkite` and `daybook` as aliases here.",
  },
  {
    type: "sample",
    kind: "tree-block",
    text: "~/workspace/\n├── starlab/\n│   └── AGENTS.md\n├── paperkite/\n│   └── AGENTS.md\n└── daybook/\n    └── AGENTS.md",
  },
  {
    type: "paragraph",
    text: "Each entry in `starlab/AGENTS.md` tells the agent what a project is for and which file to read first.",
  },
  {
    type: "sample",
    kind: "sample multi",
    text: "## Workspace Repos\n\nProjects live in ~/workspace/<name>/.\n\n- paperkite/AGENTS.md — Articles and illustrations.\n- daybook/AGENTS.md — Daily reading.",
  },
  {
    type: "paragraph",
    text: "I keep the links to working drafts in `paperkite/AGENTS.md`. When a draft moves, I update its link there. The entry in StarLab stays the same.",
  },
  {
    type: "prompt",
    number: 4,
    label: "Update my project index",
    text: "Read each project’s `AGENTS.md`. Update the project index in StarLab’s `AGENTS.md` with each project’s location, purpose and starting file. Follow the links and flag any that are out of date.",
  },
  {
    type: "heading",
    id: "tools",
    text: "Tools",
  },
  {
    type: "paragraph",
    text: "For some tasks, my agents needed a browser. Codex and Antigravity both had browser settings, but the behavior was inconsistent. Sometimes an agent used the built-in browser. Other times it connected to Chrome through MCP, a way for agents to use external tools. I kept getting the same permission requests, and the browser occasionally crashed.",
  },
  {
    type: "paragraph",
    text: "I gave my agents their own Chrome profile so I could choose which accounts and site permissions they used. Codex and Antigravity both connect to it through the same MCP server, `chrome-agent`.",
  },
  {
    type: "paragraph",
    text: "I left the connection details in each harness. Codex reads its global MCP settings from `~/.codex/config.toml` and Antigravity from `~/.gemini/config/mcp_config.json`.",
  },
  {
    type: "illustration",
    figure: "chrome-agent",
  },
  {
    type: "paragraph",
    text: "Those settings tell each agent how to connect. In StarLab, I wrote down when to use Chrome Agent and what to do if the connection fails.",
  },
  {
    type: "prompt",
    number: 5,
    label: "Connect to Chrome",
    text: "Create a separate Chrome profile for my agents. Configure `chrome-agent` in Codex and Antigravity and verify that both connect to that profile. Add a rule to StarLab to use Chrome Agent by default for browser tasks. If the connection fails, stop and report the problem.",
  },
  {
    type: "paragraph",
    text: "Browsing has been much more reliable for me since then. I know exactly which profile to open when I want to sign in to a site or change a permission for both agents.",
  },
  {
    type: "heading",
    id: "onboarding",
    text: "Bringing a new agent home",
  },
  {
    type: "paragraph",
    text: "When I install a new agent, most of what it needs is already in StarLab. I open the folder and give it one setup prompt.",
  },
  {
    type: "prompt",
    number: 6,
    label: "Bring a new agent home",
    text: "Read StarLab’s `AGENTS.md`. Compare your global instructions with `config/global.AGENTS.md` and check which skills you can load and whether you can access my profile. Flag conflicts and ask which rules to share. Once I approve, back up your global instructions and merge the shared rules. In `config/<harness>.AGENTS.md`, put any extra rules below a reference to `global.AGENTS.md`. Where supported, symlink your original path to the appropriate file. Connect to Chrome Agent through MCP. Verify the setup and report anything that still needs my help.",
  },
  {
    type: "paragraph",
    text: "After setup, I start a fresh chat. I keep my work threads in StarLab, even when a task spans several repositories.",
  },
];

export const setupClosing = "Now the next agent can move right in.";

export const setupNote: Note = {
  status: "published",
  slug: "how-i-built-starlab",
  title: "How I Built StarLab",
  series: "Evolving with Agents · 02",
  summary:
    "Now that my agents had a home, I had to decide how to furnish it. I wanted to switch models halfway through a project and pick up where I’d left off.",
  readingMinutes: 6,
  publishedOn: "2026-12-19",
  followUpTo: starlabNote.slug,
  paragraphs: [
    ...setupStory.flatMap((block) => {
      if (block.type === "illustration") return [];
      // Use the plain-text separator in profile.json, preserving the typeset code on the page.
      if (block.type === "sample") return [block.text.replaceAll(" — ", " - ")];
      return [block.text.replace(/[`*[\]]/g, "")];
    }),
    setupClosing,
  ],
};
