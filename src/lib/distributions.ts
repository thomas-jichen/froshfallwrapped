import { questions, sections, type SectionId } from "@config/survey";
import { optionsFor, type Option } from "@/lib/options";

/** One question's tallies from admin_distributions(). Completers only. */
export type QuestionCounts = {
  answered: number;
  skipped: number;
  /** Checklists: answered with nothing picked. */
  none: number;
  /** Checklists: typed something into "Something else?" (the text itself is never returned). */
  other: number;
  picks: Record<string, number>;
  stars: Record<string, number>;
};

export type Distributions = {
  submitted: number;
  questions: Record<string, QuestionCounts>;
  as_of: string;
};

export type ChartBar = {
  label: string;
  count: number;
  /** 0..1 of the people who answered. */
  share: number;
  /** Checklists with stars: how many starred it as a favorite. */
  starred?: number;
  /** Not an option on the list: none, something else, no idea, an older answer. */
  muted?: boolean;
};

export type ChartModel = {
  id: string;
  section: SectionId;
  title: string;
  /** Horizontal bars for categories; columns for ordered scales. */
  form: "bars" | "columns";
  answered: number;
  skipped: number;
  /** How to read the percentages. */
  note: string;
  bars: ChartBar[];
  /** True when the bars carry a starred segment, so the chart needs a legend. */
  stars: boolean;
  /** The 1–10 rating's average, e.g. "7.4". */
  mean?: string;
  sensitive?: boolean;
};

const EMPTY: QuestionCounts = { answered: 0, skipped: 0, none: 0, other: 0, picks: {}, stars: {} };

/** Long option names fall back to the card's short label. */
const short = (o: Option) => (o.label.length > 24 ? o.cardLabel : o.label);

/** Counts for ids that aren't in today's config (renamed since someone answered), folded into one bar. */
function leftover(picks: Record<string, number>, known: Set<string>) {
  return Object.entries(picks).reduce((n, [id, c]) => (known.has(id) ? n : n + c), 0);
}

/**
 * Turns raw tallies into charts, in survey order. Allowlist by construction: only ids from
 * config become labels, so nothing a person typed (or an unexpected value) is ever shown.
 */
export function buildCharts(d: Distributions): ChartModel[] {
  const charts: ChartModel[] = [];
  for (const q of questions) {
    if (q.type === "optin") continue;
    const c = d.questions[q.id] ?? EMPTY;
    const base = c.answered;
    const share = (n: number) => (base ? n / base : 0);
    const bar = (label: string, count: number, extra: Partial<ChartBar> = {}): ChartBar => ({
      label,
      count,
      share: share(count),
      ...extra,
    });
    const common = { id: q.id, section: q.section, title: q.headline, answered: base, skipped: c.skipped };

    if (q.type === "choice") {
      const known = new Set(q.choices.map((x) => x.id));
      const bars = q.choices.map((x) => bar(x.label, c.picks[x.id] ?? 0));
      const old = leftover(c.picks, known);
      if (old) bars.push(bar("Older answer", old, { muted: true }));
      charts.push({ ...common, form: "bars", note: "Share of people who answered", bars, stars: false });
      continue;
    }

    if (q.type === "slider") {
      const scale = q.outsideBucket ? [...q.buckets, q.outsideBucket] : q.buckets;
      const known = new Set(scale.map((b) => b.id));
      const bars = scale.map((b) => bar(b.label, c.picks[b.id] ?? 0, { muted: b === q.outsideBucket }));
      const old = leftover(c.picks, known);
      if (old) bars.push(bar("Older", old, { muted: true }));
      let mean: string | undefined;
      if (q.id === "quarterRating") {
        const rated = q.buckets.reduce((s, b) => s + (c.picks[b.id] ?? 0), 0);
        const sum = q.buckets.reduce((s, b) => s + Number(b.id) * (c.picks[b.id] ?? 0), 0);
        if (rated) mean = (sum / rated).toFixed(1);
      }
      charts.push({
        ...common,
        form: "columns",
        note: "Share of people who answered",
        bars,
        stars: false,
        mean,
        sensitive: q.sensitive,
      });
      continue;
    }

    const opts = optionsFor(q.optionsKey);
    const known = new Set(opts.map((o) => o.id));

    if (q.type === "single") {
      // Long lists (dorms): only places someone picked, biggest first.
      const bars = opts
        .map((o) => bar(short(o), c.picks[o.id] ?? 0))
        .filter((b) => b.count > 0)
        .sort((a, b) => b.count - a.count);
      const old = leftover(c.picks, known);
      if (old) bars.push(bar("Not on the list", old, { muted: true }));
      const shown = bars.filter((b) => !b.muted).length;
      charts.push({
        ...common,
        form: "bars",
        note: `${shown} of ${opts.length} represented · share of people who answered`,
        bars,
        stars: false,
      });
      continue;
    }

    // Checklists: every option, most picked first, then the off-list answers.
    const hasStars = q.favorites > 0;
    const bars = opts
      .map((o) => bar(short(o), c.picks[o.id] ?? 0, hasStars ? { starred: c.stars[o.id] ?? 0 } : {}))
      .sort((a, b) => b.count - a.count);
    if (c.other) bars.push(bar("Something else", c.other, { muted: true }));
    if (c.none) bars.push(bar("None of these", c.none, { muted: true }));
    charts.push({
      ...common,
      form: "bars",
      note: "Pick all that apply, so bars add up past 100%",
      bars,
      stars: hasStars,
    });
  }
  return charts;
}

export const sectionLabel = (id: SectionId) => sections.find((s) => s.id === id)?.label ?? id;

export const pctLabel = (share: number) => `${Math.round(share * 100)}%`;
