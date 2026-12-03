"use client";

import type { ChoiceQuestion as Q } from "@config/survey";
import { CheckDisc } from "@/components/CheckDisc";
import { QuestionHead } from "./QuestionHead";

/** Stacked outline pills; tap one. */
export function ChoiceQuestion({
  question: q,
  value,
  onChange,
}: {
  question: Q;
  value: string | null | undefined;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <QuestionHead headline={q.headline} sub={q.sub} />
      <div role="radiogroup" aria-label={q.headline} className="mt-6 flex flex-col gap-3 px-6">
        {q.choices.map((c) => {
          const on = value === c.id;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(c.id)}
              className={`flex min-h-14 w-full items-center gap-4 rounded-full border-2 px-5 text-left transition-colors duration-200 active:opacity-60 ${
                on ? "border-fg" : "border-line"
              }`}
            >
              <CheckDisc on={on} />
              <span className="text-title">{c.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
