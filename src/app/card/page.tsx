import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isClosed, site } from "@config/survey";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getParticipant, getResponse } from "@/lib/participant";
import { buildCard } from "@/lib/card";
import { cardShapesDataUri } from "@/lib/card-shapes";
import { CardView } from "@/components/card/CardView";

export const metadata: Metadata = { title: "Your card", robots: { index: false } };

export default async function CardPage() {
  await requireUser();
  const supabase = await createClient();
  const participant = await getParticipant(supabase);
  if (!participant) redirect("/welcome");
  const response = await getResponse(supabase);
  const closed = isClosed();
  if (!response?.submitted_at && !closed) redirect("/survey");

  const [{ data: count }, { data: classCount }] = await Promise.all([
    supabase.rpc("my_referral_count"),
    supabase.rpc("class_count"),
  ]);

  return (
    <CardView
      model={buildCard(response?.answers ?? {}, participant.pid)}
      shapesSrc={cardShapesDataUri(participant.pid)}
      shareUrl={`${site.url.replace(/\/$/, "")}/r/${participant.referral_code}`}
      referralCount={typeof count === "number" ? count : 0}
      classCount={typeof classCount === "number" ? classCount : 0}
      canEdit={!closed}
    />
  );
}
