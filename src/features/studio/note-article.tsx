import { todayNote } from "@/domain/starlab-today-note";
import { TodayEssay } from "./essay/today-essay";
import { setupNote } from "@/domain/starlab-setup-note";
import { SetupEssay } from "./essay/setup-essay";
import type { Note, Profile } from "@/domain/profile-schema";
import { starlabNote } from "@/domain/starlab-note";
import { StarlabEssay } from "./essay/starlab-essay";
import { notePath } from "@/domain/site-config";
import { articleLinks } from "./studio-view-model";
import { NoteMeta } from "./note-meta";
import { ReadingLink } from "./notes";
import chapter from "./chapter.module.css";
import styles from "./notes.module.css";

export function NoteArticle({ note, profile }: { note: Note; profile: Profile }) {
  if (note.slug === todayNote.slug) return <TodayEssay note={note} />;
  if (note.slug === setupNote.slug) return <SetupEssay note={note} />;
  if (note.slug === starlabNote.slug) {
    const next = profile.notes.find(({ followUpTo }) => followUpTo === note.slug);
    return <StarlabEssay note={note} next={next} />;
  }
  const { exhibit, related } = articleLinks(profile, note);

  return (
    <article className={styles.article}>
      <div className={chapter.chapter}>
        <NoteMeta note={note} />
      </div>
      <h1 className={chapter.heading}>{note.title}</h1>
      {note.paragraphs.map((text, index) => (
        <p key={index}>{text}</p>
      ))}
      <ul className={styles.related}>
        <li>
          <ReadingLink origin={note.slug} href={exhibit ? `/#${exhibit.slug}` : "/#about"}>
            {exhibit ? `Explore ${exhibit.name}` : `About ${profile.identity.name}`}{" "}
            <span aria-hidden="true">→</span>
          </ReadingLink>
        </li>
        {related.map(({ slug, title }) => (
          <li key={slug}>
            {slug === note.followUpTo ? "Earlier note" : "Follow-up"} ·{" "}
            <ReadingLink origin={note.slug} href={notePath(slug)}>
              {title}
            </ReadingLink>
          </li>
        ))}
      </ul>
    </article>
  );
}
