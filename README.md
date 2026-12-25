# BotWeb website

Student-run initiative: websites for nonprofits and school clubs.

The site holds six websites in one Next.js app: BotWeb itself and five concept projects, each with its own look, fonts and code.

| Address | What it is | Code |
| --- | --- | --- |
| `/` | BotWeb | `app/(botweb)`, `components/botweb`, project list in `lib/projects.ts` |
| `/pocketful` | A nonprofit seed library | `app/(pocketful)`, `components/pocketful` |
| `/morrow-fen` | A glass maker | `app/(morrow-fen)`, `components/morrow-fen` |
| `/ditto-ditto` | A poster studio | `app/(ditto)`, `components/ditto` |
| `/long-cold` | An ice core archive, with real data | `app/(long-cold)`, `components/long-cold` |
| `/afterlight` | A night museum, kept from the previous site | `app/(afterlight)`, `components/afterlight` |

Every site is a separate [root layout](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups), so styles never leak between them. Links from one site to another are plain `<a>` tags on purpose. Any address that doesn’t exist gets `app/global-not-found.tsx`. See [DESIGN.md](DESIGN.md) for the design direction.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Before you push, run `npm run lint`, `npx tsc --noEmit` and `npm run build`.

## Environment

Copy `.env.example` to `.env.local` and set **`NEXT_PUBLIC_FORMSPREE_URL`** to your [Formspree](https://formspree.io) form endpoint. The inbox that receives requests is chosen in the Formspree dashboard, not in this code. The address shown on the site is in `lib/contact.ts`.

Optionally set **`NEXT_PUBLIC_SITE_URL`** to the site's public address, including `https://`. Search engines see it in the canonical link, `robots.txt` and the sitemap. Production builds use `https://developmentbotweb.vercel.app` when it is unset, so set it only if the site moves to another domain, then redeploy.

## Images and licenses

The beans, the glass and the Afterlight rooms are original Blender renders. `public/work` holds captures of the concept sites for the home page, and `public/hill` and `public/og.jpg` captures of the home page itself: retake them if those openings change. Fonts are open source and the ice core data is cited on the `/credits` page. Add anything new there.

## Deploy

Deploy on [Vercel](https://vercel.com/new) or any Node host; add the same env vars in the dashboard.
