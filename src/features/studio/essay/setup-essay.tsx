import type { Note } from "@/domain/profile-schema";
import { notePath } from "@/domain/site-config";
import { setupClosing, setupStory, type SetupBlock } from "@/domain/starlab-setup-note";
import { starlabNote } from "@/domain/starlab-note";
import { ReadingLink } from "../notes";
import { EssayFrame } from "./essay-frame";
import { HomeCover } from "./home-cover";
import { HarnessFiles } from "./harness-files";
import { SharedRules } from "./shared-rules";
import { MemoryLoop } from "./memory-loop";
import { ChromeAgent } from "./chrome-agent";
import { Prompt } from "./prompt";
import "./setup-diagrams.css";
import "./setup-essay.css";

const figures = {
  harness: HarnessFiles,
  "shared-rules": SharedRules,
  "memory-loop": MemoryLoop,
  "chrome-agent": ChromeAgent,
};
const start = setupStory.findIndex((block) => block.type === "heading");

function inline(text: string) {
  return text.split(/(`[^`]+`|\*[^*]+\*|\[[^\]]+\])/g).map((part, i) => {
    if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
    if (part.startsWith("["))
      return (
        <ReadingLink key={i} origin="opening" href={notePath(starlabNote.slug)}>
          {part.slice(1, -1)}
        </ReadingLink>
      );
    return part;
  });
}

function section(block: SetupBlock, index: number) {
  switch (block.type) {
    case "paragraph":
      return (
        <p key={index} className={block.style}>
          {inline(block.text)}
        </p>
      );
    case "heading":
      return (
        <h2 key={block.id} id={block.id}>
          {block.text}
        </h2>
      );
    case "prompt":
      return (
        <Prompt key={index} number={block.number}>
          {inline(block.text)}
        </Prompt>
      );
    case "sample":
      return (
        <pre key={index} className={block.kind}>
          {block.text.split(/(^- .+$)/gm).map((line, i) =>
            line.startsWith("- ") ? (
              <span className="item" key={i}>
                {line}
              </span>
            ) : (
              line
            ),
          )}
        </pre>
      );
    case "illustration": {
      const Figure = figures[block.figure];
      return (
        <div key={block.figure} className={`illustration fp ${block.figure}`} id={block.figure}>
          <Figure />
        </div>
      );
    }
  }
  throw new Error("Unsupported setup article block");
}

export function SetupEssay({ note }: { note: Note }) {
  return (
    <EssayFrame
      note={note}
      className="setup-essay"
      monthOnly
      cover={<HomeCover />}
      intro={setupStory.slice(0, start).map(section)}
      closing={setupClosing}
    >
      {setupStory.slice(start).map(section)}
    </EssayFrame>
  );
}
