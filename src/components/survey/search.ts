import type { Option } from "@/lib/options";

export function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function matches(o: Option, query: string) {
  const q = normalize(query);
  if (!q) return true;
  return [o.label, o.cardLabel, o.code ?? "", o.group ?? ""].some((f) => normalize(f).includes(q));
}

/** Preserve source order, grouped by `group` when present. */
export function grouped(options: Option[]): { group: string | null; items: Option[] }[] {
  const out: { group: string | null; items: Option[] }[] = [];
  for (const o of options) {
    const g = o.group ?? null;
    const last = out[out.length - 1];
    if (last && last.group === g) last.items.push(o);
    else {
      const existing = out.find((x) => x.group === g);
      if (existing) existing.items.push(o);
      else out.push({ group: g, items: [o] });
    }
  }
  return out;
}
