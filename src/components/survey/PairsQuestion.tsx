"use client";

import type { PairsQuestion as Q } from "@config/survey";
import type { ChecklistAnswer } from "@/lib/answers";
import { Icon } from "@/components/Icon";
import { QuestionHead } from "./QuestionHead";

/** Rows of two pills. Tap a side to pick it; tap it again to clear. */
export function PairsQuestion({
  question: q,
  value,
  onChange,
}: {
  question: Q;
  value: ChecklistAnswer | null | undefined;
  onChange: (v: ChecklistAnswer) => void;
}) {
  const picked = new Set(value?.tried ?? []);

  function pick(pairIndex: number, id: string) {
    const pair = q.pairs[pairIndex];
    const others = new Set(pair.options.map((o) => o.id));
    const rest = (value?.tried ?? []).filter((x) => !others.has(x));
    onChange({ tried: picked.has(id) ? rest : [...rest, id], favorites: [] });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <QuestionHead headline={q.headline} sub={q.sub} />
      <div className="scroll-fade mt-6 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-6 pb-4">
        {q.pairs.map((pair, i) => (
          <div key={pair.id} role="radiogroup" aria-label={pair.options.map((o) => o.label).join(" or ")} className="grid grid-cols-2 gap-2">
            {pair.options.map((o) => {
              const on = picked.has(o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => pick(i, o.id)}
                  className={`flex min-h-14 items-center justify-center gap-2 rounded-full border-2 px-4 text-title transition-colors duration-200 active:opacity-60 ${
                    on ? "border-fg bg-fg text-bg" : "border-line"
                  }`}
                >
                  {on ? <Icon name="check" size={18} /> : null}
                  {o.label}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
