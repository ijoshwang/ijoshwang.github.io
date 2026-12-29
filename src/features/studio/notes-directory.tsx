import { cometNote } from "@/domain/comet-note";
import { CometCover } from "./essay/comet-cover";
import { todayNote } from "@/domain/starlab-today-note";
import { TodayCover } from "./essay/today-cover";
import { setupNote } from "@/domain/starlab-setup-note";
import { HomeCover } from "./essay/home-cover";
import type { Note } from "@/domain/profile-schema";
import { notePath } from "@/domain/site-config";
import { starlabNote } from "@/domain/starlab-note";
import { Cover } from "./essay/cover";
import { NoteMeta } from "./note-meta";
import { ReadingLink } from "./notes";
import { newestFirst } from "./studio-view-model";
import chapter from "./chapter.module.css";
import styles from "./notes.module.css";

export function NotesDirectory({ notes }: { notes: readonly Note[] }) {
  const first = notes.find(({ slug }) => slug === starlabNote.slug);
  return (
    <section aria-labelledby="notes-title" className={styles.directory}>
      <div className={styles.directoryHeading}>
        <h1 className={chapter.heading} id="notes-title">
          Notes
        </h1>
        {first && notes.some((note) => note.followUpTo === first.slug) && (
          <ReadingLink origin="series-start" href={notePath(first.slug)}>
            <span>Start the StarLab series</span> <span aria-hidden="true">→</span>
          </ReadingLink>
        )}
      </div>
      <ol>
        {newestFirst(notes).map((note) => (
          <li key={note.slug}>
            <ReadingLink
              origin="directory"
              href={notePath(note.slug)}
              labelledBy={`title-${note.slug}`}
            >
              <div className={styles.heading}>
                {note.series && <span className={chapter.chapter}>{note.series}</span>}
                <h2 id={`title-${note.slug}`}>{note.title}</h2>
              </div>
              {note.slug === cometNote.slug && (
                <div className={styles.art}>
                  <CometCover />
                </div>
              )}
              {note.slug === todayNote.slug && (
                <div className={styles.art}>
                  <TodayCover />
                </div>
              )}
              {note.slug === setupNote.slug && (
                <div className={styles.art}>
                  <HomeCover />
                </div>
              )}
              {note.slug === starlabNote.slug && (
                <div className={styles.art}>
                  <Cover />
                </div>
              )}
              {note.summary && <p>{note.summary}</p>}
              <div className={styles.meta}>
                <NoteMeta note={note} />
                <span className={styles.arrow} aria-hidden="true">
                  →
                </span>
              </div>
            </ReadingLink>
          </li>
        ))}
      </ol>
    </section>
  );
}
