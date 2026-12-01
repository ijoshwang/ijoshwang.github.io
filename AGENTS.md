# ijoshwang.github.io

Public personal portfolio and StarLab showcase deployed as a static Next.js export to GitHub Pages.

## Runtime & Verification

- Requires **Node 24+** and **pnpm 10+**.
- Run `pnpm check` before committing: runs Prettier (`format:check`), TypeScript (`typecheck`), Oxlint (`lint`), Vitest (`test`), and static export (`build` -> `out/`).

## Content Ownership & Privacy

- `src/domain/profile-data.ts` is the single typed source driving the Human exhibition UI, Agent surface, `/llms.txt`, and `/profile.json`.
- `src/domain/site-config.ts` centralizes `SITE_URL`; keep internal routes relative so moving to a custom domain or another host requires no rewrite.
- Architecture and media workflows live in `docs/adr/0001-editorial-exhibition-ia.md` and `docs/media-workflow.md` (read before adding projects or showcase visuals).
- All key text and narrative copy across interactive stages must remain selectable and copyable (`select-text`).
- Do not duplicate full employment history or private CV details on this public site. Let experienceable works carry credibility, link to LinkedIn and email for a full resume, and keep shared public project facts (such as `WebPilot` metrics) accurate.
- Public privacy boundary (enforced by Vitest): never commit phone numbers, `app.notion.com` links, local filesystem paths, or internal/retired codenames under `src/`. Recognizable public product names (such as `Grok Bot` and `Codex`) are allowed alongside plain functional language (`Home Repo`, `coding workbench`); omit internal-only labels (such as `Flash`) for outsider legibility.

## Branching & Deploy

- Develop on feature branches (`feat/*`) and merge into `main` via PR.
- `.github/workflows/deploy.yml` runs `pnpm check` on PRs and deploys `./out` to GitHub Pages on pushes to `main` (requires GitHub Pages source set to **GitHub Actions**).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
