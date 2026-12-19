import type { Note } from "./profile-schema";

type Decision = { type: "decision"; stage: number; title: string; text: string; alt: string };
export type StoryBlock =
  | { type: "paragraph"; text: string; style?: "intro" | "question" }
  | { type: "heading"; text: string; id: string }
  | {
      type: "illustration";
      figure: "timeline" | "sidebar" | "handoff" | "projects" | "instructions";
    }
  | Decision;

export const story: StoryBlock[] = [
  {
    type: "paragraph",
    text: "Time flies. AI evolves even faster.",
    style: "intro",
  },
  {
    type: "paragraph",
    text: "2026 is almost over. This time last year, I’d just switched from Cursor to Claude Code. Since then, I’ve tried several more agents, and they’ve changed the way I work for good.",
  },
  {
    type: "paragraph",
    text: "I don’t know about you, but these days I hardly ever write a line of code by hand. Even though fixing a typo myself would be faster, I usually ask an agent to do it.",
  },
  {
    type: "paragraph",
    text: "Why? When I stop to edit the code, I lose my train of thought. Getting it back usually takes longer than it takes the agent to fix the typo.",
  },
  {
    type: "paragraph",
    text: "AI has made my work easier and helped me get more done. So I wanted to reflect on my journey with agents.",
  },
  {
    type: "illustration",
    figure: "timeline",
  },
  {
    type: "heading",
    id: "codex",
    text: "Back to the beginning",
  },
  {
    type: "paragraph",
    text: "When I started using Codex, I had several projects in the sidebar, each with its own threads.",
  },
  {
    type: "paragraph",
    text: "Before I could even type a prompt, I had a few decisions to make.",
  },
  {
    type: "decision",
    stage: 0,
    title: "Codex",
    text: "For project work, I checked both the project and its threads.",
    alt: "In Codex I chose Chat or Work, checked whether the task belonged to a project, chose the project and decided whether to resume a thread.",
  },
  {
    type: "paragraph",
    text: "While an agent worked, I’d often start something else. When I came back, I had to find the right thread and remember where I’d left off.",
  },
  {
    type: "paragraph",
    text: "Each choice was simple. The more work I took on, the more I had to keep track of. That added to my **cognitive load**.",
  },
  {
    type: "paragraph",
    text: "So I set up a central project in Codex. Looking back, that was the earliest version of StarLab.",
  },
  {
    type: "illustration",
    figure: "sidebar",
  },
  {
    type: "heading",
    id: "central",
    text: "What did the central project solve?",
  },
  {
    type: "paragraph",
    text: "To Codex, Central was just another project. To me, it was where all my work began.",
  },
  {
    type: "paragraph",
    text: "I still had to choose between Chat and Work. For a question, I opened Chat. For work, I opened a thread in Central. I could start typing before I’d figured out which project needed my attention.",
  },
  {
    type: "decision",
    stage: 1,
    title: "A central project",
    text: "I opened a thread in Central for work. I still had to name the project.",
    alt: "Chat opens as usual. For work I start a new thread in Central. If the work belongs to a project I tell the agent its name.",
  },
  {
    type: "paragraph",
    text: "At first, I hoped Codex could use what ChatGPT remembered about my projects to figure out where each task belonged. That said, I couldn’t count on it. Even after I wrote down some rules in the project docs, I often had to remind the agent which project to use. I couldn’t tell which details Codex would remember in a new thread.",
  },
  {
    type: "paragraph",
    text: "I’d ask it to open a thread in that project, do the work there and bring the result back to Central. And sometimes it just lost track, so I had to ask for follow-ups.",
  },
  {
    type: "paragraph",
    text: "I became a nagging manager, constantly asking in Central, “How’s Project A coming along?” and “Why isn’t the last task finished yet?”",
  },
  {
    type: "heading",
    id: "my-dot",
    text: "A new agent pattern",
  },
  {
    type: "paragraph",
    text: "Then one day, Grok Bot launched, and I felt really excited. I could ask a question or give it a task in the same conversation. I no longer had to choose between Chat and Work.",
  },
  {
    type: "paragraph",
    text: "When dots came to ChatGPT, I tried one right away.",
  },
  {
    type: "paragraph",
    text: "My dot handled everyday tasks well. For project work, though, I still had to tell my dot which project to use. Otherwise, I couldn’t be sure it was working with the right files and instructions.",
  },
  {
    type: "decision",
    stage: 2,
    title: "One conversation",
    text: "I tried my dot as a single entry point. I still had to name the project.",
    alt: "I tried my dot instead of starting in Central. Chat and work shared a conversation, but I still had to tell my dot which project to use.",
  },
  {
    type: "paragraph",
    text: "I also noticed how much I cared about the handoff. For simple everyday requests, I was happy to let my dot pass my instructions along. When I’m coding, I want to write the exact prompt the coding agent receives.",
  },
  {
    type: "paragraph",
    text: "But with my dot as an intermediary, I felt like I was losing control. I wasn’t sure the final result would match my expectations.",
  },
  {
    type: "paragraph",
    text: "I’m often very specific about what the agent can change, what it should leave alone and when it should check with me. If my dot relayed my request, I was afraid some of those details might get lost.",
  },
  {
    type: "paragraph",
    text: "I also like to steer the work as I go. In a Codex session, I can see what the agent is doing and steer it mid-task. Doing that through my dot felt less direct.",
  },
  {
    type: "illustration",
    figure: "handoff",
  },
  {
    type: "heading",
    id: "project-index",
    text: "What I learned from bots and dots",
  },
  {
    type: "paragraph",
    text: "What I really wanted was the convenience of one place to start and the control of a direct conversation. So I took another look at my central project in Codex.",
  },
  {
    type: "paragraph",
    text: "Why does a thread have to live in the same project as the code it works on?",
    style: "question",
  },
  {
    type: "paragraph",
    text: "I’d been choosing where to have the conversation and where to do the work in a single step. I could make those decisions separately.",
  },
  {
    type: "paragraph",
    text: "I tried keeping all my threads in Central, one per task. The code stayed in each project’s own repository.",
  },
  {
    type: "paragraph",
    text: "In Central’s `AGENTS.md`, I wrote a sentence or two describing what each project was for and where to find its files. From there, the agent could follow links to the instructions and decisions I kept with each project.",
  },
  {
    type: "decision",
    stage: 3,
    title: "A project index",
    text: "Back in Central, I put the project index in AGENTS.md so the agent could look it up.",
    alt: "I ask in Central. The project lookup has moved to the folder on the right. The agent reads the project index in AGENTS.md.",
  },
  {
    type: "paragraph",
    text: "I think of those linked notes as my project memory.",
  },
  {
    type: "paragraph",
    text: "Now I could keep just Central in the sidebar. Threads about different projects sat alongside one-off personal tasks. Even when the work spanned several repositories, I could follow it and steer it in the same conversation.",
  },
  {
    type: "illustration",
    figure: "projects",
  },
  {
    type: "paragraph",
    text: "The project list I used to carry in my head was now in a file. The agent doing the work could read it directly.",
  },
  {
    type: "heading",
    id: "the-same-files",
    text: "A benefit I hadn’t expected",
  },
  {
    type: "paragraph",
    text: "In November, Gemini 4 Neon came out. It was good enough at the kind of coding I do that I started using it more often than Codex.",
  },
  {
    type: "paragraph",
    text: "Out of habit, I used Codex for some projects and Gemini in Antigravity for others. I was wary of switching agents halfway through a project because I didn’t want to lose context.",
  },
  {
    type: "paragraph",
    text: "Then I opened Central in Antigravity.",
  },
  {
    type: "paragraph",
    text: "I’d always thought of Central as a Codex project. But my project index and instructions were just files in a folder I owned. Gemini could read them too, even in a brand-new thread.",
  },
  {
    type: "paragraph",
    text: "That folder became StarLab. I keep it in a Git repository.",
  },
  {
    type: "paragraph",
    text: "Whenever I catch myself making the same decision over and over, I try to write down how I make it. That’s how my project index grew. For each project, I describe when to use it and which files to read first.",
  },
  {
    type: "paragraph",
    text: "If a decision affects several projects, I can record it once and point each project to it. I know where to find it when I need to change it.",
  },
  {
    type: "paragraph",
    text: "I wanted that same convenience for the rules I used across all my projects.",
  },
  {
    type: "paragraph",
    text: "I keep my global instructions in StarLab’s `config/global.AGENTS.md` file. On my MacBook, Codex’s `AGENTS.md` and Antigravity’s `GEMINI.md` are both symbolic links (symlinks) to that file.",
  },
  {
    type: "illustration",
    figure: "instructions",
  },
  {
    type: "paragraph",
    text: "For a tool that supports this setup, I only have to make the link once. After that, I can edit the rules in one place and use Git to see exactly what changed.",
  },
  {
    type: "heading",
    id: "starlab",
    text: "A home for my agents",
  },
  {
    type: "paragraph",
    text: "Today I choose between Codex and Antigravity based on which model suits the task and how much of my quota I have left in each app. Either way, I open a new thread in StarLab and describe what I have in mind. A quick question, a one-off task and a new project all start the same way.",
  },
  {
    type: "decision",
    stage: 4,
    title: "A home for my agents",
    text: "I open a thread in StarLab. My files stay with me when I switch agents.",
    alt: "I have a question. I open a new thread in StarLab. Codex and Gemini can use the same project index and instructions.",
  },
  {
    type: "paragraph",
    text: "I used to set up my work inside each new tool. Now I have a working environment of my own, with full control over what goes into it.",
  },
  {
    type: "paragraph",
    text: "When a new model comes out, I can try it on the work I’m already doing. When I switch agents, I can bring the new one into StarLab. My project notes, rules and skills are already there.",
  },
  {
    type: "paragraph",
    text: "I set out to make fewer decisions before starting work. Somewhere along the way, I built a home for agents.",
  },
  {
    type: "paragraph",
    text: "This is just the beginning.",
  },
];
export const closing = ["AI agents come and go.", "Your environment stays with you."] as const;

export const starlabNote: Note = {
  status: "published",
  slug: "why-i-started-building-starlab",
  title: "Why I Started Building StarLab",
  series: "Evolving with Agents · 01",
  summary:
    "I wanted to spend less time choosing projects and finding old threads. I ended up building StarLab, a home for my AI agents.",
  readingMinutes: 6,
  publishedOn: "2026-12-19",
  paragraphs: [
    ...story.flatMap((block) =>
      block.type === "illustration" ? [] : [block.text.replace(/\*\*|`/g, "")],
    ),
    closing.join(" "),
  ],
};
