"use client";

import { useId } from "react";
import { buildShapes, CANVAS, GRADIENTS, STOPS, type ShapeOptions } from "@/lib/shapes";

/**
 * Decorative stepped extrusions framing a story screen. Purely visual (aria-hidden).
 * Each group slides in from its own edge once, on mount.
 */
export function StepShapes(props: ShapeOptions & { className?: string; animate?: boolean }) {
  const { className = "", animate = true, ...opts } = props;
  const id = useId().replace(/:/g, "");
  const groups = buildShapes(opts);

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      viewBox={`0 0 ${CANVAS.w} ${CANVAS.h}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        {Object.entries(GRADIENTS).map(([k, v]) => (
          <linearGradient key={k} id={`${id}-${k}`} x1={v.x1} y1={v.y1} x2={v.x2} y2={v.y2}>
            {STOPS.map(([o, c]) => (
              <stop key={o} offset={o} stopColor={c} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {groups.map((g, gi) => (
        <g
          key={`${g.edge}-${gi}`}
          className={animate ? (g.edge === "top" ? "animate-shapes-top" : "animate-shapes-bottom") : undefined}
          style={{ transition: "transform 400ms var(--ease-out)" }}
        >
          {g.slices.map((s, i) => (
            <rect
              key={i}
              x={s.x}
              y={s.y}
              width={s.w}
              height={s.h}
              fill={`url(#${id}-${s.g})`}
              transform={s.r ? `rotate(${s.r} ${s.rx ?? 0} ${s.ry ?? 0})` : undefined}
              style={{ transition: "y 240ms var(--ease-out), x 240ms var(--ease-out)" }}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
