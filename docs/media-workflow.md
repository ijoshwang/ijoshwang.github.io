# Showcase media workflow

## Choose the lightest useful evidence

Use a real capture for a shipped interface. When a design decision is easier to understand by trying it, provide a small, clearly labelled recreation with sample content. Distinguish the original work, the team’s results and any additions made for the gallery.

1. Prepare a clean desktop with notifications off, private tabs closed and no identifying menu bars or bookmarks. Use public or illustrative inputs.
2. Prefer a still image in WebP or PNG. Capture the full relevant interface at a readable size and keep each image at or below 400 KB. A brief interaction may use a silent MP4 or WebM up to 3 MB. Check every frame.
3. Place project media under `public/work/<slug>/` and add the relevant paths, roles, links and descriptions to the public profile. Keep a shared frame for switching projects and closing. Load heavy media on demand.
4. Check keyboard and touch input, reduced motion, image and video failures and readable selectable copy. Keep the written explanation available even when a preview fails. Remove unusable controls.
5. Record sources, licenses, credits and modifications for third-party material. Check filenames, metadata, text and images for private paths, links, secrets, phone numbers and contact information beyond the public address.
6. Run `pnpm check` and verify the exported site on desktop and phone layouts.

## Check the exported visit

Run `pnpm test:browser` after `pnpm check`. The browser checks use installed Chrome and a temporary Python 3 server for `out/`. To use an existing local static server, set `BASE_URL` to its origin. For a Playwright-managed Chromium installation, set `PLAYWRIGHT_CHANNEL=chromium`.

The checks include touch emulation, reduced motion, double text size, delayed and blocked artwork, and the two public profile formats. They run separately from the Pages build. The Notes tests build separate copies under Playwright’s output directory with one, two and three sample articles. The browser loads those copies only during the corresponding tests. The public export stays unchanged.

## Shared artwork

The scene and About share the studio artwork at `public/scene/inside.webp`. About reserves a responsive 16∶9 figure with a placeholder caption. Keep the figure static and the bio and contact path independent of any future film.

Keep the silent scene clips in `public/scene/`. The Inside and Outside loops share the dimensions of their stills. Prepare one crossing on hover, focus or activation. Each direction uses a three-second, 60 fps clip with 180 frames. The desktop frame is 1860 × 900. The phone frame is encoded at 1008 × 1152 from a 1260 × 1440 canvas. Keep the crop and endpoint positions in `scene-crossing.ts` aligned with the stills when replacing these clips.

DM Sans, Fraunces and Outfit are local variable fonts bundled with the site. Their SIL Open Font License notices ship in `public/fonts/`. Preserve the corresponding notices whenever changing font assets.
