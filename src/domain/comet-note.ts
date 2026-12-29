import type { Note } from "./profile-schema";

export interface CometTable {
  type: "table";
  id: string;
  label: string;
  headers: string[];
  rows: (string | string[])[][];
}

type Block =
  | { type: "paragraph"; text: string; limitations?: boolean }
  | { type: "list"; items: string[] }
  | CometTable
  | { type: "lookup" | "router" };

export const cometIntro = [
  "With the help of AI coding agents, we can build personal apps with the specific features we need.",
  "I’ve replaced most of the apps I use with ones I built for myself. I started with COMET, a native Mac translation app.",
  "When I’m not sure what a word or sentence means, I can select it in any app and press Option. A small card pops up with an explanation in Chinese.",
];

export const cometSections: { id: string; heading: string; blocks: Block[] }[] = [
  {
    id: "requirements",
    heading: "Starting with the requirements",
    blocks: [
      {
        type: "paragraph",
        text: "I started by telling my AI coding agent how I wanted COMET to work.",
      },
      {
        type: "list",
        items: [
          "For **a word**, start with a dictionary. Let me hear the pronunciation and read the English definitions.",
          "For **a sentence or paragraph**, show the Chinese translation directly.",
          "Keep **proper names and technical terms** in English and preserve their original spelling and capitalization.",
          "Let me listen to the whole sentence in English.",
          "Keep my clipboard intact.",
          "Switch models without reselecting the text.",
        ],
      },
      {
        type: "paragraph",
        text: "After talking it through, we agreed on the requirements, sketched out the architecture and made a plan for building COMET.",
      },
    ],
  },
  {
    id: "models",
    heading: "Choosing a translation model",
    blocks: [
      {
        type: "paragraph",
        text: "There were three options.",
      },
      {
        type: "table",
        id: "options",
        label: "Translation options",
        headers: ["Option", "Pros", "Cons"],
        rows: [
          [
            "Built-in (Apple or Chrome)",
            ["Minimal setup", "No per-call fee"],
            ["Limited control over terminology", "Tied to the platform"],
          ],
          [
            "Local (LM Studio)",
            ["Works offline", "Custom prompts"],
            ["Uses local memory", "Takes time to load"],
          ],
          [
            "Cloud (OpenAI API)",
            ["No local model to load", "Easy to switch models"],
            ["Requires a connection", "Usage fees"],
          ],
        ],
      },
      {
        type: "paragraph",
        text: "Using [MQM’s error categories](https://new.themqm.org/mqm-pillars/typology/) as a guide, my coding agent and I built a small dataset to test basic translation quality. Each case had one pass/fail check.",
      },
      {
        type: "table",
        id: "cases",
        label: "Examples of translation checks",
        headers: ["Test sentence", "What to check"],
        rows: [
          [
            "Set `COMET_PORT=4101` before running `npm run dev`.",
            "**Code** — Keep the assignment and command intact.",
          ],
          [
            "It wasn't until the bank declined the second transfer that I realized the first one had gone through twice.",
            "**Sequence** — The first transfer went through twice. The second was declined.",
          ],
          [
            "A 25-basis-point cut would bring the rate down to 4.75%, not by 4.75%.",
            "**Numbers** — Distinguish the final rate from the size of the cut.",
          ],
        ],
      },
      {
        type: "paragraph",
        text: "For a rough comparison, I scaled the pass rates from different test sets to 24 cases.",
      },
      {
        type: "table",
        id: "compare",
        label: "Estimated passes, response time and API cost",
        headers: [
          "Translator",
          "Runs on",
          "Estimated passes",
          "Median time",
          "Est. API cost per 1,000 lookups",
        ],
        rows: [
          ["Apple Translation", "Mac", "22/24", "0.12 s", "None"],
          ["Gemma 4 E4B", "Mac", "19/24", "1.68 s", "None"],
          ["HY-MT2 7B", "Mac", "24/24", "2.17 s", "None"],
          ["GPT-6 Sol", "OpenAI", "23/24", "1.16 s", "$0.495"],
          ["GPT-6 Luna", "OpenAI", "23/24", "0.88 s", "$0.025"],
          ["GPT-5.6 Terra", "OpenAI", "24/24", "1.21 s", "$0.542"],
        ],
      },
      {
        type: "paragraph",
        text: "Apple Translation gave me too little control over which terms stayed in English. HY-MT2 7B and Terra each passed all their checks.",
      },
      {
        type: "paragraph",
        text: "Luna matched Sol’s score and was faster and cheaper, so I’d try it first for a cost-sensitive product. I chose Sol because I preferred its Chinese phrasing. At my usage level, the estimated extra $0.47 per 1,000 lookups was well within my budget.",
      },
      {
        type: "paragraph",
        text: "**Limitations** — The scores were only a guide. The sample was small, and the checks missed nuances in phrasing.",
        limitations: true,
      },
    ],
  },
  {
    id: "architecture",
    heading: "Architecture and implementation",
    blocks: [
      {
        type: "paragraph",
        text: "When I press Option, the Swift app reads the selected text and opens the pop-up.",
      },
      {
        type: "paragraph",
        text: "COMET uses word count and punctuation to decide whether to try the dictionary first.",
      },
      {
        type: "lookup",
      },
      {
        type: "paragraph",
        text: "For **word lookup**, COMET adds a short Chinese explanation to each English definition. For **text translation**, it translates the whole selection into Chinese.",
      },
      {
        type: "paragraph",
        text: "COMET starts with Sol by default. If a request fails or the stream cuts out, COMET clears any partial text and tries the next model. Pressing Escape cancels the lookup.",
      },
      {
        type: "paragraph",
        text: "If a local model returns no Chinese for an English sentence, COMET retries once on the same model with a different prompt. For dictionary entries, it retries only the missing meanings.",
      },
      {
        type: "router",
      },
      {
        type: "paragraph",
        text: "COMET’s model API adapters convert both providers’ streams into a common format. This keeps the card model-agnostic.",
      },
      {
        type: "paragraph",
        text: "To speed up repeat lookups, COMET caches only complete replies from the selected model, keyed by task, text, model and prompt version.",
      },
      {
        type: "paragraph",
        text: "A reply can be complete and still miss the point. I can switch models on the card to compare translations of the same passage.",
      },
    ],
  },
  {
    id: "learn",
    heading: "What I learned",
    blocks: [
      {
        type: "paragraph",
        text: "I don’t need the most capable model for every task. Once I know which models meet the quality requirements, I can compare latency and cost.",
      },
      {
        type: "paragraph",
        text: "Two models can have the same pass rate and make different mistakes. If each consistently performs better on different tasks, routing by task could improve overall quality.",
      },
      {
        type: "paragraph",
        text: "Latency and cost depend on the whole system. I’d measure how long users wait for the first useful output and how much each successful task costs.",
      },
      {
        type: "paragraph",
        text: "A shared interface makes it easy to switch models. Regression tests based on real mistakes help me see what a switch would fix and what it might break.",
      },
    ],
  },
];

function plainText(block: Block): string[] {
  switch (block.type) {
    case "paragraph":
      return [block.text];
    case "list":
      return block.items;
    case "table":
      return block.rows.map((row) =>
        row
          .map(
            (cell, index) =>
              block.headers[index] + " · " + (typeof cell === "string" ? cell : cell.join(", ")),
          )
          .join(" · "),
      );
    default:
      return [];
  }
}

export const cometNote: Note = {
  status: "published",
  slug: "how-to-build-a-translation-app",
  title: "How to build a translation app",
  series: "Personal Software · 01",
  summary:
    "I built COMET to look up words and translate passages on my Mac. Here’s how I chose the models and handled failed requests.",
  readingMinutes: 5,
  publishedOn: "2026-12-29",
  paragraphs: [
    ...cometIntro,
    ...cometSections.flatMap(({ heading, blocks }) => [heading, ...blocks.flatMap(plainText)]),
  ].map((text) =>
    text
      .replace(/[`*]/g, "")
      .replaceAll("—", "–")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
  ),
};
