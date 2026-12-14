import type { NextConfig } from "next";

/**
 * Content-Security-Policy, evaluated against the real application.
 *
 * Started as `Content-Security-Policy-Report-Only` (see the header list below)
 * so violations could be observed in a real browser before enforcement. The
 * only reason `script-src`/`style-src` carry `'unsafe-inline'` is that the
 * Next.js App Router emits inline bootstrap/flight scripts and inline critical
 * styles without a per-request nonce; a nonce requires middleware wiring that
 * is out of scope for this phase. No other broad directive is used: images are
 * limited to same-origin (`data:`/`blob:` for the generated SVG and canvas
 * sources), connections are same-origin, and frames/objects are fully blocked.
 * The previous `https://images.unsplash.com` image allowance was removed once
 * every placement became a first-party asset under `public/media/original/`.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
].join("; ");

/**
 * Baseline response-hardening headers applied to every route.
 *
 * HSTS is sent WITHOUT `includeSubDomains` or `preload`: the domain and its
 * subdomains have not been verified as HTTPS-only, and the brief forbids
 * enabling either until that is confirmed. Browsers ignore HSTS over plain
 * HTTP, so including it is safe during local verification.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy },
];

/**
 * Approved website media may be served from the client-owned Supabase Storage
 * bucket. Only that project's public-object path is allowed; the host is
 * resolved from the public project URL, so no third-party host is permitted and
 * an unconfigured project simply yields no remote pattern.
 */
function supabaseRemotePatterns(): NonNullable<NextConfig["images"]>["remotePatterns"] {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return [];
  try {
    const { hostname } = new URL(url);
    return [{ protocol: "https", hostname, pathname: "/storage/v1/object/public/**" }];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Suppress the framework-identifying `X-Powered-By: Next.js` response header.
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  images: {
    qualities: [75, 88, 90],
    // Serve the project's own SVG artwork through next/image. These files are
    // first-party (public/media/original/) and rendered as downloadable assets.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    // Approved website media may live in the client-owned Supabase Storage
    // bucket. Allow only that project's public-object path (resolved from the
    // public project URL at build time) — no other remote host is permitted.
    remotePatterns: supabaseRemotePatterns(),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
