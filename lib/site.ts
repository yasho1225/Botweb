const PRODUCTION_URL = "https://developmentbotweb.vercel.app";
const DEVELOPMENT_URL = "http://localhost:3000";

const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const fallbackUrl =
  process.env.NODE_ENV === "production" ? PRODUCTION_URL : DEVELOPMENT_URL;

/** Public origin used in canonical links, robots.txt and the sitemap. No trailing slash. */
export const siteUrl = (configuredUrl || fallbackUrl).replace(/\/+$/, "");
