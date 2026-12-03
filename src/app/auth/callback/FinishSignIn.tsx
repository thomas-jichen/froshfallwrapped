"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { StoryFrame } from "@/components/StoryFrame";

export function FinishSignIn({ error, label }: { error: "not-stanford" | "failed" | null; label: string }) {
  const router = useRouter();

  useEffect(() => {
    if (error) {
      router.replace(`/login?error=${error}`);
      return;
    }
    let cancelled = false;
    (async () => {
      // getSession waits for the client to finish exchanging ?code= (detectSessionInUrl).
      const { data } = await createClient().auth.getSession();
      if (cancelled) return;
      router.replace(data.session ? "/welcome" : "/login?error=failed");
      router.refresh();
    })();
    return () => {
      cancelled = true;
    };
  }, [error, router]);

  return (
    <StoryFrame>
      <div className="flex flex-1 flex-col items-center justify-center gap-4" role="status" aria-live="polite">
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-2 rounded-full bg-fg"
              style={{ animation: `dot-pulse 1s ease-in-out ${i * 160}ms infinite` }}
            />
          ))}
        </span>
        <p className="text-caption text-fg-2">{label}</p>
      </div>
    </StoryFrame>
  );
}
