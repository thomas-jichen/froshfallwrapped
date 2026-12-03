"use client";

import { useMemo, useSyncExternalStore } from "react";
import { site } from "@config/survey";
import { cardShapesDataUri } from "@/lib/card-shapes";
import type { Answers } from "@/lib/answers";
import { CardView } from "@/components/card/CardView";

/** Sample answers, used when the preview survey hasn't been taken in this tab. */
const SAMPLE: Answers = {
  dorm: "branner",
  dormRating: "8",
  diningHalls: { tried: ["arrillaga", "branner", "florence-moore", "lakeside", "stern", "wilbur"], favorites: ["arrillaga"] },
  lateNight: { tried: ["arrillaga-nights", "the-axe-and-palm"], favorites: ["arrillaga-nights"] },
  cafes: { tried: ["coupa-green-library", "coho-tresidder", "starbucks-tresidder"], favorites: ["coho-tresidder"] },
  restaurants: { tried: ["kikka-sushi", "kali", "blend", "the-axe-and-palm"], favorites: ["kali"] },
  studySpots: { tried: ["green-library", "lathrop-library", "engineering-quad", "dorm-room"], favorites: ["green-library"] },
  greekRow: { tried: [], favorites: [] },
  departments: { tried: ["cs", "math", "pwr"], favorites: ["cs"] },
  lateNights: "6-15",
  sfTrips: "1",
  friendGroup: "3-4",
  peopleKnown: "50-100",
  knownBy: "100-250",
  situationships: "1",
};

const noop = () => () => {};
function readSaved(): string | null {
  try {
    return sessionStorage.getItem("ffw:preview");
  } catch {
    return null;
  }
}

export function PreviewCard() {
  // undefined on the server, then the saved preview answers (or null) in the browser.
  const raw = useSyncExternalStore(noop, readSaved, () => undefined);
  const answers = useMemo<Answers | null>(() => {
    if (raw === undefined) return null;
    try {
      return raw ? (JSON.parse(raw) as Answers) : SAMPLE;
    } catch {
      return SAMPLE;
    }
  }, [raw]);
  if (!answers) return <div className="min-h-dvh bg-bg" />;
  return (
    <CardView
      answers={answers}
      seed="preview"
      shapesSrc={cardShapesDataUri("preview")}
      shareUrl={`${site.url.replace(/\/$/, "")}/r/preview0`}
      referralCount={3}
      classCount={312}
      canEdit
      previewAnswers={answers}
    />
  );
}
