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
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 82] },
  async headers() {
    const security = [
      // SAMEORIGIN, not DENY: case studies embed the showcase sites live.
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    if (process.env.NODE_ENV === "production") {
      security.push({ key: "Content-Security-Policy", value: csp });
      security.push({ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" });
    }
    const pictures = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }];
    return [
      { source: "/:path*", headers: security },
      { source: "/:folder(afterlight|botweb|form-field|outpace|wild-signal|work)/:file(.*\\.webp)", headers: pictures },
    ];
  },
};

export default nextConfig;
