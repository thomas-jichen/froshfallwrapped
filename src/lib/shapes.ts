/**
 * Stepped extrusions — the Wrapped 2024 graphic language, rebuilt as pure geometry.
 * Coordinates live in a 1080×1920 story canvas; renderers scale with "slice".
 * One function feeds both the live SVG (StepShapes) and the PNG card (as an SVG string).
 */
import { mulberry32, hashString } from "@/lib/rng";

export const CANVAS = { w: 1080, h: 1920 };

export type Variant = "arch" | "diagonal" | "corner" | "rise";

export type Slice = {
  x: number;
  y: number;
  w: number;
  h: number;
  /** rotation in degrees around (rx, ry) */
  r?: number;
  rx?: number;
  ry?: number;
  /** which gradient to use */
  g: "down" | "up" | "right" | "left";
};

export type ShapeGroup = { slices: Slice[]; edge: "top" | "bottom" };

export const PALETTE = {
  pink: "#F858C8",
  red: "#E81808",
  ember: "#1A0000",
};

/** Gradient stops: pink → red → ember → black. */
export const STOPS: [number, string][] = [
  [0, PALETTE.pink],
  [0.42, PALETTE.red],
  [0.82, PALETTE.ember],
  [1, "#000000"],
];

function jitter(seed: string) {
  const rand = mulberry32(hashString(seed));
  return (amount: number) => (rand() - 0.5) * 2 * amount;
}

/** Inverted stepped pyramid hanging from an edge, like the "minutes listened" story. */
function arch(edge: "top" | "bottom", seed: string, depth = 1): ShapeGroup {
  const j = jitter(`${seed}:${edge}`);
  const { w: W, h: H } = CANVAS;
  const n = 11;
  const stepX = 44 + j(6);
  const stepY = (30 + j(4)) * depth;
  const sliceH = 150 * depth;
  const start = -40;
  const slices: Slice[] = [];
  for (let i = 0; i < n; i++) {
    const w = W + 240 - i * 2 * stepX;
    const x = (W - w) / 2;
    const y = start + i * stepY;
    slices.push(
      edge === "top"
        ? { x, y, w, h: sliceH, g: "down" }
        : { x, y: H - y - sliceH, w, h: sliceH, g: "up" },
    );
  }
  return { slices, edge };
}

/** Bands sweeping in from a corner at an angle, like the "biggest day" story. */
function diagonal(edge: "top" | "bottom", seed: string, depth = 1): ShapeGroup {
  const j = jitter(`${seed}:${edge}`);
  const { w: W, h: H } = CANVAS;
  const n = 14;
  const angle = edge === "top" ? 28 + j(3) : 28 + j(3);
  const step = 26 * depth;
  const slices: Slice[] = [];
  for (let i = 0; i < n; i++) {
    if (edge === "top") {
      slices.push({
        x: 260 + i * step * 1.6,
        y: -520 + i * step,
        w: 1400,
        h: 360,
        r: angle,
        rx: W,
        ry: 0,
        g: "down",
      });
    } else {
      slices.push({
        x: -1400 + 820 - i * step * 1.6,
        y: H + 160 - i * step,
        w: 1400,
        h: 360,
        r: angle,
        rx: 0,
        ry: H,
        g: "up",
      });
    }
  }
  return { slices, edge };
}

/** A stepped block tucked into one corner. */
function corner(edge: "top" | "bottom", seed: string, depth = 1, flip = false): ShapeGroup {
  const j = jitter(`${seed}:${edge}`);
  const { w: W, h: H } = CANVAS;
  const n = 10;
  const stepX = 46 + j(6);
  const stepY = 38 * depth;
  const slices: Slice[] = [];
  const fromRight = edge === "top" ? !flip : flip;
  for (let i = 0; i < n; i++) {
    const w = 720 - i * stepX;
    const h = 220 * depth;
    const x = fromRight ? W - w + 40 : -40;
    const yTop = -60 + i * stepY;
    slices.push(
      edge === "top"
        ? { x, y: yTop, w, h, g: "down" }
        : { x, y: H - yTop - h, w, h, g: "up" },
    );
  }
  return { slices, edge };
}

/** A staircase rising from the bottom edge. `level` 0..1 sets how high it climbs. */
function rise(seed: string, level: number): ShapeGroup {
  const j = jitter(seed);
  const { w: W, h: H } = CANVAS;
  const n = 4 + Math.round(level * 10);
  const stepX = 40 + j(4);
  const stepY = 44;
  const slices: Slice[] = [];
  for (let i = 0; i < n; i++) {
    const w = W + 240 - i * 2 * stepX;
    const x = (W - w) / 2;
    const h = 150;
    const y = H + 40 - h - i * stepY;
    slices.push({ x, y, w, h, g: "up" });
  }
  return { slices, edge: "bottom" };
}

export type ShapeOptions = {
  variant: Variant;
  seed?: string;
  /** For `rise`: 0..1. For others: scales the depth of the stack. */
  level?: number;
  flip?: boolean;
  /** Draw only one edge. */
  only?: "top" | "bottom";
};

export function buildShapes({ variant, seed = "ffw", level = 0.5, flip = false, only }: ShapeOptions): ShapeGroup[] {
  const depth = 1;
  let groups: ShapeGroup[];
  switch (variant) {
    case "arch":
      groups = [arch("top", seed, depth), arch("bottom", seed, depth)];
      break;
    case "diagonal":
      groups = [diagonal("top", seed, depth), diagonal("bottom", seed, depth)];
      break;
    case "corner":
      groups = [corner("top", seed, depth, flip), corner("bottom", seed, depth, flip)];
      break;
    case "rise":
      groups = [rise(seed, level)];
      break;
  }
  return only ? groups.filter((g) => g.edge === only) : groups;
}

export const GRADIENTS = {
  down: { x1: 0, y1: 0, x2: 0, y2: 1 },
  up: { x1: 0, y1: 1, x2: 0, y2: 0 },
  right: { x1: 0, y1: 0, x2: 1, y2: 0 },
  left: { x1: 1, y1: 0, x2: 0, y2: 0 },
} as const;

/** Serialize to a standalone SVG string (used by the PNG card via a data URI). */
export function shapesToSvg(groups: ShapeGroup[], width = CANVAS.w, height = CANVAS.h, idPrefix = "s"): string {
  const defs = Object.entries(GRADIENTS)
    .map(
      ([k, v]) =>
        `<linearGradient id="${idPrefix}-${k}" x1="${v.x1}" y1="${v.y1}" x2="${v.x2}" y2="${v.y2}">${STOPS.map(
          ([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`,
        ).join("")}</linearGradient>`,
    )
    .join("");
  const rects = groups
    .flatMap((g) => g.slices)
    .map((s) => {
      const t = s.r ? ` transform="rotate(${s.r.toFixed(2)} ${s.rx ?? 0} ${s.ry ?? 0})"` : "";
      return `<rect x="${s.x.toFixed(1)}" y="${s.y.toFixed(1)}" width="${s.w.toFixed(1)}" height="${s.h.toFixed(1)}" fill="url(#${idPrefix}-${s.g})"${t}/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${CANVAS.w} ${CANVAS.h}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${rects}</svg>`;
}
