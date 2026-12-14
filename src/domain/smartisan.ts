import { z } from "zod";
import { GalleryImageSchema } from "./media-schemas";

export const LaunchCaptureSchema = GalleryImageSchema.extend({
  title: z.string().min(1),
  note: z.string().min(1),
});

export type LaunchPage = z.infer<typeof LaunchCaptureSchema>;

export const PianoCreditSchema = z.object({
  credit: z.string().min(1),
  name: z.string().min(1),
  source: z.url(),
  license: z.string().min(1),
  licenseUrl: z.url(),
  modifications: z.string().min(1),
});

export type PianoCredit = z.infer<typeof PianoCreditSchema>;

function isLaunchPage(entry: unknown): entry is LaunchPage {
  return typeof entry === "object" && entry !== null && "note" in entry;
}

export function extractLaunchPages(gallery: readonly unknown[] | undefined): LaunchPage[] {
  return gallery?.filter(isLaunchPage) ?? [];
}

export function hasValidLaunchMedia(
  media: { piano?: unknown; gallery?: readonly unknown[] } | undefined,
): boolean {
  return Boolean(
    media?.piano && extractLaunchPages(media.gallery).length === 3 && media.gallery?.length === 3,
  );
}

export const launchCaptures = [
  {
    src: "/work/phone-launch/t2-live.webp",
    name: "T2",
    title: "Smartisan T2",
    note: "A narrow silhouette leaves the fine details for the magnifier.",
  },
  {
    src: "/work/phone-launch/m1-live.webp",
    name: "M1 / M1L",
    title: "Smartisan M1 / M1L",
    note: "The opening shows the phone. The last Design panel lets you open the box.",
  },
  {
    src: "/work/phone-launch/jianguopro-live.webp",
    name: "Jianguo Pro",
    title: "Jianguo Pro",
    note: "The background matches the phone’s finish, front and back.",
  },
] as const;

// The additional launch views share the Jianguo project's role, dates and link.
export const launchNotes = {
  box: "You could follow the arrows or lift any flap on the M1 box. When you went back to the arrows, the box remembered what you’d opened.",
  lens: "The T2 magnifier followed the pointer a little at a time. You could inspect the tiny holes along the edge without losing sight of the whole phone.",
  captures:
    "Three desktop captures show how later launches opened. The T2 showed just a sliver of the phone, M1 opened straight to the hardware, and Jianguo Pro matched the backdrop to its finish.",
  capturesSource:
    "These images come from Smartisan’s public desktop pages. The controls here are new.",
  source:
    "The M1 and T2 recordings come from the original desktop pages. The mobile pages showed stills. The controls here are new.",
};
