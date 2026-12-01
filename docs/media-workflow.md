# Showcase Media Workflow (Aesthetic & Zero-Privacy)

A repeatable, low-friction workflow for adding visual proof or interactive previews whenever a new or historical project is brought onto `ijoshwang.github.io`.

## Pick the Lightest Tier That Proves the Work

Every project exhibit renders inside the shared `ShowcaseFrame` gallery wrapper (`src/features/studio/showcase-frame.tsx`), which supplies consistent framing, subtle elevation, border radius, and light/dark backdrop harmony automatically. You never need manual Photoshop mockups.

### Tier 1: Clean-Desk 10-Second Capture (Screenshots & Silent Loops)

Best for native apps (`Snap`, `COMET`) and shipped web products (`WebPilot`).

1. **Zero-privacy stage setup (no fake business scenarios needed):**
   - Switch to a plain solid or calm system wallpaper and hide desktop icons/notifications (Do Not Disturb on).
   - For browser/reading utilities (`COMET`, `WebPilot`), open a public English essay or documentation page (for example, a public blog post or open-source README) with no logged-in private tabs visible.
   - For `Snap`, capture and annotate that same public page or a clean code sample.
2. **Capture rules:**
   - **Static screenshot:** 2x Retina PNG/WebP at a clean `16:10` or `16:9` window proportion (`<= 2400px` wide).
   - **Short motion clip:** 6 to 10 seconds, silent, looping MP4 (H.264, `<= 3 MB`) or WebM showing one unmistakable interaction from start to finish.
   - For live web apps, prefer deterministic Playwright captures at fixed `1440x900` (`deviceScaleFactor: 2`) so retakes stay pixel-consistent.
3. **Drop into the repo:**
   - Save assets under `public/work/<slug>/` (for example `public/work/webpilot/cover.webp` or `public/work/snap/demo.mp4`).
   - Reference the relative asset path in `src/domain/profile-data.ts` under the project's `media` field; `ShowcaseFrame` handles presentation automatically.

### Tier 2: Honest Architectural Placeholder Plate (Before Real Captures)

Never fabricate fake UI screenshots that could mislead visitors about what a product actually looks like. While real captures or clips are still in progress, render `kind: "placeholder"` inside `ShowcaseFrame` (`src/features/studio/work-placeholder.tsx`):

1. Displays subtle architectural registration marks, a minimal abstract geometric motif, and an honest status note (for example, `Visual showcase coming soon`).
2. Derives all strokes and typography strictly from CSS theme tokens in `src/app/globals.css` so light and dark themes stay harmonious automatically.
3. Replaces cleanly with `kind: "image"` or `kind: "video"` the moment real assets land under `public/work/<slug>/`.

### Tier 3: Playable Interactive Walkthrough (Flagship Only)

Best for flagship systems whose core value is how pieces connect (for example, the `StarLab` signal-architecture walkthrough).

1. Limit to 2 to 4 real, sanitized scenarios selectable in a single click (zero steep learning curve).
2. Keep every headline, summary, and caption selectable (`select-text`) for copy-paste and inspection.

## Pre-Commit Privacy & Quality Checklist

Before committing any new visual asset or diorama:

- [ ] No real email addresses (other than public `ijoshwang@gmail.com`), phone numbers, API keys, bank/account numbers, or private Notion/local filesystem paths appear in any frame or SVG text.
- [ ] No private bookmarks bar, Slack/mail badges, or macOS menu-bar personal identifiers appear in screenshots or clips.
- [ ] Asset file sizes stay lean for static GitHub Pages delivery (images `<= 400 KB` WebP/PNG, loops `<= 3 MB` MP4).
- [ ] `pnpm check` passes cleanly (including privacy boundary tests in `src/domain/__tests__/profile-protocol.test.ts`).
