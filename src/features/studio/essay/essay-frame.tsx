import type { ReactNode, ComponentProps } from "react";
import type { Note } from "@/domain/profile-schema";
import { NOTES_PATH, notePath } from "@/domain/site-config";
import { ReadingLink } from "../notes";
import { NoteMeta } from "../note-meta";
import { ReadingMotion } from "./reading-motion";
import "./essay.css";

export interface EssayPage {
  note: Note;
  previous?: Note;
  next?: Note;
}
interface EssayProps extends EssayPage {
  cover: ReactNode;
  intro: ReactNode;
  children: ReactNode;
  closing?: ReactNode;
  related?: Note;
  steps?: ComponentProps<typeof ReadingMotion>["steps"];
  className?: string;
}

export function EssayFrame({
  note,
  previous,
  next,
  cover,
  intro,
  children,
  closing,
  related,
  steps = [],
  className = "",
}: EssayProps) {
  const onward = next ?? related;
  return (
    <article className={`starlab-essay ${className}`.trim()} aria-labelledby="title">
      <ReadingMotion steps={steps} />
      <div className="mast">
        <div className="lead">
          <div className="series">{note.series}</div>
          <h1 id="title">{note.title}</h1>
          <div className="author">
            <NoteMeta note={note} />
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
      {closing && (
        <div className="ending" id="closing">
          <div className="tiny-trio" aria-hidden="true">
            <i className="clay green" />
            <i className="clay violet" />
            <i className="clay orange" />
          </div>
          <p>{closing}</p>
        </div>
      )}
      <nav
        className="related"
        aria-label={related && !next ? "Related notes" : "Series navigation"}
      >
        <ReadingLink origin={note.slug} href={previous ? notePath(previous.slug) : NOTES_PATH}>
          <span aria-hidden="true">←</span>
          <span>{previous?.title ?? "All Notes"}</span>
        </ReadingLink>
        <ReadingLink origin={note.slug} href={onward ? notePath(onward.slug) : "/#starlab"}>
          <span>{onward?.title ?? "Explore StarLab"}</span>
          <span aria-hidden="true">→</span>
        </ReadingLink>
        <a href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </nav>
    </article>
  );
}
