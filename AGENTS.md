<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## This project

Six separate sites in one Next.js app; `README.md` maps each address to its code.
Read `DESIGN.md` before visual or copy work.

- Each site is its own root layout. Keep styles, fonts and components from leaking
  between them, and use plain `<a>` links from one site to another.
- Never invent clients, results or numbers. The four concepts and the pantry stay
  labeled as fictional.
- Credit every new image on the `/credits` page.
- Check with `npm run lint`, `npm run typecheck` and `npm run build`. For visual
  changes, look at the rendered page on desktop and phone widths, and with reduced
  motion on.
