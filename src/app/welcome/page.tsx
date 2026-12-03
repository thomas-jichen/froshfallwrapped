import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { copy } from "@config/survey";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getParticipant } from "@/lib/participant";
import { WelcomeForm } from "./WelcomeForm";

export const metadata: Metadata = { title: "Quick check", robots: { index: false } };

export default async function WelcomePage() {
  await requireUser();
  const participant = await getParticipant(await createClient());
  if (participant) redirect("/survey");
  return <WelcomeForm copy={copy.welcome} />;
}
