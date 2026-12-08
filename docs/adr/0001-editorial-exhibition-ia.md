---
status: accepted
---

# Single-Page Editorial Exhibition Information Architecture

`ijoshwang.github.io` is structured as an English-only, single-page linear exhibition for an AI builder rather than a resume-style bio or multi-tab portfolio. Visitors read top-to-bottom through a tactile aesthetic opening screen, a promoted `#starlab` Operating Foundation section (with `StarLab` added as a 4th primary nav item alongside `Work`, `Thinking`, and `Contact` while preserving the single-page IA with no standalone `/starlab` route), selected works built on top of StarLab (`WebPilot` -> `COMET` & `Snap`), brief non-boastful design notes, and a quiet contact footer that houses the `/llms.txt` and `/profile.json` agent surface. Section scrolling syncs `#hash` anchors via `history.replaceState` without mutating browser Back/Forward history, while each work item retains a stable `slug` and layered visual/playground frame so future projects can grow into standalone `/work/[slug]/` pages without restructuring the site.

## Considered Options

- **Multi-page split (`Overview`, `/projects/`, `/about/`) with resume-style career prose:** Rejected because it fragments the reading flow across tabs, puts an uncontextualized complex widget immediately below the hero, and reads like a resume rather than letting real experienceable work prove capability.
- **Dedicated `/starlab` or `/work/[slug]/` detail pages and full path-synced scroll routing on day one:** Rejected as premature for the current exhibition scope and brittle under static GitHub Pages export (duplicating canonical HTML routes and creating navigation collisions); promoting `#starlab` as a top-level single-page section preserves linear storytelling and hash-synced navigation.
- **Listing `ijoshwang.github.io` inside the projects showcase and keeping `Human / Agent` plus `Cmd+K` in the top header:** Rejected because self-referential cards dilute flagship work and top-bar utility chrome competes with first-screen reading focus.

## Prototype Verdict

Three radically different interactive Hero prototypes were explored and preserved intact on branch `prototype/hero-directions` (`caef2e7`) for future reference:

- **Variant A (`Magnetic Light Field`):** Adopted for the opening Hero (clean tactile canvas paired with bold display copy, upgraded so all headline and body copy remains fully selectable and copyable).
- **Variant C (`Living Signal Toy`):** Signal-pulse traces and central morphing geometric core adapted into the `StarLab` real-architecture walkthrough.
- **Variant B (`Perspective Switch`):** Archived on `prototype/hero-directions` as future design reference.

## Consequences

- Career depth grows by bringing real, experienceable past and current projects onto the site over time rather than expanding credential text; `/projects/` and `/about/` remain lightweight compatibility redirects into homepage anchors, and `#starlab` stays anchored inside the single-page flow with no separate `/starlab` route.
- All key text and narrative copy across interactive stages must remain selectable and copyable (`select-text`), never trapped under `select-none` or `pointer-events-none`.
- Works use a layered gallery presentation frame (`docs/media-workflow.md`) rendering honest architectural coming-soon plates until real captures/clips land, preceded by the promoted `#starlab` Operating Foundation interactive stage: a `Before` vertical-silo overloaded-brain contrast with a scroll-driven brain externalization conduit -> External Active Agents above the OS boundary (`Orchestrator`: `ChatGPT dot`, `Grok Bot`; `Specialist Agents`: `Codex`, `Antigravity`, `Claude Code`) plugging into the machined `StarLab OS` chassis (`1. Shared OS Core`: `Memory`, `Skills`, `Guardrails` <-> interlocking-gear clockwise bridge <-> `2. Evolution Loop`: `OS Schedules & Distill` -> `Verification & Evals` -> `Human Sign-Off`) -> four live diagram-driven scenarios (`Swap Agents`, `Daily Ops`, `Proactive Shopping`, `Self-Evolution Loop`).
- Public copy uses recognizable third-party product names (such as `ChatGPT dot`, `Grok Bot`, `Codex`, `Antigravity`, and `Claude Code`) alongside plain functional terms (such as `Shared OS Core`, `Orchestrator`, or `Specialist Agents`), strictly excluding private paths, Notion links, HKT cron schedules, merchant specifics, and personal data.
