# Showcase media workflow

## Choose the lightest useful evidence

Use a real capture for a shipped interface. When a design decision is easier to understand by trying it, provide a small, clearly labelled recreation with sample content. Distinguish the original work, the team’s results and any additions made for the gallery.

1. Prepare a clean desktop with notifications off, private tabs closed and no identifying menu bars or bookmarks. Use public or illustrative inputs.
2. Prefer a still image in WebP or PNG. Capture the full relevant interface at a readable size and keep each image at or below 400 KB. A brief interaction may use a silent MP4 or WebM up to 3 MB. Check every frame.
3. Place project media under `public/work/<slug>/` and add the relevant paths, roles, links and descriptions to the public profile. Keep a shared frame for presenting and closing projects. Load heavy media on demand.
4. Check keyboard and touch input, reduced motion, image and video failures and readable selectable copy. Keep the written explanation available even when a preview fails. Remove unusable controls.
5. Record sources, licenses, credits and modifications for third-party material. Check filenames, metadata, text and images for private paths, links, secrets, phone numbers and contact information beyond the public address.
6. Run `pnpm check` and verify the exported site on desktop and phone layouts.

## Check the exported visit

Run `pnpm test:browser` after `pnpm check`. The browser checks use installed Chrome and a temporary `sirv` server for `out/`. To use another static server, set `BASE_URL` to its origin. Check that it honors HTTP byte ranges so viewers can seek in the film. For a Playwright-managed Chromium installation, set `PLAYWRIGHT_CHANNEL=chromium`.

The checks include touch emulation, reduced motion, double text size, delayed and blocked artwork, and the two public profile formats. They run separately from the Pages build. The Notes tests open the first illustrated article from the home page and check its reading order, animation and return link. They also build isolated copies with zero, two and three sample notes. The browser loads those copies only during the corresponding tests. The public export stays unchanged.

## Illustrated Notes

Run `LOCAL_PREVIEW=1 pnpm check` for a local review without analytics or indexing. Serve only `out/` on the trusted network. Start on the home page, open Notes and choose the first article. Check the menu on phones, the five decision diagrams in both scroll directions, replay, reduced motion, the two-line ending and browser Back. The home highlights appear with the third article.

The cover uses a WebP version of the clay portrait. The static trees and their scroll transitions share a single set of drawing coordinates. [Timeline credits](../public/notes/starlab/logos/credits.json) list the product marks and their source. The [MIT license](../public/notes/starlab/logos/license.txt) applies to the Lobe Icons collection. For ChatGPT dots, the timeline pairs the same ChatGPT mark with an original three-dot badge.

_What StarLab Looks Like Today_ uses two product marks to identify the tools discussed. [Google Drive](../public/notes/starlab/logos/drive.svg) comes from Google’s Drive desktop app. [Notion](../public/notes/starlab/logos/notion.svg) comes from the [Notion website](https://www.notion.com/) header. Both retain their original artwork and are sized with CSS. Google and Notion retain their respective rights. No separate redistribution license is included for either mark. The Lobe Icons license covers the Codex and Antigravity icons reused from the timeline.

## About film

_The Joy of Building_ uses its own lazy 16∶9 player in both viewpoints. The V2.1 web edition runs for 60 seconds at 1920 × 1080 and 24 fps. Its 24.21 MB H.264 MP4 includes stereo AAC audio. The size and sound allowances apply only to this film. Keep the poster and Play button available without requesting the MP4. Leave the review timestamp out of the embed URL.

Replace all seven files in `public/film/` together. Keep `index.html`, `film.js`, `film.css`, `captions.css`, `poster.webp`, `film.en.vtt` and `film.mp4` side by side with relative links. Use the clean web video with switchable captions. Keep production files and other editions out of the export. Prettier skips the bundle to preserve its formatting. Oxlint checks the script.

When replacing the bundle, carry forward four local changes unless the incoming player already handles them. Hide full screen when the browser disables or rejects it and keep playback inline. If the video fails, remove playback controls and shortcuts, keep the recovery links usable and retain Exit while in full screen. Post a same-origin `{ type: "film-playback", playing }` message when embedded so the seasonal corner stays hidden while the film plays. In `film.css`, hide `.by` when embedded (`body.embed .by`) because the About heading already displays Josh Wang. Run the film browser tests after each replacement.

The film uses illustrative product screens, a synthesized score and Kokoro US English narration. The white SUV in the annotation example comes from [Public Domain Images, _Parked cars on street_](https://commons.wikimedia.org/wiki/File:Parked_cars_on_street.jpg) (public domain).

Before publishing an edition, review every frame, narration, captions and metadata for accuracy and privacy. Verify rights and credits for artwork, voices and sound. Check both `/#about` and `/film/index.html` in the export.

- Watch with sound off. All 30 English cues should stay in sync. The padded text sits 3% above the bottom of the visible picture, including in full screen.
- Confirm the MP4 loads only on Play. Test seeking, replay, mute, caption controls and keyboard focus. Block the poster, player, captions and video separately. Check that the bio, Notes and contact still work.
- Verify playback, rotation, full screen where available and contact recovery in Safari and on physical iPhone and Android devices. Record device results separately from emulation. Get Josh’s approval before release.

## Studio artwork and fonts

Keep the silent scene clips in `public/scene/`. The Inside and Outside loops share the dimensions of their stills. Prepare one crossing on hover, focus or activation. Each direction uses a three-second, 60 fps clip with 180 frames. The desktop frame is 1860 × 900. The phone frame is encoded at 1008 × 1152 from a 1260 × 1440 canvas. Keep the crop and endpoint positions in `scene-crossing.ts` aligned with the stills when replacing these clips.

DM Sans, Fraunces and Outfit are local variable fonts bundled with the site. Their SIL Open Font License notices ship in `public/fonts/`. Preserve the corresponding notices whenever changing font assets.

The scroll between the studio and the three workspaces uses the matching `inside-clear.webp` or `outside-clear.webp` background with the characters removed. Keep each background aligned with the full still. The three `*-journey.webp` sheets each contain twelve 320 px square poses in four columns and three rows. In reading order the frame numbers are 000, 004, 008, 012, 016, 020, 024, 028, 037, 046, 057 and 071. The landing poses match green 020, purple 016 and orange 016 on the cards. Check the departure, both edges and the landing in both viewpoints after changing a crop or sprite.
