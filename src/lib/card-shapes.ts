import { buildShapes, shapesToSvg } from "@/lib/shapes";

/** The card's graphic: a stepped arch hanging from the top edge, seeded per person. */
export function cardShapesDataUri(seed: string) {
  const svg = shapesToSvg(buildShapes({ variant: "arch", seed: `card:${seed}`, only: "top" }), 1080, 1920, "card");
  const b64 = typeof Buffer !== "undefined" ? Buffer.from(svg).toString("base64") : btoa(svg);
  return `data:image/svg+xml;base64,${b64}`;
}
