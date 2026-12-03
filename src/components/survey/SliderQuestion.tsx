"use client";

import { useRef } from "react";
import { copy, type SliderQuestion as Q } from "@config/survey";
import { QuestionHead } from "./QuestionHead";

export function SliderQuestion({
  question: q,
  value,
  onChange,
}: {
  question: Q;
  value: string | null | undefined;
  onChange: (id: string) => void;
}) {
  const n = q.buckets.length;
  const idx = q.buckets.findIndex((b) => b.id === value);
  const outside = q.outsideBucket && value === q.outsideBucket.id;
  const answered = idx >= 0 || outside;
  const shown = idx >= 0 ? q.buckets[idx].label : outside ? q.outsideBucket!.label : "—";
  const pos = idx >= 0 ? idx : Math.floor((n - 1) / 2);
  const moved = useRef(false);
  const fill = idx >= 0 ? (idx / (n - 1)) * 100 : 0;

  return (
    // One centered group in the clear band between the top and bottom shapes.
    <div className="flex min-h-0 flex-1 flex-col justify-center pb-8">
      <QuestionHead headline={q.headline} sub={q.sub} align="center" />
      <div className="flex flex-col items-center px-6 pt-12">
        <output
          htmlFor={`${q.id}-range`}
          aria-live="polite"
          className={`tabular text-center ${shown.length > 5 ? "text-display-sm" : "text-display"} ${
            answered ? "text-fg" : "text-fg-2"
          }`}
        >
          {shown}
        </output>
        <div className="mt-8 w-full">
          <input
            id={`${q.id}-range`}
            type="range"
            min={0}
            max={n - 1}
            step={1}
            value={pos}
            aria-label={q.headline}
            aria-valuetext={answered ? shown : copy.survey.sliderHint}
            data-empty={idx < 0}
            style={{ "--fill": `${fill}%` } as React.CSSProperties}
            onPointerDown={() => {
              moved.current = false;
            }}
            onChange={(e) => {
              moved.current = true;
              onChange(q.buckets[Number(e.target.value)].id);
            }}
            onPointerUp={(e) => {
              // A tap on the thumb without moving still counts as an answer.
              if (!moved.current) onChange(q.buckets[Number((e.target as HTMLInputElement).value)].id);
            }}
            onKeyDown={(e) => {
              if (idx < 0 && (e.key === "Enter" || e.key === " ")) onChange(q.buckets[pos].id);
            }}
            className="ffw-range w-full"
          />
          <div className="mt-2 flex justify-between text-caption text-fg-2 tabular" aria-hidden="true">
            {q.buckets.map((b, i) => (
              <span key={b.id} className={i === idx ? "text-fg" : undefined}>
                {b.label}
              </span>
            ))}
          </div>
          {!answered ? <p className="mt-6 text-center text-caption text-fg-2">{copy.survey.sliderHint}</p> : null}
        </div>
        {q.outsideBucket ? (
          <button
            type="button"
            aria-pressed={!!outside}
            onClick={() => onChange(q.outsideBucket!.id)}
            className={`mt-6 h-11 rounded-full px-5 text-title transition-colors duration-200 ${
              outside ? "bg-fg text-bg" : "text-fg ring-2 ring-line ring-inset"
            }`}
          >
            {q.outsideBucket.label}
          </button>
        ) : null}
      </div>
    </div>
  );
}
