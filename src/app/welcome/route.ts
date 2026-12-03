import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isClosed } from "@config/survey";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cleanRef, REF_COOKIE } from "@/lib/referral";

export const dynamic = "force-dynamic";

/**
 * Right after sign-in: create the caller's participants row (once), then go to the survey.
 * Idempotent: a second visit hits the unique index (23505) and just continues.
 * The referral code is validated (exists, not your own) by a database trigger and never changes after.
 */
export async function GET() {
  if (!(await getUser())) redirect("/login");
  if (isClosed()) redirect("/survey");

  const store = await cookies();
  const ref = cleanRef(store.get(REF_COOKIE)?.value);

  const supabase = await createClient();
  const { error } = await supabase.from("participants").insert({ referred_by_code: ref });
  if (error && error.code !== "23505") redirect("/login?error=failed");

  store.delete(REF_COOKIE);
  redirect("/survey");
}
