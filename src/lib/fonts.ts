import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(process.cwd(), "src/fonts");

let cache: Promise<{ name: string; data: Buffer; weight: 400 | 500 | 700 | 800 | 900; style: "normal" }[]> | null = null;

/** Figtree WOFF files for next/og (Satori reads TTF/OTF/WOFF, not WOFF2). */
export function ogFonts() {
  cache ??= Promise.all(
    ([400, 500, 700, 800, 900] as const).map(async (weight) => ({
      name: "Figtree",
      data: await readFile(join(dir, `figtree-latin-${weight}-normal.woff`)),
      weight,
      style: "normal" as const,
    })),
  );
  return cache;
}
