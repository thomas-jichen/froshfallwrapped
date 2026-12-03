"use client";

import { useMemo, useSyncExternalStore } from "react";
import { site } from "@config/survey";
import { cardShapesDataUri } from "@/lib/card-shapes";
import type { Answers } from "@/lib/answers";
import { CardView } from "@/components/card/CardView";

/** Sample answers, used when the preview survey hasn't been taken in this tab. */
const SAMPLE: Answers = {
  foundPeople: "sort-of",
  friendFormed: "weeks-1-3",
  metHow: { tried: ["dorm", "class"], favorites: [] },
  friendGroup: "3-4",
  knownBy: "100-250",
  situationships: "1",
  picks: { tried: ["wilbur", "lathrop", "kickback", "night-owl", "the-dish"], favorites: [] },
  traditions: { tried: ["band-run", "big-game", "gaieties"], favorites: [] },
  greekRow: { tried: ["sigma-nu"], favorites: [] },
  lateNights: "6-15",
  sfTrips: "1",
  dorm: "branner",
  diningHalls: { tried: ["arrillaga", "branner", "florence-moore", "lakeside", "stern", "wilbur"], favorites: ["wilbur"] },
  eatElsewhere: { tried: ["coho-tresidder", "ume-tea", "kali", "blend", "the-axe-and-palm"], favorites: ["kali"] },
  quarterRating: "8",
  outsideCircle: "trying",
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
