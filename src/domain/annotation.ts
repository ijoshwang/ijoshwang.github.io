import { z } from "zod";
import { GalleryImageSchema, WorkImageSchema } from "./media-schemas";

export const AnnotationPhotoIdSchema = z.enum(["coast", "hong-kong", "yellow", "parked"]);

export const AnnotationPhotoSchema = GalleryImageSchema.extend({
  id: AnnotationPhotoIdSchema,
  thumbnail: WorkImageSchema,
  source: z.url(),
  credit: z.string().min(1),
  license: z.string().min(1),
});

export type Photo = z.infer<typeof AnnotationPhotoSchema>;

function isAnnotationPhoto(entry: unknown): entry is Photo {
  return typeof entry === "object" && entry !== null && "thumbnail" in entry;
}

export function extractSamplePhotos(gallery: readonly unknown[] | undefined): Photo[] {
  return gallery?.filter(isAnnotationPhoto) ?? [];
}

export function hasValidAnnotationMedia(
  media: { gallery?: readonly unknown[] } | undefined,
): boolean {
  return (
    new Set(extractSamplePhotos(media?.gallery).map(({ id }) => id)).size === 4 &&
    media?.gallery?.length === 4
  );
}

export const annotationLead =
  "Teams used these tools to annotate images, 3D point clouds and audio.";

export const annotationExercise =
  "This exercise uses sample photos. Arrow-key placement, replay and adjustable rings are new.";

// Local WebP copies, scaled to 1600 pixels wide. The original files are on Wikimedia Commons.
export const annotationPhotos = [
  {
    id: "coast",
    src: "/work/ai-annotation/coast.webp",
    thumbnail: "/work/ai-annotation/coast-small.webp",
    name: "Blue sports car",
    credit: "Kace Rodriguez",
    license: "CC0",
    source: "https://commons.wikimedia.org/wiki/File:San_Mateo_Porsche_(Unsplash).jpg",
  },
  {
    id: "hong-kong",
    src: "/work/ai-annotation/hong-kong.webp",
    thumbnail: "/work/ai-annotation/hong-kong-small.webp",
    name: "Hong Kong taxi",
    credit: "Redd Angelo",
    license: "CC0",
    source: "https://commons.wikimedia.org/wiki/File:Red_taxi_hong_kong_street_(Unsplash).jpg",
  },
  {
    id: "yellow",
    src: "/work/ai-annotation/yellow.webp",
    thumbnail: "/work/ai-annotation/yellow-small.webp",
    name: "Yellow hatchback",
    credit: "Michail Sapiton",
    license: "CC0",
    source: "https://commons.wikimedia.org/wiki/File:Parked_yellow_car_(Unsplash).jpg",
  },
  {
    id: "parked",
    src: "/work/ai-annotation/parked.webp",
    thumbnail: "/work/ai-annotation/parked-small.webp",
    name: "White SUV",
    credit: "Public Domain Images",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Parked_cars_on_street.jpg",
  },
] as const;
