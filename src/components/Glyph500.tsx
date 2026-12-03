import { STOPS } from "@/lib/shapes";

/**
 * The landing graphic: "500" set in Figtree 900, extruded upward in stepped slices and
 * cropped off the top edge. Back slices show only their glowing top rim; the front face
 * fades to black. Decorative.
 */
export function Glyph500({ className = "" }: { className?: string }) {
  const layers = 14;
  const step = 30;
  const baseY = 760;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1080 820"
      preserveAspectRatio="xMidYMax slice"
      className={`pointer-events-none ${className}`}
    >
      <defs>
        <linearGradient id="g500" x1="0" y1="0" x2="0" y2="1">
          {STOPS.map(([o, c]) => (
            <stop key={o} offset={o * 0.7} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      {Array.from({ length: layers }, (_, k) => layers - 1 - k).map((i) => (
        <text
          key={i}
          x={540}
          y={baseY - i * step}
          textAnchor="middle"
          fontFamily="var(--font-figtree), sans-serif"
          fontWeight={900}
          fontSize={560}
          letterSpacing={-28}
          fill="url(#g500)"
          stroke="#000"
          strokeWidth={3}
          paintOrder="stroke"
          className={i === 0 ? undefined : "animate-shapes-top"}
          style={i === 0 ? undefined : { animationDelay: `${(layers - i) * 18}ms` }}
        >
          500
        </text>
      ))}
    </svg>
  );
}
