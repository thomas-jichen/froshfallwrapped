import type { Metadata } from "next";
import { copy } from "@config/survey";
import { FinishSignIn } from "./FinishSignIn";

export const metadata: Metadata = { title: "Signing in", robots: { index: false }, referrer: "no-referrer" };

/**
 * Google → Supabase → here with ?code= (PKCE). The browser client trades the code for a
 * session on load, from the student's own IP. Errors (e.g. the hook rejecting a
 * non-Stanford account) arrive as ?error=…&error_description=….
 */
export default async function CallbackPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const description = typeof sp.error_description === "string" ? sp.error_description : "";
  const error = sp.error ? (/stanford/i.test(description) ? "not-stanford" : "failed") : null;
  return <FinishSignIn error={error} label={copy.login.finishing} />;
}
