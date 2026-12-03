import { ImageResponse } from "next/og";
import { buildCard } from "@/lib/card";
import { cardShapesDataUri } from "@/lib/card-shapes";
import { ogFonts } from "@/lib/fonts";
import { CardLayout } from "@/components/card/CardLayout";
import type { Answers } from "@/lib/answers";

export const runtime = "nodejs";

/** Dev-only twin of /api/card that renders posted answers. 404s in production. */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const answers = ((await req.json().catch(() => ({}))) ?? {}) as Answers;
  return new ImageResponse(
    <CardLayout model={buildCard(answers, "preview")} shapesSrc={cardShapesDataUri("preview")} fontFamily="Figtree" />,
    { width: 1080, height: 1920, fonts: await ogFonts() },
  );
}
