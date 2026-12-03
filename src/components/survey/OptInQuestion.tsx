"use client";

import type { OptInQuestion as Q } from "@config/survey";
import { CheckDisc } from "@/components/CheckDisc";
import { QuestionHead } from "./QuestionHead";

export function OptInQuestion({
  question: q,
  optIn,
  onChange,
}: {
  question: Q;
  optIn: boolean;
  onChange: (optIn: boolean) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <QuestionHead headline={q.headline} sub={q.sub} />
      <div className="px-6 pt-8">
        <label className="flex cursor-pointer items-start gap-4">
          <input
            type="checkbox"
            className="peer sr-only"
            checked={optIn}
            onChange={(e) => onChange(e.target.checked)}
            aria-describedby={`${q.id}-disclosure`}
          />
          <span className="rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg">
            <CheckDisc on={optIn} />
          </span>
          <span>
            <span className="block text-title">{q.checkboxLabel}</span>
            <span id={`${q.id}-disclosure`} className="mt-2 block text-body text-fg-2">
              {q.disclosure}
            </span>
          </span>
        </label>

      </div>
    </div>
  );
}
