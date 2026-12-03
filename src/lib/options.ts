import raw from "@config/options.json";
import type { OptionsKey } from "@config/survey";

export type Option = {
  id: string;
  label: string;
  cardLabel: string;
  /** Neighborhood, area, or school — used to group long lists. */
  group?: string;
  school?: string;
  code?: string;
};

const all = raw as unknown as Record<OptionsKey, Option[]>;

export function optionsFor(key: OptionsKey): Option[] {
  return (all[key] ?? []).map((o) => ({ ...o, group: o.group ?? o.school }));
}

export function optionIds(key: OptionsKey): Set<string> {
  return new Set(optionsFor(key).map((o) => o.id));
}

export function findOption(key: OptionsKey, id: string | null | undefined): Option | undefined {
  if (!id) return undefined;
  return optionsFor(key).find((o) => o.id === id);
}
