import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { SUPABASE_URL } from "@/lib/supabase/env";

const isDev = process.env.NODE_ENV === "development";

/**
 * Strict CSP with a per-request nonce (Next applies it to its own scripts during SSR).
 * Styles allow 'unsafe-inline' because React style attributes can't carry a nonce.
 * The only off-site connection is Supabase Auth from the browser.
 */
function contentSecurityPolicy(nonce: string) {
  const supabase = SUPABASE_URL ? new URL(SUPABASE_URL).origin : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src 'self' ${supabase}${isDev ? " ws:" : ""}`.trim(),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = contentSecurityPolicy(nonce);
  // Next reads the nonce from the request's CSP header while rendering.
  request.headers.set("x-nonce", nonce);
  request.headers.set("Content-Security-Policy", csp);

  const response = await updateSession(request);
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    // Everything except static assets, image optimization, generated icons and the referral redirect.
    "/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|opengraph-image|r/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?)$).*)",
  ],
};
