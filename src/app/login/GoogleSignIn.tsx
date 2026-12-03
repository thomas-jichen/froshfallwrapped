"use client";

import { useState } from "react";
import Link from "next/link";
import type { copy as Copy } from "@config/survey";
import { createClient } from "@/lib/supabase/client";
import { StoryFrame } from "@/components/StoryFrame";
import { StepShapes } from "@/components/StepShapes";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/Button";
import { GoogleMark } from "@/components/GoogleMark";

/**
 * One button. Google shows only @stanford.edu accounts (hd hint); the database's
 * Before User Created hook is what actually rejects anything else.
 * Runs in the browser so each student's own IP counts against Supabase's limits.
 */
export function GoogleSignIn({
  copy,
  initialError,
  configured,
}: {
  copy: typeof Copy.login;
  initialError: string | null;
  configured: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(configured ? initialError : copy.notConfigured);

  async function signIn() {
    setLoading(true);
    setError(null);
    const { error: err } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { hd: "stanford.edu", prompt: "select_account" },
      },
    });
    // On success the browser is already navigating to Google.
    if (err) {
      setLoading(false);
      setError(copy.failed);
    }
  }

  return (
    <StoryFrame shapes={<StepShapes variant="corner" seed="login" only="top" className="opacity-90" />}>
      <TopBar backHref="/" />
      <div className="animate-screen-in flex flex-1 flex-col justify-center px-6 pb-12">
        <h1 className="text-h1 text-balance">{copy.headline}</h1>
        <p className="mt-2 text-body text-fg-2">{copy.sub}</p>
        {error ? (
          <p role="alert" className="mt-6 text-caption text-fg">
            {error}
          </p>
        ) : null}
      </div>
      <footer className="safe-bottom px-4 pt-3">
        <Button className="w-full" onClick={signIn} loading={loading} disabled={!configured}>
          <GoogleMark />
          {copy.button}
        </Button>
        <p className="mt-4 text-center text-caption text-fg-2">{copy.note}</p>
        {process.env.NODE_ENV !== "production" ? (
          // Local `next dev` only: try the real screens without Google. Nothing is saved.
          <Link
            href="/dev/welcome"
            className="mt-2 flex h-11 items-center justify-center text-caption font-bold text-fg underline underline-offset-4"
          >
            Skip sign-in (dev only)
          </Link>
        ) : null}
      </footer>
    </StoryFrame>
  );
}
