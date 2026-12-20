import type { Note } from "@/domain/profile-schema";

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

const month = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export function NoteMeta({ note, monthOnly }: { note: Note; monthOnly?: boolean }) {
  const format = monthOnly ? month : date;
  return (
    <>
      <time dateTime={note.publishedOn}>{format.format(new Date(note.publishedOn))}</time>
      {note.readingMinutes && <span> ·&nbsp;{note.readingMinutes}&nbsp;min&nbsp;read</span>}
    </>
  );
}
