import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/fonts";
import { DistributionChart } from "@/components/admin/DistributionChart";
import type { ChartModel } from "@/lib/distributions";

export const runtime = "nodejs";

const U = 2.5;
const W = 640;
const PAD = 40;

/** Rough height so the PNG hugs the chart: header lines, then rows or the column plot. */
function heightFor(chart: ChartModel, eyebrow: boolean) {
  const titleLines = Math.ceil(chart.title.length / 40);
  const header = (eyebrow ? 19 : 0) + titleLines * 36 + 8 + 2 * 19 + (chart.stars ? 24 : 0);
  const body = chart.form === "bars" ? 16 + chart.bars.length * 28 : 16 + 128 + 8 + 20;
  return Math.ceil((PAD * 2 + header + body) * U);
}

/**
 * Dev-only: renders one chart from /admin/export as a slide-ready PNG (1600px wide, black).
 * POST { chart, eyebrow? }. 404s in production.
 */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const { chart, eyebrow } = (await req.json()) as { chart: ChartModel; eyebrow?: string };
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#000000",
          padding: PAD * U,
          fontFamily: "Figtree",
        }}
      >
        <DistributionChart chart={chart} u={U} eyebrow={eyebrow} slide />
      </div>
    ),
    { width: W * U, height: heightFor(chart, Boolean(eyebrow)), fonts: await ogFonts() },
  );
}
