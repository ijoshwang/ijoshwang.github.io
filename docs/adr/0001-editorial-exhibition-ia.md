---
status: accepted
---

# Single-Page Editorial Exhibition Information Architecture

`ijoshwang.github.io` is structured as an English-only, single-page linear exhibition for an AI builder rather than a resume-style bio or multi-tab portfolio. Visitors read top-to-bottom through a playful aesthetic opening screen, prioritized core works and their evolution (`StarLab` -> `WebPilot` -> `COMET` & `Snap`), brief non-boastful design notes, and a quiet contact footer that houses the `/llms.txt` and `/profile.json` agent surface. Section scrolling syncs `#hash` anchors via `history.replaceState` without mutating browser Back/Forward history, while each work item retains a stable `slug` and layered visual/playground frame so future projects can grow into standalone `/work/[slug]/` pages without restructuring the site.

## Considered Options

- **Multi-page split (`Overview`, `/projects/`, `/about/`) with resume-style career prose:** Rejected because it fragments the reading flow across tabs, puts an uncontextualized complex widget immediately below the hero, and reads like a resume rather than letting real experienceable work prove capability.
- **Dedicated `/work/[slug]/` detail pages and full path-synced scroll routing on day one:** Rejected as premature for four initial works and brittle under static GitHub Pages export (duplicating canonical HTML routes and creating navigation collisions).
- **Listing `ijoshwang.github.io` inside the projects showcase and keeping `Human / Agent` plus `Cmd+K` in the top header:** Rejected because self-referential cards dilute flagship work and top-bar utility chrome competes with first-screen reading focus.

## Consequences

- Career depth grows by bringing real, experienceable past and current projects onto the site over time rather than expanding credential text; `/projects/` and `/about/` remain lightweight compatibility redirects into homepage anchors.
- Works use a layered presentation frame supporting framed screenshots/short video clips by default and optional embedded interactive playgrounds (such as the `StarLab` real-architecture walkthrough covering `Grokbot` <-> `Codex` handoff, shopping workflow approval, and scoped expense tracking).
- Public copy uses recognizable third-party product names (such as `Grokbot` and `Codex`) alongside plain functional terms (such as `Home Repo` or `coding workbench`), avoiding obscure internal labels and strictly excluding private paths or personal data.
