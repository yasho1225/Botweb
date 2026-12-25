# BotWeb website

Student-run initiative: websites for nonprofits and school clubs.

The site holds six websites in one Next.js app: BotWeb itself and five example sites for made-up groups, each with its own look, fonts and code.

| Address | What it is | Code |
| --- | --- | --- |
| `/` | BotWeb. The sections are in order in `app/(botweb)/page.tsx` | `app/(botweb)`, `components/home`, the night scene in `components/worlds` |
| `/work/[slug]` | How each example was designed | `app/(botweb)/work`, text in `lib/projects.ts`, the thing to try in `components/home/moment.tsx` |
| `/afterlight` | A night museum | `app/(afterlight)`, `components/afterlight` |
| `/form-field` | An architecture studio | `app/(form-field)`, `components/form-field` |
| `/wild-signal` | A wildlife group | `app/(wild-signal)`, `components/wild-signal` |
| `/outpace` | A running brand | `app/(outpace)`, `components/outpace` |
| `/examples/elm-street-pantry` | A made-up food pantry, in English and Spanish. Kept out of search engines | `app/(pantry)`, `components/pantry` |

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

The town at night and the groups on the home page are photographs from Unsplash. The pictures of the example sites in `public/sites` are screenshots: take new ones when an example changes. Afterlight and Form / Field images are original 3D renders. Elm Street Pantry is drawn live in WebGL, and `grain.webp` is a still of that. The photographs in Outpace are from Unsplash, under the Unsplash License. Wild Signal photographs are CC0 from iNaturalist. Every source is listed on the `/credits` page. Add new ones there.

## Deploy

Deploy on [Vercel](https://vercel.com/new) or any Node host; add the same env vars in the dashboard.
