"use client";

import { useMemo, useState } from "react";
import { copy, type ChecklistQuestion as Q } from "@config/survey";
import type { ChecklistAnswer } from "@/lib/answers";
import type { Option } from "@/lib/options";
import { CheckDisc } from "@/components/CheckDisc";
import { Icon } from "@/components/Icon";
import { QuestionHead } from "./QuestionHead";
import { SearchField } from "./SearchField";
import { grouped, matches } from "./search";

const EMPTY: ChecklistAnswer = { tried: [], favorites: [], other: null };

export function ChecklistQuestion({
  question: q,
  options,
  value,
  onChange,
}: {
  question: Q;
  options: Option[];
  value: ChecklistAnswer | null | undefined;
  onChange: (v: ChecklistAnswer) => void;
}) {
  const v = value ?? EMPTY;
  const [query, setQuery] = useState("");
  const [hint, setHint] = useState(false);
  const tried = useMemo(() => new Set(v.tried), [v.tried]);
  const favs = useMemo(() => new Set(v.favorites), [v.favorites]);
  const atLimit = q.favorites > 1 && v.favorites.length >= q.favorites;
  const noun = q.favoriteNoun ?? "favorite";
  const showSearch = q.searchFirst || options.length > 16;

  function toggleTried(id: string) {
    if (tried.has(id)) {
      onChange({ ...v, tried: v.tried.filter((x) => x !== id), favorites: v.favorites.filter((x) => x !== id) });
    } else {
      onChange({ ...v, tried: [...v.tried, id] });
    }
    setHint(false);
  }

  function toggleFav(id: string) {
    if (favs.has(id)) {
      onChange({ ...v, favorites: v.favorites.filter((x) => x !== id) });
      setHint(false);
      return;
    }
    const nextTried = tried.has(id) ? v.tried : [...v.tried, id];
    if (q.favorites === 1) {
      onChange({ ...v, tried: nextTried, favorites: [id] });
    } else if (v.favorites.length < q.favorites) {
      onChange({ ...v, tried: nextTried, favorites: [...v.favorites, id] });
    } else {
      setHint(true);
    }
  }

  const visible = options.filter((o) => matches(o, query));
  const picks = !query && q.searchFirst ? options.filter((o) => tried.has(o.id)) : [];
  const groups = grouped(query ? visible : visible);

  const row = (o: Option, keyPrefix = "") => {
    const isTried = tried.has(o.id);
    const isFav = favs.has(o.id);
    return (
      <li key={keyPrefix + o.id} className="flex items-center">
        <button
          type="button"
          role="checkbox"
          aria-checked={isTried}
          onClick={() => toggleTried(o.id)}
          className="flex min-h-14 min-w-0 flex-1 items-center gap-4 py-2 pr-2 pl-6 text-left active:opacity-60"
        >
          <CheckDisc on={isTried} />
          <span className="min-w-0 text-title">{o.label}</span>
        </button>
        {q.favorites > 0 ? (
          <button
            type="button"
            aria-pressed={isFav}
            aria-label={`${noun[0].toUpperCase()}${noun.slice(1)}: ${o.label}`}
            onClick={() => toggleFav(o.id)}
            className={`mr-3 grid size-11 shrink-0 place-items-center rounded-full transition-opacity duration-200 active:opacity-60 ${
              isFav ? "text-pink" : "text-fg-2"
            } ${!isFav && atLimit ? "opacity-40" : ""}`}
          >
            <Icon name={isFav ? "star-filled" : "star"} size={22} />
          </button>
        ) : null}
      </li>
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <QuestionHead headline={q.headline} sub={q.sub}>
        <p className="mt-3 flex items-center gap-1 text-caption text-fg-2 tabular" aria-live="polite">
          <span>
            {q.cardOfTotal
              ? `${v.tried.length} of ${options.length} ${q.countWord ?? "tried"}`
              : `${v.tried.length} ${q.countWord ?? "tried"}`}
          </span>
          {q.favorites > 0 ? (
            <>
              <span aria-hidden="true">·</span>
              <Icon name="star-filled" size={12} className="text-pink" />
              <span>
                {v.favorites.length} of {q.favorites}
                <span className="sr-only"> {noun}s</span>
              </span>
            </>
          ) : null}
        </p>
        {hint ? (
          <p className="mt-1 text-caption text-fg animate-fade-in">{copy.survey.favoriteLimit(q.favorites, noun)}</p>
        ) : null}
      </QuestionHead>

      {showSearch ? (
        <div className="px-6 pt-4">
          <SearchField
            value={query}
            onChange={setQuery}
            label={copy.survey.searchLabel}
            placeholder={`${copy.survey.searchPlaceholder} ${options.length}`}
          />
        </div>
      ) : null}

      <div className="scroll-fade mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
        {picks.length > 0 ? (
          <section aria-label="Your picks">
            <h2 className="px-6 pt-4 pb-1 text-micro text-fg-2 uppercase">Your picks</h2>
            <ul>{picks.map((o) => row(o, "pick-"))}</ul>
          </section>
        ) : null}

        {visible.length === 0 ? (
          <p className="px-6 pt-6 text-body text-fg-2">{copy.survey.noResults}</p>
        ) : (
          groups.map((g) => (
            <section key={g.group ?? "all"} aria-label={g.group ?? undefined}>
              {g.group && !query ? (
                <h2 className="px-6 pt-4 pb-1 text-micro text-fg-2 uppercase">{g.group}</h2>
              ) : null}
              <ul>{g.items.map((o) => row(o))}</ul>
            </section>
          ))
        )}

        {q.other && !query ? (
          <label className="mt-4 block px-6">
            <span className="text-title">{copy.survey.otherLabel}</span>
            <input
              type="text"
              maxLength={40}
              value={v.other ?? ""}
              onChange={(e) => onChange({ ...v, other: e.target.value })}
              placeholder={copy.survey.otherPlaceholder}
              autoComplete="off"
              className="mt-2 h-12 w-full rounded-full bg-surface px-5 text-body placeholder:text-fg-2 focus-visible:outline-offset-0"
            />
          </label>
        ) : null}
      </div>
    </div>
  );
}
