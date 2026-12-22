# BotWeb — website

Student-run initiative: free websites and AI chatbots for nonprofits and school clubs.

Built with [Next.js](https://nextjs.org).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment

Copy `.env.example` to `.env.local` and set **`NEXT_PUBLIC_FORMSPREE_URL`** to your [Formspree](https://formspree.io) form endpoint. Add all team emails in the Formspree dashboard (no custom domain required).

Optionally set **`NEXT_PUBLIC_SITE_URL`** to the site's public address, including `https://`. Search engines see it in the canonical link, `robots.txt` and the sitemap. Production builds use `https://developmentbotweb.vercel.app` when it is unset, so set it only if the site moves to another domain, then redeploy.

## Deploy

Deploy on [Vercel](https://vercel.com/new) or any Node host; add the same env vars in the dashboard.
