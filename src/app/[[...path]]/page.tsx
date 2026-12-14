import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROFILE } from "@/domain/profile-data";
import { notePath } from "@/domain/site-config";
import { NoteArticle } from "@/features/studio/note-article";
import { OverviewView } from "@/features/studio/overview-view";

type PageProps = { params: Promise<{ path?: string[] }> };

// Static export requires at least one path. Home is always present, even
// before the first article, without reserving a placeholder under /notes/.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ path: [] }, ...PROFILE.notes.map(({ slug }) => ({ path: ["notes", slug] }))];
}

function articleAt({ path }: { path?: string[] }) {
  if (!path?.length) return null;
  if (path.length !== 2 || path[0] !== "notes") notFound();
  return PROFILE.notes.find(({ slug }) => slug === path[1]) ?? notFound();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const note = articleAt(await params);
  if (!note) return {};
  const url = notePath(note.slug);
  const description = note.paragraphs[0];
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
  const note = articleAt(await params);
  return note ? <NoteArticle note={note} profile={PROFILE} /> : <OverviewView profile={PROFILE} />;
}
