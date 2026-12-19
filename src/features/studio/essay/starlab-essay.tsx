import { RotateCcw } from "lucide-react";
import type { Note } from "@/domain/profile-schema";
import { closing, story, type StoryBlock } from "@/domain/starlab-note";
import { NoteMeta } from "../note-meta";
import { Cover } from "./cover";
import { Sidebar } from "./sidebar";
import { Handoff } from "./handoff";
import { Instructions } from "./instructions";
import { Projects } from "./projects";
import { Timeline } from "./timeline";
import { WideTree } from "./tree-wide";
import { NarrowTree } from "./tree-narrow";
import { ReadingMotion } from "./reading-motion";
import "./essay.css";

const illustrations = {
  sidebar: Sidebar,
  handoff: Handoff,
  instructions: Instructions,
  projects: Projects,
  timeline: Timeline,
};
const steps = story.filter((block) => block.type === "decision");
const start = story.findIndex((block) => block.type === "heading");

function copy(text: string) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    return part;
  });
}

function section(block: StoryBlock, index: number) {
  switch (block.type) {
    case "illustration": {
      const Illustration = illustrations[block.figure];
      return <Illustration key={block.figure} />;
    }
    case "heading":
      return (
        <h2 key={block.id} id={block.id}>
          {block.text}
        </h2>
      );
    case "paragraph": {
      if (block.style === "intro") {
        const period = block.text.indexOf(". ") + 1;
        return (
          <p key={index} className="opening">
            {block.text.slice(0, period)} <span>{block.text.slice(period + 1)}</span>
          </p>
        );
      }
      return (
        <p key={index} className={block.style}>
          {copy(block.text)}
        </p>
      );
    }
    case "decision": {
      const { stage, title, text, alt } = block;
      return (
        <figure
          key={"stage-" + stage}
          className="leaf"
          id={"stage-" + (stage + 1)}
          data-start={stage}
          aria-label={"Starting a task · " + title}
        >
          <div className="leaf-head">
            <div className="chapter">
              <span className="no">{String(stage + 1).padStart(2, "0")}</span>
              <span className="name">{title}</span>
            </div>
            <div className="figure-controls">
              <button
                className="replay"
                type="button"
                disabled={stage === 0}
                title="Replay the change"
                aria-label={"Replay the change to " + title}
              >
                <RotateCcw size={17} aria-hidden="true" />
              </button>
              <div className="selector" role="group" aria-label="Compare stages in this diagram">
                {steps.map((step) => (
                  <button
                    key={step.stage}
                    type="button"
                    aria-label={`View 0${step.stage + 1} · ${step.title}`}
                    title={step.title}
                    data-at={step.stage}
                    aria-pressed={step.stage === stage}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="etching" role="img" aria-label={alt}>
            <WideTree stage={stage} />
            <NarrowTree stage={stage} />
          </div>
          <figcaption>{text}</figcaption>
        </figure>
      );
    }
  }
  throw new Error("Unsupported article block");
}

export function StarlabEssay({ note }: { note: Note }) {
  return (
    <article className="starlab-essay" aria-labelledby="title">
      <ReadingMotion steps={steps} />
      <div className="mast">
        <div className="lead">
          <div className="series">{note.series}</div>
          <h1 id="title">{note.title}</h1>
          <div className="author">
            <NoteMeta note={note} />
          </div>
        </div>
        <Cover />
      </div>
      <div className="intro prose" id="reading" tabIndex={-1}>
        {story.slice(0, start).map(section)}
      </div>
      <div className="journey">
        <div className="story prose">{story.slice(start).map(section)}</div>
      </div>
      <div className="ending" id="closing">
        <div className="tiny-trio" aria-hidden="true">
          <i className="clay green" />
          <i className="clay violet" />
          <i className="clay orange" />
        </div>
        <p>
          {closing[0]} <span>{closing[1]}</span>
        </p>
      </div>
      <div className="related">
        <a href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </article>
  );
}
