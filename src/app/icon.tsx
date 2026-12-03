import { ImageResponse } from "next/og";
import { layerColors } from "@/lib/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** The mark: a stepped arch hanging from the top edge, pink to deep red, on black. */
export function StepMark({ px }: { px: number }) {
  const steps = 5;
  const colors = layerColors(steps + 2).slice(0, steps);
  const stepX = px * 0.09;
  const stepY = px * 0.13;
  return (
    <div style={{ width: px, height: px, display: "flex", position: "relative", background: "#000", overflow: "hidden" }}>
      {colors.map((c, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: -px * 0.1 + i * stepY,
            left: px * 0.06 + i * stepX,
            width: px * 0.88 - i * 2 * stepX,
            height: px * 0.36,
            background: c,
            display: "flex",
          }}
        />
      ))}
    </div>
  );
}

export default function Icon() {
  return new ImageResponse(<StepMark px={size.width} />, size);
}
