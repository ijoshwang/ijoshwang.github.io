import { z } from "zod";

export const WorkImageSchema = z.string().regex(/^\/work\/[a-z0-9-]+\/[a-z0-9-]+\.(?:webp|png)$/);

export const GalleryImageSchema = z.object({
  name: z.string().min(1),
  src: WorkImageSchema,
});
