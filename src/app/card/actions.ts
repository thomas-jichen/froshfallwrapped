"use server";

import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/** +1 share for the caller (bounded in the database). Feeds "shares per completer"; never shown publicly. */
export async function recordShare(): Promise<void> {
  if (!(await getUser())) return;
  const supabase = await createClient();
  await supabase.rpc("record_share");
}
