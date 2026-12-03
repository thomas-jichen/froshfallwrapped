import { STOPS } from "@/lib/shapes";

/** Colors for stepped extrusion layers, back (lightest) → front (darkest), sampled from the shape gradient. */
export function layerColors(n: number): string[] {
  const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const at = (t: number) => {
    for (let i = 1; i < STOPS.length; i++) {
      const [o1, c1] = STOPS[i - 1];
      const [o2, c2] = STOPS[i];
      if (t <= o2) {
        const k = (t - o1) / (o2 - o1);
        const a = hex(c1);
        const b = hex(c2);
        return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(",")})`;
      }
    }
    return STOPS[STOPS.length - 1][1];
  };
  return Array.from({ length: n }, (_, i) => at((i / (n - 1)) * 0.86));
}

/** "500" set in Figtree 900, stepped upward like the 2024 extrusions. Satori-safe (absolute divs). */
export function Extruded500({
  fontSize,
  layers,
  step,
  left,
  bottom,
}: {
  fontSize: number;
  layers: number;
  step: number;
  left: number;
  bottom: number;
}) {
  const colors = layerColors(layers);
  return (
    <>
      {colors.map((color, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left,
            bottom: bottom + (layers - 1 - i) * step,
            display: "flex",
            fontSize,
            fontWeight: 900,
            letterSpacing: "-0.05em",
            lineHeight: 1,
            color,
          }}
        >
          500
        </div>
      ))}
    </>
  );
}
