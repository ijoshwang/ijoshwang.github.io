---
status: accepted
---

# One continuous visit

## Decision

Keep the English portfolio on one statically exported page. A reader can go straight to Josh’s work and contact details. A visitor interested in StarLab can follow the full demonstration without leaving the page.

The visit opens with Josh and his current experiment. Inside and Outside are two views of the same studio. The viewpoint control sits beside Josh’s name and preserves the reader’s position. It replaces the earlier magnetic field and theme switch.

## Inside and Outside

Inside opens in a warm clay studio with rounded Fraunces lettering. From the agents’ perspective, Josh helps build their shared workspace. Outside uses a painted landscape, blue tones and Outfit. From Josh’s perspective, the same agents help him search, remember and spot ideas. The palette and display type follow the viewpoint throughout the page, including StarLab, the Work grid and project dialogs.

Visitors can use the header, window, outdoor star or small arch in either scene to change views in place. Keep the text selectable above the artwork and allow a natural scroll to StarLab. Each character opens a comparison of both portraits. The green sphere builds steps and looks for clues, the purple cube sorts files and carries notes, and the orange triangle connects the sun and the star. These roles are illustrative.

Use responsive stills independently of video. Keep the working image if the other fails. If both fail, show the introduction on its own. Omit controls that depend on a missing image.

Scrolling from either opening illustration carries the green sphere to Codex, the purple cube to Gemini and the orange triangle to Hermes. Each lands on its own workspace card before the three move into the shared diagram. They continue into My StarLab, pause beside Selected work and land on the footer divider above Back to top. The route reverses with the scroll. The day still plays independently. On phones or when three notes fill the drawer, the characters sit beside the My StarLab title.

Check the first step from the top of the page, since a direct link to StarLab skips it. On short screens the workspace cards and diagram appear in reading order, with a separate flight between them. Keep the characters in place when reduced motion is on or the pose sheets cannot load.

After two seconds without vertical scrolling, airborne characters and their trails fade out. Scrolling in either direction fades them back in at the current point on the route. Characters at rest stay visible. Resizing the window or advancing the day demo should leave a paused flight hidden.

## Navigation

Josh Wang links home. The primary links are StarLab, Work and About. Once the first Note is available, Notes appears between Work and About. GitHub stays on the right. On phones the left menu button reveals the same links in the same order. Escape closes the menu and restores focus to the button. Selecting a section moves focus to the destination.

- `#starlab` introduces the shared agent OS. Work stays accessible from the main navigation. The diagram leads into five scripted moments. The day plays in place and can be skipped by scrolling. Keep visible controls for manual reading, including reduced motion.
- `#work` presents four exhibits from newest to oldest. WebPilot, Survey Platform, Annotation Tools and Phone Launch Sites each have a shareable link. Each card describes the product and shows approximate years. The detail view credits Josh’s role. Close it with the top-right button or Escape to choose another project. The public profile also lists other projects.
- `#about` pairs a short bio with _The Joy of Building_, a one-minute film about Josh. Both viewpoints share the same inline player. Selecting Play starts the download and turns on English captions. The bio and **Get in touch** link to `#contact` stay available if the player fails.
- `#contact` offers email, address copying, LinkedIn, GitHub and a return to the top. About remains the active navigation link here.

Use real links and keep section changes in the current history entry. Opening the Notes directory or an article creates its own history entry. Preserve query parameters during scrolling, jumps and compatibility redirects. The routes `/projects/` and `/about/` go to Work and About. The older `#tools` and `#thinking` links go to Work and StarLab.

A detail view owns its fragment and one return point. Section tracking leaves it alone. Closing or going Back restores the opener and scroll position. Forward reopens the detail. A fresh exhibit link closes to its matching card.

## Content and delivery

Use the validated public profile for the human view, `?surface=agent`, `/llms.txt` and `/profile.json`. Keep narrative text selectable. A project’s story, biography and contact details must stand on their own if media fails. Keep employment history and personal records off the public site.

Only approved writing belongs in `profile.notes`. Keep drafts outside the public repository. Design principles stay in `designNotes`. Product documentation, routine release notes and support stay on the product site.

Each Note has a permanent `/notes/<slug>/` address. An optional `exhibit` slug connects the piece directly to a gallery interaction in both directions. Other pieces appear in About until the home page has a dedicated Notes section. The menu links to `/notes/` from the first publication onward so the first piece is easy to find. List the latest writing first. Add highlights at `/#notes` between Work and About after three publications. Keep the menu destination stable. Use `followUpTo` to link consecutive articles in both directions. The Notes directory also links to the beginning of the StarLab series. Its final essay leads back to the StarLab demonstration.

Home, the directory and individual Notes share a static route so the export always has a valid path, even with no writing. In that case, no Notes pages, index or menu link are generated.

This single-page design keeps the reading order and project links stable on static hosting. It avoids separate project routes and a required tour. New media follows the [media workflow](../media-workflow.md).
