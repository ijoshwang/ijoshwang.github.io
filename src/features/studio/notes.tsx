"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { plainClick } from "../use-detail-hash";
import type { Note } from "@/domain/profile-schema";
import { notePath } from "@/domain/site-config";
import { SectionNavigation } from "./section-navigation";
import { hasNotesIndex, notesFor } from "./studio-view-model";
import chapter from "./chapter.module.css";
import styles from "./notes.module.css";

export const PublishedNotes = createContext<readonly Note[]>([]);

// Article links are ordinary document navigations. After a Back traversal
// hydration can focus the section or dialog before its link is available.
export function ReadingLink({
  href,
  origin,
  labelledBy,
  children,
}: {
  href: string;
  origin: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const { search } = useContext(SectionNavigation);
  const key = origin + href;
  const url = href.includes("#") ? href.replace("#", () => search + "#") : href + search;

  useEffect(() => {
    function restore() {
      if (history.state?.readingLink !== key) return;
      const target = link.current;
      if (!target?.getClientRects().length) return;
      // A new document can treat programmatic focus as keyboard input even
      // when a pointer opened the article. Keep the reader's place in both cases.
      target.toggleAttribute("data-pointer-return", history.state.readingPointer === true);
      history.replaceState({ ...history.state, readingLink: null, readingPointer: null }, "");
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "nearest", behavior: "instant" });
    }

    if (history.state?.readingLink !== key) return undefined;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(restore);
    });
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return (
    <a
      ref={link}
      href={url}
      aria-labelledby={labelledBy}
      onBlur={(event) => event.currentTarget.removeAttribute("data-pointer-return")}
      onKeyDown={(event) => event.currentTarget.removeAttribute("data-pointer-return")}
      onClick={(event) => {
        if (!plainClick(event)) return;
        history.replaceState(
          { ...history.state, readingLink: key, readingPointer: event.detail > 0 },
          "",
        );
      }}
    >
      {children}
    </a>
  );
}

export function RelatedNotes({ exhibit }: { exhibit?: string }) {
  const notes = useContext(PublishedNotes);
  // The full Notes list already appears immediately before About.
  if (!exhibit && hasNotesIndex(notes.length)) return null;
  const related = notesFor(notes, exhibit);
  if (!related.length) return null;
  return (
    <ul className={styles.related}>
      {related.map(({ slug, title }) => (
        <li key={slug}>
          <ReadingLink origin={exhibit ?? "about"} href={notePath(slug)}>
            Read “{title}” <span aria-hidden="true">→</span>
          </ReadingLink>
        </li>
      ))}
    </ul>
  );
}

export function NotesIndex() {
  const notes = useContext(PublishedNotes);
  if (!hasNotesIndex(notes.length)) return null;

  return (
    <section id="notes" tabIndex={-1} aria-labelledby="notes-title" className={styles.index}>
      <div className={styles.wrap}>
        <div>
          <p className={chapter.chapter}>Writing</p>
          <h2 className={chapter.heading} id="notes-title">
            Notes
          </h2>
        </div>
        <ol>
          {notes.map(({ slug, title, publishedOn }) => (
            <li key={slug}>
              <ReadingLink origin="index" href={notePath(slug)}>
                <time dateTime={publishedOn}>{publishedOn}</time>
                {title}
                <span aria-hidden="true">→</span>
              </ReadingLink>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
