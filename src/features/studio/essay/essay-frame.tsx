import type { ReactNode, ComponentProps } from "react";
import type { Note } from "@/domain/profile-schema";
import { NoteMeta } from "../note-meta";
import { ReadingMotion } from "./reading-motion";
import "./essay.css";

interface EssayProps {
  note: Note;
  cover: ReactNode;
  intro: ReactNode;
  children: ReactNode;
  closing: ReactNode;
  steps?: ComponentProps<typeof ReadingMotion>["steps"];
  className?: string;
  monthOnly?: boolean;
}

export function EssayFrame({
  note,
  cover,
  intro,
  children,
  closing,
  steps = [],
  className = "",
  monthOnly,
}: EssayProps) {
  return (
    <article className={`starlab-essay ${className}`.trim()} aria-labelledby="title">
      <ReadingMotion steps={steps} />
      <div className="mast">
        <div className="lead">
          <div className="series">{note.series}</div>
          <h1 id="title">{note.title}</h1>
          <div className="author">
            <NoteMeta note={note} monthOnly={monthOnly} />
          </div>
        </div>
        {cover}
      </div>
      <div className="intro prose" id="reading" tabIndex={-1}>
        {intro}
      </div>
      <div className="journey">
        <div className="story prose">{children}</div>
      </div>
      <div className="ending" id="closing">
        <div className="tiny-trio" aria-hidden="true">
          <i className="clay green" />
          <i className="clay violet" />
          <i className="clay orange" />
        </div>
        <p>{closing}</p>
      </div>
      <div className="related">
        <a href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </article>
  );
}
