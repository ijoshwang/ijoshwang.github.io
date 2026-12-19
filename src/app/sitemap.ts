import type { MetadataRoute } from "next";
import { PROFILE } from "@/domain/profile-data";
import { notePath, NOTES_PATH, SITE_URL } from "@/domain/site-config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(PROFILE.updatedAt);

  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...(PROFILE.notes.length ? [{ url: `${SITE_URL}${NOTES_PATH}`, lastModified }] : []),
    ...PROFILE.notes.map(({ slug, publishedOn }) => ({
      url: `${SITE_URL}${notePath(slug)}`,
      lastModified: new Date(publishedOn),
    })),
  ];
}
