import { copy } from "@config/survey";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getParticipant, getResponse } from "@/lib/participant";
import { StoryFrame } from "@/components/StoryFrame";
import { Glyph500 } from "@/components/Glyph500";
import { ButtonLink } from "@/components/Button";

async function primaryAction() {
  const user = await getUser();
  if (!user) return { href: "/login", label: copy.landing.start };
  const supabase = await createClient();
  const participant = await getParticipant(supabase);
  if (!participant) return { href: "/welcome", label: copy.landing.start };
  const response = await getResponse(supabase);
  return response?.submitted_at
    ? { href: "/card", label: copy.landing.viewCard }
    : { href: "/survey", label: copy.landing.resume };
}

export default async function Landing() {
  const action = await primaryAction();
  const c = copy.landing;
  return (
    <StoryFrame shapes={<Glyph500 className="absolute inset-x-0 top-0 h-[46%] w-full" />}>
      <div className="flex flex-1 flex-col justify-end px-6 pb-8">
        <h1 className="animate-screen-in text-display-sm text-balance">{c.title}</h1>
        <div className="animate-screen-in mt-4 space-y-2 text-body text-fg-2 text-pretty">
          {c.lines.map((l, i) => (
            <p key={l} className={i === 0 ? "text-title text-fg" : undefined}>
              {l}
            </p>
          ))}
        </div>
      </div>
      <footer className="safe-bottom px-4">
        <div className="flex items-center gap-2">
          <ButtonLink href={action.href} className="flex-1">
            {action.label}
          </ButtonLink>
          <ButtonLink href="/about" variant="secondary">
            {c.about}
          </ButtonLink>
        </div>
      </footer>
    </StoryFrame>
  );
}
