"use server";

import { configVersion, isClosed } from "@config/survey";
import { validateAnswer } from "@/lib/answers";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: "signed-out" | "closed" | "invalid" | "failed" };

async function guard(): Promise<ActionResult | null> {
  if (!(await getUser())) return { ok: false, error: "signed-out" };
  if (isClosed()) return { ok: false, error: "closed" };
  return null;
}

export async function saveAnswer(questionId: string, value: unknown): Promise<ActionResult> {
  const blocked = await guard();
  if (blocked) return blocked;

  let clean;
  try {
    clean = validateAnswer(questionId, value);
  } catch {
    return { ok: false, error: "invalid" };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("save_answers", {
    p_patch: { [questionId]: clean },
    p_config_version: configVersion,
  });
  return error ? { ok: false, error: "failed" } : { ok: true };
}

export async function saveMatch(optIn: boolean): Promise<ActionResult> {
  if (!(await getUser())) return { ok: false, error: "signed-out" };
  // Opting out is always allowed, even after the survey closes.
  if (optIn && isClosed()) return { ok: false, error: "closed" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("participants")
    .update({ match_opt_in: optIn === true })
    .not("pid", "is", null);
  return error ? { ok: false, error: "failed" } : { ok: true };
}

export async function submitSurvey(): Promise<ActionResult> {
  const blocked = await guard();
  if (blocked) return blocked;

  const supabase = await createClient();
  const { error } = await supabase.rpc("save_answers", {
    p_patch: {},
    p_config_version: configVersion,
    p_submit: true,
  });
  return error ? { ok: false, error: "failed" } : { ok: true };
}
