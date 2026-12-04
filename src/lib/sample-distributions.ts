import { questions } from "@config/survey";
import { optionsFor } from "@/lib/options";
import { mulberry32, hashString } from "@/lib/rng";
import type { Distributions, QuestionCounts } from "@/lib/distributions";

/** Made-up tallies for the /dev/charts design preview. Never shown as real data. */
export function sampleDistributions(n = 70): Distributions {
  const out: Record<string, QuestionCounts> = {};
  for (const q of questions) {
    if (q.type === "optin") continue;
    const rand = mulberry32(hashString(`sample:${q.id}`));
    const skipped = Math.floor(rand() * 4);
    const answered = n - skipped;
    const ids =
      q.type === "choice"
        ? q.choices.map((c) => c.id)
        : q.type === "slider"
          ? [...q.buckets, ...(q.outsideBucket ? [q.outsideBucket] : [])].map((b) => b.id)
          : optionsFor(q.optionsKey).map((o) => o.id);
    const picks: Record<string, number> = {};
    const stars: Record<string, number> = {};
    let none = 0;
    if (q.type === "checklist") {
      for (const id of ids) {
        picks[id] = Math.floor(rand() * rand() * answered);
        if (q.favorites) stars[id] = Math.floor(picks[id] * rand() * 0.6);
      }
      none = Math.floor(rand() * 5);
    } else {
      // Split `answered` across the ids with uneven weights.
      const w = ids.map(() => rand() ** 2);
      const total = w.reduce((s, x) => s + x, 0);
      let left = answered;
      ids.forEach((id, i) => {
        const k = i === ids.length - 1 ? left : Math.min(left, Math.round((w[i] / total) * answered));
        picks[id] = k;
        left -= k;
      });
    }
    out[q.id] = { answered, skipped, none, other: q.type === "checklist" && "other" in q && q.other ? 2 : 0, picks, stars };
  }
  return { submitted: n, questions: out, as_of: new Date(0).toISOString() };
}
