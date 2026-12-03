"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import type { copy as Copy } from "@config/survey";
import { attest, type AttestState } from "./actions";
import { StoryFrame } from "@/components/StoryFrame";
import { StepShapes } from "@/components/StepShapes";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/Button";
import { CheckDisc } from "@/components/CheckDisc";

export function WelcomeForm({ copy, preview = false }: { copy: typeof Copy.welcome; preview?: boolean }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<AttestState, FormData>(attest, { error: null });
  const [checked, setChecked] = useState(false);

  return (
    <StoryFrame shapes={<StepShapes variant="arch" seed="welcome" only="top" className="opacity-90" />}>
      <TopBar />
      <form
        action={preview ? () => router.push("/dev/survey") : action}
        className="animate-screen-in flex min-h-0 flex-1 flex-col"
      >
        <div className="flex flex-1 flex-col justify-center px-6 pb-12">
          <h1 className="text-h1 text-balance">{copy.headline}</h1>
          <p className="mt-2 text-body text-fg-2">{copy.sub}</p>
          <label className="mt-8 flex min-h-11 cursor-pointer items-center gap-4">
            <input
              type="checkbox"
              name="frosh"
              className="peer sr-only"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              required
            />
            <span className="rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg">
              <CheckDisc on={checked} />
            </span>
            <span className="text-title">{copy.checkbox}</span>
          </label>
          {state.error ? (
            <p role="alert" className="mt-4 text-caption text-fg">
              {state.error}
            </p>
          ) : null}
        </div>
        <footer className="safe-bottom flex justify-end px-4 pt-3">
          <Button type="submit" disabled={!checked} loading={pending}>
            {copy.button}
          </Button>
        </footer>
      </form>
    </StoryFrame>
  );
}
