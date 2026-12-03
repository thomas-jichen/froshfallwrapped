import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { copy, isClosed } from "@config/survey";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getParticipant, getResponse } from "@/lib/participant";
import { firstUnansweredIndex } from "@/lib/answers";
import { SurveyFlow } from "@/components/survey/SurveyFlow";
import { StoryFrame } from "@/components/StoryFrame";
import { StepShapes } from "@/components/StepShapes";
import { TopBar } from "@/components/TopBar";
import { ButtonLink } from "@/components/Button";

export const metadata: Metadata = { title: "Survey", robots: { index: false } };

export default async function SurveyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser();
  const supabase = await createClient();
  const participant = await getParticipant(supabase);
  const response = participant ? await getResponse(supabase) : null;
  const submitted = Boolean(response?.submitted_at);

  if (isClosed()) {
    return (
      <StoryFrame shapes={<StepShapes variant="arch" seed="closed" only="top" className="opacity-90" />}>
        <TopBar backHref="/" />
        <div className="flex flex-1 flex-col justify-center px-6 pb-12">
          <h1 className="text-h1 text-balance">{copy.survey.closed}</h1>
        </div>
        {submitted ? (
          <footer className="safe-bottom flex justify-end px-4 pt-3">
            <ButtonLink href="/card">{copy.landing.viewCard}</ButtonLink>
          </footer>
        ) : null}
      </StoryFrame>
    );
  }

  if (!participant) redirect("/welcome");
  const editing = (await searchParams).edit === "1";
  if (submitted && !editing) redirect("/card");

  const answers = response?.answers ?? {};
  const index = editing ? 0 : firstUnansweredIndex(answers, submitted || participant.match_opt_in);

  return (
    <SurveyFlow
      initialAnswers={answers}
      initialIndex={index}
      initialMatch={participant.match_opt_in}
    />
  );
}
