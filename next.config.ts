import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/** Static security headers. The CSP is per-request (it carries a nonce) and is set in src/proxy.ts. */
const securityHeaders = [
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The card PNG reads Figtree WOFF files at runtime; make sure they ship with those functions.
  outputFileTracingIncludes: {
    "/api/card": ["./src/fonts/*.woff"],
    "/dev/card-image": ["./src/fonts/*.woff"],
  },
  experimental: {
    // Answers are a few KB; anything bigger is not ours.
    serverActions: { bodySizeLimit: "64kb" },
  },
  // One canonical host: Google sign-in only allows https://froshfallwrapped.com/auth/callback.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.froshfallwrapped.com" }],
        destination: "https://froshfallwrapped.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
