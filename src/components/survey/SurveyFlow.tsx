"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  copy,
  questions,
  sections,
  type Question,
} from "@config/survey";
import { isChecklistAnswer, type AnswerValue, type Answers, type ChecklistAnswer } from "@/lib/answers";
import { optionsFor } from "@/lib/options";
import { saveAnswer, saveMatch, submitSurvey, type ActionResult } from "@/app/survey/actions";
import { StoryFrame } from "@/components/StoryFrame";
import { StepShapes } from "@/components/StepShapes";
import { ProgressSegments } from "@/components/ProgressSegments";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { ChecklistQuestion } from "./ChecklistQuestion";
import { SingleSelectQuestion } from "./SingleSelectQuestion";
import { SliderQuestion } from "./SliderQuestion";
import { OptInQuestion } from "./OptInQuestion";
import { ChoiceQuestion } from "./ChoiceQuestion";
import { PairsQuestion } from "./PairsQuestion";

const SAVE_ERRORS: Record<string, string> = {
  "signed-out": "You were signed out. Sign in again to keep going.",
  closed: copy.survey.closed,
  invalid: "That answer couldn't be saved. Try again.",
  failed: "Not saved. Check your connection and try again.",
};

function sectionPosition(index: number) {
  const q = questions[index];
  const inSection = questions.filter((x) => x.section === q.section);
  return { section: q.section, pos: inSection.indexOf(q), count: inSection.length };
}

