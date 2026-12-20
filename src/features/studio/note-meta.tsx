import type { Note } from "@/domain/profile-schema";

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export function NoteMeta({ note }: { note: Note }) {
  return (
    <>
      <time dateTime={note.publishedOn}>{date.format(new Date(note.publishedOn))}</time>
      {note.readingMinutes && <span> ·&nbsp;{note.readingMinutes}&nbsp;min&nbsp;read</span>}
    </>
  );
}
