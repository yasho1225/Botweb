# BotWeb website

Student-run initiative: websites for nonprofits and school clubs.

The site holds six websites in one Next.js app: BotWeb itself, four concept projects and one small example nonprofit, each with its own look, fonts and code.

| Address | What it is | Code |
| --- | --- | --- |
| `/` | BotWeb | `app/(botweb)`, `components/botweb` |
| `/work/[slug]` | How each concept was designed | `app/(botweb)/work`, text in `lib/projects.ts` |
| `/afterlight` | A night museum | `app/(afterlight)`, `components/afterlight` |
| `/form-field` | An architecture studio | `app/(form-field)`, `components/form-field` |
| `/wild-signal` | A wildlife group | `app/(wild-signal)`, `components/wild-signal` |
| `/outpace` | A running brand | `app/(outpace)`, `components/outpace` |
| `/examples/elm-street-pantry` | A made-up food pantry, in English and Spanish. Kept out of search engines | `app/(pantry)`, `components/pantry` |

Every site is a separate [root layout](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups), so styles never leak between them. Links from one site to another are plain `<a>` tags on purpose. See [DESIGN.md](DESIGN.md) for the design direction.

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

Afterlight images are original 3D renders. Wild Signal photographs are CC0 from iNaturalist. The photographs in the home page opening and Outpace are from Unsplash, under the Unsplash License. Form / Field and Elm Street Pantry use no photographs: their openings are our own Blender renders, lit live in WebGL, and `lamp.webp` and `ring.webp` are stills of that. Every source is listed on the `/credits` page. Add new ones there.

## Deploy

Deploy on [Vercel](https://vercel.com/new) or any Node host; add the same env vars in the dashboard.