export function SurveyFlow({
  initialAnswers,
  initialIndex,
  initialMatch,
  preview = false,
}: {
  initialAnswers: Answers;
  initialIndex: number;
  initialMatch: boolean;
  /** Dev-only design preview: nothing is saved; the card is built in the browser. */
  preview?: boolean;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(initialIndex);
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const [match, setMatch] = useState(initialMatch);
  const [error, setError] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const advanceTimer = useRef<number | null>(null);

  const q: Question = questions[index];
  const isLast = index === questions.length - 1;
  const { section, pos, count } = sectionPosition(index);
  const sectionMeta = sections.find((s) => s.id === section)!;

  useEffect(() => () => {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
  }, []);

  const persist = useCallback((run: () => Promise<ActionResult>) => {
    if (preview) return queue.current;
    queue.current = queue.current
      .then(async () => {
        const result = await run();
        setError(result.ok ? null : SAVE_ERRORS[result.error]);
      })
      .catch(() => setError(SAVE_ERRORS.failed));
    return queue.current;
  }, [preview]);

  const fills = useMemo(
    () =>
      sections.map((s) => {
        const si = sections.findIndex((x) => x.id === section);
        const i = sections.indexOf(s);
        if (i < si) return 1;
        if (i > si) return 0;
        return (pos + 1) / count;
      }),
    [section, pos, count],
  );

  function go(next: number) {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    const i = Math.max(0, Math.min(questions.length - 1, next));
    setIndex(i);
  }

  async function finish(skipMatch: boolean) {
    setFinishing(true);
    if (preview) {
      try {
        sessionStorage.setItem("ffw:preview", JSON.stringify(answers));
      } catch {}
      router.push("/dev/card");
      return;
    }
    const m = skipMatch ? false : match;
    if (skipMatch) setMatch(false);
    // Wait for every pending autosave (and the match choice) before submitting.
    await persist(() => saveMatch(m));
    const result = await submitSurvey();
    if (result.ok) {
      router.push("/card");
    } else {
      setFinishing(false);
      setError(SAVE_ERRORS[result.error]);
    }
  }

  function commit(value: AnswerValue) {
    const id = q.id;
    setAnswers((a) => ({ ...a, [id]: value }));
    persist(() => saveAnswer(id, value));
  }

  function onNext() {
    if (q.type === "optin") return void finish(false);
    let value = answers[q.id];
    if (q.type === "pairs") {
      value = isChecklistAnswer(value) ? value : { tried: [], favorites: [] };
    } else if (q.type === "checklist") {
      const v = isChecklistAnswer(value) ? value : { tried: [], favorites: [], other: null };
      value = { ...v, other: v.other?.trim() ? v.other.trim() : null };
    }
    if (value === undefined) return;
    commit(value);
    go(index + 1);
  }

  function onSkip() {
    if (q.type === "optin") return void finish(true);
    commit(null);
    go(index + 1);
  }

  const current = answers[q.id];
  const canNext =
    q.type === "checklist" || q.type === "pairs" || q.type === "optin" ? true : typeof current === "string" && current.length > 0;

  // Rise shapes climb with the number you pick.
  const level = (() => {
    if (q.type !== "slider") return 0.5;
    const i = q.buckets.findIndex((b) => b.id === current);
    return i < 0 ? 0.1 : (i + 1) / q.buckets.length;
  })();

  return (
    <StoryFrame
      shapes={
        <StepShapes
          key={section}
          variant={sectionMeta.shape}
          flip={sectionMeta.flip}
          seed={section}
          level={level}
          // Lists fill the screen, so their shapes recede; sliders and statements get full strength.
          className={q.type === "slider" || q.type === "optin" ? "opacity-90" : "opacity-30"}
        />
      }
    >
      <header className="px-4 pt-3">
        <ProgressSegments fills={fills} label="Survey progress" />
        <div className="mt-2 grid h-11 grid-cols-[44px_1fr_44px] items-center">
          {index > 0 ? (
            <Button variant="icon" onClick={() => go(index - 1)} aria-label={copy.survey.back}>
              <Icon name="back" />
            </Button>
          ) : (
            <Link href="/" aria-label={copy.survey.back} className="grid size-11 place-items-center rounded-full bg-surface active:opacity-60">
              <Icon name="back" />
            </Link>
          )}
          <p className="text-center text-micro uppercase">
            {sectionMeta.label} · {pos + 1} of {count}
          </p>
          <span />
        </div>
      </header>

      <div key={q.id} className="animate-screen-in flex min-h-0 flex-1 flex-col">
        {q.type === "single" ? (
          <SingleSelectQuestion
            question={q}
            options={optionsFor(q.optionsKey)}
            value={typeof current === "string" ? current : null}
            onChange={(id) => {
              setAnswers((a) => ({ ...a, [q.id]: id }));
              persist(() => saveAnswer(q.id, id));
              advanceTimer.current = window.setTimeout(() => go(index + 1), 320);
            }}
          />
        ) : q.type === "checklist" ? (
          <ChecklistQuestion
            question={q}
            options={optionsFor(q.optionsKey)}
            value={isChecklistAnswer(current) ? current : null}
            onChange={(v: ChecklistAnswer) => setAnswers((a) => ({ ...a, [q.id]: v }))}
          />
        ) : q.type === "choice" ? (
          <ChoiceQuestion
            question={q}
            value={typeof current === "string" ? current : null}
            onChange={(id) => {
              setAnswers((a) => ({ ...a, [q.id]: id }));
              persist(() => saveAnswer(q.id, id));
              advanceTimer.current = window.setTimeout(() => go(index + 1), 320);
            }}
          />
        ) : q.type === "pairs" ? (
          <PairsQuestion
            question={q}
            value={isChecklistAnswer(current) ? current : null}
            onChange={(v: ChecklistAnswer) => setAnswers((a) => ({ ...a, [q.id]: v }))}
          />
        ) : q.type === "slider" ? (
          <SliderQuestion
            question={q}
            value={typeof current === "string" ? current : null}
            onChange={(id) => setAnswers((a) => ({ ...a, [q.id]: id }))}
          />
        ) : (
          <OptInQuestion question={q} optIn={match} onChange={setMatch} />
        )}
      </div>

      <footer className="safe-bottom px-4 pt-3">
        {error ? (
          <p role="alert" className="mb-3 px-2 text-center text-caption text-fg">
            {error}
          </p>
        ) : null}
        <div className="flex items-center justify-between gap-4">
          <Button variant="secondary" onClick={onSkip} disabled={finishing}>
            {copy.survey.skip}
          </Button>
          <Button onClick={onNext} disabled={!canNext} loading={finishing && isLast}>
            {isLast ? copy.survey.finish : copy.survey.next}
          </Button>
        </div>
      </footer>
    </StoryFrame>
  );
}
