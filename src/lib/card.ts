import {
  copy,
  questionById,
  questions,
  site,
  type ChecklistQuestion,
  type SliderQuestion,
} from "@config/survey";
import { findOption, optionsFor } from "@/lib/options";
import { isChecklistAnswer, type Answers } from "@/lib/answers";
import { seededShuffle } from "@/lib/rng";

export type CardRow = { title: string; value: string; detail?: string };

/** The card fits 8 rows. When more categories have answers, keep these first. */
const MAX_ROWS = 8;
const ROW_PRIORITY = ["dorm", "diningHalls", "studySpots", "departments", "cafes", "lateNight", "restaurants", "greekRow"];

export type CardModel = {
  eyebrow: string;
  title: string;
  hero: number;
  heroCaption: string;
  rows: CardRow[];
  neverBeen: string[];
  numbers: string[];
  footerLeft: string;
  footerRight: string;
};

/**
 * Builds the card from the person's own answers and the option lists only.
 * Allowlist by construction: checklist questions, the dorm, and sliders that set `onCard`.
 * Sensitive questions are excluded even if someone adds `onCard` to them by mistake.
 */
export function buildCard(answers: Answers, seed: string): CardModel {
  const rows: (CardRow & { key: string })[] = [];

  const dormQ = questionById("dorm");
  const dorm = dormQ?.type === "single" ? findOption(dormQ.optionsKey, answers.dorm as string) : undefined;
  const ratingQ = questionById("dormRating") as SliderQuestion | undefined;
  const rating = ratingQ?.buckets.find((b) => b.id === answers.dormRating);
  if (dorm) {
    rows.push({ key: "dorm", title: "Dorm", value: dorm.cardLabel, detail: rating?.cardLabel });
  }

  let hero = 0;
  const neverPool: string[] = [];

  for (const q of questions) {
    if (q.type !== "checklist") continue;
    const cq = q as ChecklistQuestion;
    const a = answers[cq.id];
    const all = optionsFor(cq.optionsKey);
    if (!isChecklistAnswer(a)) continue;

    const tried = a.tried.filter((id) => all.some((o) => o.id === id));
    const count = tried.length + (a.other ? 1 : 0);
    if (cq.id !== "departments") hero += count;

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

  const rank = (k: string) => (ROW_PRIORITY.indexOf(k) + 1 || 99);
  const keep = new Set([...rows].sort((x, y) => rank(x.key) - rank(y.key)).slice(0, MAX_ROWS).map((r) => r.key));
  const shown: CardRow[] = rows
    .filter((r) => keep.has(r.key))
    .map(({ title, value, detail }) => (detail ? { title, value, detail } : { title, value }));

  const neverBeen = seededShuffle(Array.from(new Set(neverPool)), `never:${seed}`).slice(0, 2);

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
    neverBeen,
    numbers,
    footerLeft: copy.card.footerLeft,
    footerRight: host,
  };
}
