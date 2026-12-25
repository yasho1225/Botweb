const formOrigin = (() => { try { return new URL((process.env.NEXT_PUBLIC_FORMSPREE_URL ?? "").trim().replace(/^["']|["']$/g, "")).origin; } catch { return "https://formspree.io"; } })();

// Pages are static, so inline scripts can't carry a per-request nonce.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' ${formOrigin}`,
  `form-action 'self' ${formOrigin}`,
  "frame-src 'self'",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // The sites have separate root layouts, so no single one could hold a 404 page.
  experimental: { globalNotFound: true },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 82] },
  // Concepts that were retired in the December 2026 rebuild now lead to the current ones.
  async redirects() {
    const work = "/#work";
    return ["/form-field/:path*", "/wild-signal/:path*", "/outpace/:path*", "/examples/:path*", "/work/:slug(form-field|wild-signal|outpace|afterlight)"].map((source) => ({ source, destination: work, permanent: false }));
  },
  async headers() {
    const security = [
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    if (process.env.NODE_ENV === "production") {
      security.push({ key: "Content-Security-Policy", value: csp });
      security.push({ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" });
    }
    return [{ source: "/:path*", headers: security }];
  },
};

export default nextConfig;
