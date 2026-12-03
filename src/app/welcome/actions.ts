"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isClosed } from "@config/survey";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cleanRef, REF_COOKIE } from "@/lib/referral";

export type AttestState = { error: string | null };

/**
 * Creating the participants row IS the class attestation. The referral code is
 * validated (exists, not your own) by a database trigger and can never change after.
 */
export async function attest(_prev: AttestState, form: FormData): Promise<AttestState> {
  if (!(await getUser())) redirect("/login");
  if (form.get("frosh") !== "on") return { error: "Check the box to continue." };
  if (isClosed()) return { error: "The survey is closed." };

  const store = await cookies();
  const ref = cleanRef(store.get(REF_COOKIE)?.value);

  const supabase = await createClient();
  const { error } = await supabase.from("participants").insert({ referred_by_code: ref });
  // 23505 = already attested (double tap / second tab). Anything else is a real failure.
  if (error && error.code !== "23505") return { error: "Couldn't continue. Try again." };

  store.delete(REF_COOKIE);
  redirect("/survey");
}
