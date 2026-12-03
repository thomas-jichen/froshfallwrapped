import { z } from "zod";
import {
  questionById,
  questions,
  type ChecklistQuestion,
  type PairsQuestion,
  type Question,
  type SliderQuestion,
} from "@config/survey";
import { optionIds } from "@/lib/options";

export type ChecklistAnswer = { tried: string[]; favorites: string[]; other?: string | null };
/** null = explicitly skipped; missing key = not reached yet. */
export type AnswerValue = string | ChecklistAnswer | null;
export type Answers = Record<string, AnswerValue>;

export const MAX_OTHER = 40;

/** Free text: normalize, strip control characters and angle brackets, collapse spaces, cap at 40. */
export function cleanOther(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const cleaned = input
    .normalize("NFKC")
    .replace(/[\p{C}<>]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  const capped = Array.from(cleaned).slice(0, MAX_OTHER).join("").trim();
  return capped.length ? capped : null;
}

const idList = z.array(z.string().regex(/^[a-z0-9][a-z0-9_-]{0,63}$/)).max(250);

function bucketIds(q: SliderQuestion) {
  const ids = q.buckets.map((b) => b.id);
  if (q.outsideBucket) ids.push(q.outsideBucket.id);
  return new Set(ids);
}

function validateChecklist(q: ChecklistQuestion, value: unknown): ChecklistAnswer | null {
  if (value === null) return null;
  const parsed = z
    .object({ tried: idList, favorites: idList, other: z.string().max(200).nullable().optional() })
    .strict()
    .parse(value);
  const known = optionIds(q.optionsKey);
  const tried = Array.from(new Set(parsed.tried.filter((id) => known.has(id))));
  const triedSet = new Set(tried);
  const favorites = Array.from(new Set(parsed.favorites.filter((id) => triedSet.has(id)))).slice(
    0,
    q.favorites,
  );
  const other = q.other ? cleanOther(parsed.other) : null;
  return { tried, favorites, other };
}

/** At most one side of each pair; unknown ids are dropped. */
function validatePairs(q: PairsQuestion, value: unknown): ChecklistAnswer {
  const parsed = z.object({ tried: idList, favorites: idList.max(0).optional(), other: z.null().optional() }).strict().parse(value);
  const picked = new Set(parsed.tried);
  const tried: string[] = [];
  for (const pair of q.pairs) {
    const pick = pair.options.find((o) => picked.has(o.id));
    if (pick) tried.push(pick.id);
  }
  return { tried, favorites: [] };
}

/** Validates one answer against config. Throws on anything malformed. */
export function validateAnswer(questionId: string, value: unknown): AnswerValue {
  const q = questionById(questionId);
  if (!q || q.type === "optin") throw new Error(`Unknown question: ${questionId}`);
  if (value === null) return null;

  switch (q.type) {
    case "single": {
      const id = z.string().parse(value);
      if (!optionIds(q.optionsKey).has(id)) throw new Error("Unknown option");
      return id;
    }
    case "slider": {
      const id = z.string().parse(value);
      if (!bucketIds(q).has(id)) throw new Error("Unknown bucket");
      return id;
    }
    case "choice": {
      const id = z.string().parse(value);
      if (!q.choices.some((c) => c.id === id)) throw new Error("Unknown choice");
      return id;
    }
    case "checklist":
      return validateChecklist(q, value);
    case "pairs":
      return validatePairs(q, value);
  }
}

export function isChecklistAnswer(v: AnswerValue | undefined): v is ChecklistAnswer {
  return typeof v === "object" && v !== null && Array.isArray((v as ChecklistAnswer).tried);
}

/** Questions a person still needs to see (index of the first unanswered one). */
export function firstUnansweredIndex(answers: Answers, matchSeen: boolean): number {
  const idx = questions.findIndex((q: Question) =>
    q.type === "optin" ? !matchSeen : !(q.id in answers),
  );
  return idx === -1 ? questions.length - 1 : idx;
}
