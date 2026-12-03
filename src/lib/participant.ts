import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Answers } from "@/lib/answers";

export type Participant = {
  pid: string;
  referral_code: string;
  match_opt_in: boolean;
  match_first_name: string | null;
};

export type ResponseRow = {
  answers: Answers;
  submitted_at: string | null;
};

/** RLS returns only the caller's own row. */
export async function getParticipant(supabase: SupabaseClient): Promise<Participant | null> {
  const { data } = await supabase
    .from("participants")
    .select("pid, referral_code, match_opt_in, match_first_name")
    .maybeSingle();
  return (data as Participant | null) ?? null;
}

export async function getResponse(supabase: SupabaseClient): Promise<ResponseRow | null> {
  const { data } = await supabase.from("responses").select("answers, submitted_at").maybeSingle();
  return (data as ResponseRow | null) ?? null;
}
