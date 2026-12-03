import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

import { isStanfordEmail } from "@/lib/email";

export { isStanfordEmail };

export type SessionUser = {
  id: string;
  email: string;
};

/**
 * Verifies the JWT (getClaims checks the signature) and applies the same rules as the
 * database's private.session_ok(): Stanford email, not anonymous, no password sign-in.
 * Every page, action and route calls this itself; the proxy is not a gate.
 */
export async function getUser(): Promise<SessionUser | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;

  const email = String(claims.email ?? "").toLowerCase();
  const amr = Array.isArray(claims.amr) ? (claims.amr as { method?: string }[]) : [];
  if (claims.role !== "authenticated") return null;
  if (claims.is_anonymous) return null;
  if (!isStanfordEmail(email)) return null;
  if (amr.some((m) => m?.method === "password")) return null;

  return { id: claims.sub, email };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export function isAdminEmail(email: string) {
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}
