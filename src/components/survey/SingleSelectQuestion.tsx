"use client";

import { useState } from "react";
import { copy, type SingleQuestion as Q } from "@config/survey";
import type { Option } from "@/lib/options";
import { CheckDisc } from "@/components/CheckDisc";
import { QuestionHead } from "./QuestionHead";
import { SearchField } from "./SearchField";
import { grouped, matches } from "./search";

export function SingleSelectQuestion({
  question: q,
  options,
  value,
  onChange,
}: {
  question: Q;
  options: Option[];
  value: string | null | undefined;
  onChange: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const visible = options.filter((o) => matches(o, query));
  const groups = grouped(visible);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <QuestionHead headline={q.headline} sub={q.sub} />
      {q.search ? (
        <div className="px-6 pt-4">
          <SearchField value={query} onChange={setQuery} label={copy.survey.searchLabel} placeholder={copy.survey.searchPlaceholder} />
        </div>
      ) : null}
      <div role="radiogroup" aria-label={q.headline} className="scroll-fade mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
        {visible.length === 0 ? <p className="px-6 pt-6 text-body text-fg-2">{copy.survey.noResults}</p> : null}
        {groups.map((g) => (
          <section key={g.group ?? "all"}>
            {g.group && !query ? <h2 className="px-6 pt-4 pb-1 text-micro text-fg-2 uppercase">{g.group}</h2> : null}
            <ul>
              {g.items.map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={value === o.id}
                    onClick={() => onChange(o.id)}
                    className="flex min-h-14 w-full items-center gap-4 px-6 py-2 text-left active:opacity-60"
                  >
                    <CheckDisc on={value === o.id} />
                    <span className="text-title">{o.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
