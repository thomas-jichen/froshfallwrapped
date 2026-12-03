import {
  copy,
  questionById,
  questions,
  site,
  type ChecklistQuestion,
  type PairsQuestion,
  type SliderQuestion,
} from "@config/survey";
import { findOption, optionsFor } from "@/lib/options";
import { isChecklistAnswer, type Answers } from "@/lib/answers";
import { seededShuffle } from "@/lib/rng";

export type CardRow = { title: string; value: string; detail?: string };

/** Rows sit three across; 6 fit. When more categories have answers, keep these first. */
const MAX_ROWS = 6;
const ROW_PRIORITY = ["dorm", "diningHalls", "eatElsewhere", "greekRow", "traditions"];

/** Opt-in extras. Both default off; only the person themself can turn them on, per render. */
export type CardShow = { friends: boolean; situationships: boolean };
export const SHOW_NONE: CardShow = { friends: false, situationships: false };

const FRIEND_IDS = ["friendGroup", "knownBy"] as const;

function sliderCardLabel(answers: Answers, id: string): string | undefined {
  const q = questionById(id);
  if (q?.type !== "slider") return undefined;
  return q.buckets.find((b) => b.id === answers[id])?.cardLabel;
}

/** Which extras this person has answers for (so we only offer toggles that would show something). */
export function availableExtras(answers: Answers): CardShow {
  return {
    friends: FRIEND_IDS.some((id) => sliderCardLabel(answers, id)),
    situationships: Boolean(sliderCardLabel(answers, "situationships")),
  };
}

export function showFromParams(params: URLSearchParams): CardShow {
  return { friends: params.get("friends") === "1", situationships: params.get("sit") === "1" };
}

export function showToQuery(show: CardShow): string {
  const q = new URLSearchParams();
  if (show.friends) q.set("friends", "1");
  if (show.situationships) q.set("sit", "1");
  return q.toString();
}

export type CardModel = {
  eyebrow: string;
  title: string;
  hero: number;
  heroCaption: string;
  rows: CardRow[];
  /** This-or-that picks, e.g. ["Wilbur", "Lathrop", "Night owl"]. */
  picks: string[];
  neverBeen: string[];
  numbers: string[];
  /** Friend numbers and situationships, only when the person turned them on. */
  social: string[];
  footerLeft: string;
  footerRight: string;
};

/**
 * Builds the card from the person's own answers and the option lists only.
 * Allowlist by construction: checklist questions, the dorm, and sliders that set `onCard`.
 * Sensitive questions are excluded even if someone adds `onCard` to them by mistake; the only
 * way situationships reach the card is the person's own toggle (`show.situationships`).
 */
export function buildCard(answers: Answers, seed: string, show: CardShow = SHOW_NONE): CardModel {
  const rows: (CardRow & { key: string })[] = [];

  const dormQ = questionById("dorm");
  const dorm = dormQ?.type === "single" ? findOption(dormQ.optionsKey, answers.dorm as string) : undefined;
  if (dorm) rows.push({ key: "dorm", title: "Dorm", value: dorm.cardLabel });

  let hero = 0;
  const neverPool: string[] = [];

  for (const q of questions) {
    if (q.type !== "checklist") continue;
    const cq = q as ChecklistQuestion;
    if (cq.card === "hidden") continue;
    const a = answers[cq.id];
    const all = optionsFor(cq.optionsKey);
    if (!isChecklistAnswer(a)) continue;

    const tried = a.tried.filter((id) => all.some((o) => o.id === id));
    const count = tried.length + (a.other ? 1 : 0);
    if (cq.card === "place") hero += count;

    const fav = findOption(cq.optionsKey, a.favorites[0]);
    if (count > 0) rows.push({
      key: cq.id,
      title: cq.cardTitle,
      value: cq.cardOfTotal ? `${tried.length} of ${all.length}` : String(count),
      detail: fav?.cardLabel,
    });

    if (cq.neverBeen) {
      const triedSet = new Set(tried);
      for (const o of all) if (!triedSet.has(o.id) && o.neverBeen !== false) neverPool.push(o.cardLabel);
    }
  }

  const numbers = questions
    .filter((q): q is SliderQuestion => q.type === "slider" && !!q.onCard && !q.sensitive)
    .sort((x, y) => (x.onCard ?? 0) - (y.onCard ?? 0))
    .map((q) => q.buckets.find((b) => b.id === answers[q.id])?.cardLabel)
    .filter((s): s is string => Boolean(s));

  const picks: string[] = [];
  for (const q of questions) {
    if (q.type !== "pairs") continue;
    const a = answers[q.id];
    if (!isChecklistAnswer(a)) continue;
    for (const pair of (q as PairsQuestion).pairs) {
      const pick = pair.options.find((o) => a.tried.includes(o.id));
      if (pick) picks.push(pick.label);
    }
  }

  const social: string[] = [];
  if (show.friends) for (const id of FRIEND_IDS) {
    const l = sliderCardLabel(answers, id);
    if (l) social.push(l);
  }
  if (show.situationships) {
    const l = sliderCardLabel(answers, "situationships");
    if (l) social.push(l);
  }

  const rank = (k: string) => (ROW_PRIORITY.indexOf(k) + 1 || 99);
  const keep = new Set([...rows].sort((x, y) => rank(x.key) - rank(y.key)).slice(0, MAX_ROWS).map((r) => r.key));
  const shown: CardRow[] = rows
    .filter((r) => keep.has(r.key))
    .map(({ title, value, detail }) => (detail ? { title, value, detail } : { title, value }));

  // The Friends line takes the "Never been" slot so the card never overflows.
  const neverBeen = social.length ? [] : seededShuffle(Array.from(new Set(neverPool)), `never:${seed}`).slice(0, 2);

  let host = site.url;
  try {
    host = new URL(site.url).host;
  } catch {}

  return {
    eyebrow: copy.card.eyebrow,
    title: copy.card.title,
    hero,
    heroCaption: copy.card.heroCaption,
    rows: shown,
    picks,
    neverBeen,
    numbers,
    social,
    footerLeft: copy.card.footerLeft,
    footerRight: host,
  };
}
