import type { Note, Profile } from "@/domain/profile-schema";
import { notePath } from "@/domain/site-config";
import { ReadingLink } from "./notes";
import chapter from "./chapter.module.css";
import styles from "./notes.module.css";

export function NoteArticle({ note, profile }: { note: Note; profile: Profile }) {
  const exhibit = profile.projects.find(({ slug }) => slug === note.exhibit);
  const related = profile.notes.filter(
    ({ slug, followUpTo }) => slug === note.followUpTo || followUpTo === note.slug,
  );

  return (
    <article className={styles.article}>
      <time className={chapter.chapter} dateTime={note.publishedOn}>
        {note.publishedOn}
      </time>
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
