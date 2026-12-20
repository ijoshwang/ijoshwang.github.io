import type { Note } from "@/domain/profile-schema";
import { notePath } from "@/domain/site-config";
import { starlabNote } from "@/domain/starlab-note";
import { setupNote } from "@/domain/starlab-setup-note";
import { todayIntro, todayStory, todayClosing } from "@/domain/starlab-today-note";
import { ReadingLink } from "../notes";
import { EssayFrame } from "./essay-frame";
import { TodayCover } from "./today-cover";
import {
  Architecture,
  Repository,
  Sidebars,
  Machines,
  Decisions,
  Personal,
} from "./today-diagrams";
import { DailyReview } from "./daily-review";
import "./setup-essay.css";
import "./today-essay.css";

const illustrations = {
  repository: Repository,
  sidebars: Sidebars,
  decisions: Decisions,
  personal: Personal,
};
function inline(text: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return part;
  });
}

function opening() {
  return todayIntro.opening.split(/(why I built StarLab|how it evolved)/g).map((part, i) => {
    const note =
      part === "why I built StarLab" ? starlabNote : part === "how it evolved" ? setupNote : null;
    return note ? (
      <ReadingLink key={i} origin="opening" href={notePath(note.slug)}>
        {part}
      </ReadingLink>
    ) : (
      part
    );
  });
}

function section(block: (typeof todayStory)[number], index: number) {
  switch (block.type) {
    case "heading":
      return (
        <h2 id={block.id} key={block.id}>
          {block.text}
        </h2>
      );
    case "paragraph":
      return <p key={index}>{inline(block.text)}</p>;
    case "bridge":
      return (
        <p key={index} className="bridge">
          {block.text}
        </p>
      );
    case "figure": {
      const Diagram = illustrations[block.name];
      return <Diagram key={block.name} />;
    }
    case "machines":
      return <Machines key={index} caption={block.caption} />;
    case "daily":
      return <DailyReview key={index} caption={block.caption} />;
    case "tools":
      return (
        <div className="tools-in-use" key={index}>
          {block.entries.map(({ marks, text }) => (
            <div key={marks[0]} className="tool-story">
              <span className="tool-marker" aria-hidden="true">
                {marks.map((mark) => (
                  <img
                    key={mark}
                    alt=""
                    className={"mark-" + mark}
                    src={"/notes/starlab/logos/" + mark + ".svg"}
                  />
                ))}
              </span>
              {text.map((line) => (
                <p key={line}>{inline(line)}</p>
              ))}
            </div>
          ))}
        </div>
      );
  }
  throw new Error("Unsupported article block");
}

export function TodayEssay({ note }: { note: Note }) {
  return (
    <EssayFrame
      note={note}
      className="setup-essay today-essay"
      monthOnly
      cover={<TodayCover />}
      closing={todayClosing}
      intro={
        <>
          <p className="opening">{opening()}</p>
          <p>{todayIntro.summary}</p>
          <Architecture />
          <p>{todayIntro.transition}</p>
        </>
      }
    >
      {todayStory.map(section)}
    </EssayFrame>
  );
}
