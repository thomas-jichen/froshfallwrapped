import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { copy } from "@config/survey";
import { getUser } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/supabase/env";
import { GoogleSignIn } from "./GoogleSignIn";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (await getUser()) redirect("/welcome");
  const { error } = await searchParams;
  const message =
    error === "not-stanford" ? copy.login.notStanford : error === "failed" ? copy.login.failed : null;
  return <GoogleSignIn copy={copy.login} initialError={message} configured={supabaseConfigured} />;
}
