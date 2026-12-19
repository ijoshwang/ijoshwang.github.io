import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROFILE } from "@/domain/profile-data";
import { notePath, NOTES_PATH } from "@/domain/site-config";
import { NoteArticle } from "@/features/studio/note-article";
import { NotesDirectory } from "@/features/studio/notes-directory";
import { OverviewView } from "@/features/studio/overview-view";

type PageProps = { params: Promise<{ path?: string[] }> };

// Keep the export valid before the first publication without an empty directory.
export const dynamicParams = false;
export function generateStaticParams() {
  return [
    { path: [] },
    ...(PROFILE.notes.length ? [{ path: ["notes"] }] : []),
    ...PROFILE.notes.map(({ slug }) => ({ path: ["notes", slug] })),
  ];
}

function pageAt({ path }: { path?: string[] }) {
  if (!path?.length) return "home";
  if (path[0] !== "notes" || !PROFILE.notes.length) notFound();
  if (path.length === 1) return "directory";
  if (path.length !== 2) notFound();
  return PROFILE.notes.find(({ slug }) => slug === path[1]) ?? notFound();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const note = pageAt(await params);
  if (note === "home") return {};
  if (note === "directory") {
    const title = "Notes";
    const description = `Writing by ${PROFILE.identity.name}.`;
    return {
      title,
      description,
      alternates: { canonical: NOTES_PATH },
      openGraph: {
        type: "website",
        title,
        description,
        url: NOTES_PATH,
        siteName: PROFILE.identity.name,
      },
    };
  }
  const url = notePath(note.slug);
  const description = note.summary ?? note.paragraphs[0];
  return {
    title: note.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: note.title,
      description,
      url,
      siteName: PROFILE.identity.name,
      publishedTime: note.publishedOn,
    },
  };
}

export default async function Page({ params }: PageProps) {
  const note = pageAt(await params);
  if (note === "home") return <OverviewView profile={PROFILE} />;
  if (note === "directory") return <NotesDirectory notes={PROFILE.notes} />;
  return <NoteArticle note={note} profile={PROFILE} />;
}
