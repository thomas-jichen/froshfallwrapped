import { ImageResponse } from "next/og";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getParticipant, getResponse } from "@/lib/participant";
import { buildCard, showFromParams } from "@/lib/card";
import { cardShapesDataUri } from "@/lib/card-shapes";
import { ogFonts } from "@/lib/fonts";
import { CardLayout } from "@/components/card/CardLayout";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The caller's own card as a 1080×1920 PNG. Reads only the caller's rows.
 * The only params are the caller's own opt-in toggles (?friends=1&sit=1).
 */
export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return new Response("Sign in to see your card.", { status: 401 });

  const supabase = await createClient();
  const participant = await getParticipant(supabase);
  const response = participant ? await getResponse(supabase) : null;
  if (!participant || !response) return new Response("No card yet.", { status: 404 });

  const model = buildCard(response.answers ?? {}, participant.pid, showFromParams(new URL(req.url).searchParams));
  const image = new ImageResponse(
    <CardLayout model={model} shapesSrc={cardShapesDataUri(participant.pid)} fontFamily="Figtree" />,
    { width: 1080, height: 1920, fonts: await ogFonts() },
  );
  image.headers.set("Cache-Control", "private, no-store");
  image.headers.set("Content-Disposition", 'inline; filename="frosh-fall-wrapped.png"');
  return image;
}
