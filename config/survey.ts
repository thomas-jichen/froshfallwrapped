/**
 * Frosh Fall Wrapped — every question, bucket, date and line of copy.
 *
 * Edit freely. Rules that keep old answers valid:
 *  - Never change an `id` once the survey is live (labels are safe to change).
 *  - Bump `configVersion` whenever you add, remove or reorder questions or buckets.
 *  - Places live in config/options.json (same rule: ids are permanent).
 */

export const configVersion = "2026-12-03.5";

export const dates = {
  /** Survey stops accepting answers (enforced server-side and in the database). */
  closesAt: "2026-12-11T23:59:00-08:00",
  /** When the full Wrapped is expected. Shown in copy only. */
  wrappedDropsAt: "2026-12-18",
  /** Raw answers deleted; only aggregates kept. Last day of winter quarter. */
  rawDeletionAt: "2027-03-19",
} as const;

/**
 * The referral goal. Yes, 500 — the joke this whole thing started from.
 * When this many frosh have finished the survey, the class distribution is released.
 */
export const goal = {
  target: 500,
  /** Added to the public "Get us to 500" count only. /admin always shows the real numbers. */
  headStart: 32,
} as const;

export const site = {
  name: "Frosh Fall Wrapped",
  /** Set NEXT_PUBLIC_SITE_URL in the environment, e.g. https://fallquarterwrapped.com */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "A short, opt-in survey of how Stanford's Class of 2030 actually spent fall quarter. The full Wrapped, with how the whole class answered, drops over break.",
};

/* ------------------------------------------------------------------ types */

export type Bucket = {
  id: string;
  /** Shown big on the slider. */
  label: string;
  /** Full phrase used on the card, e.g. "2–3 trips to SF". */
  cardLabel?: string;
};

export type OptionsKey =
  | "dorms"
  | "diningHalls"
  | "eatElsewhere"
  | "greekRow"
  | "metHow"
  | "traditions";

type Base = {
  id: string;
  section: SectionId;
  headline: string;
  sub?: string;
};

export type SingleQuestion = Base & {
  type: "single";
  optionsKey: OptionsKey;
  search?: boolean;
};

export type ChecklistQuestion = Base & {
  type: "checklist";
  optionsKey: OptionsKey;
  /** Max favorites (stars). 0 = no stars. */
  favorites: number;
  /** Word used for the star, e.g. "favorite" or "go-to". */
  favoriteNoun?: string;
  /** Show a short "Something else?" text field under the list. */
  other?: boolean;
  /** Long lists open on a search box with picks shown first. */
  searchFirst?: boolean;
  /** On the card: "place" = a row that counts toward "places tried"; "row" = a row only; "hidden" = never. */
  card: "place" | "row" | "hidden";
  /** Word after the live counter ("3 tried"). Defaults to "tried". */
  countWord?: string;
  /** Card shows "6 of 9" when true, "6 tried" when false. */
  cardOfTotal: boolean;
  /** Label for this category on the card. */
  cardTitle: string;
  /** Pool for the card's "Never been" line. */
  neverBeen?: boolean;
};

export type SliderQuestion = Base & {
  type: "slider";
  buckets: Bucket[];
  /** An answer that sits outside the scale, shown as a text button. */
  outsideBucket?: Bucket;
  /** Included in the card's numbers line, in this order. */
  onCard?: number;
  /** Never on the card, never used for matching, class-wide totals only. */
  sensitive?: boolean;
};

export type Choice = { id: string; label: string };

/** A few stacked pills; pick one. Class-wide only, never on the card. */
export type ChoiceQuestion = Base & {
  type: "choice";
  choices: Choice[];
};

/** Quick this-or-that rows. Stored like a checklist: `tried` holds the picked side of each pair. */
export type PairsQuestion = Base & {
  type: "pairs";
  pairs: { id: string; options: [Choice, Choice] }[];
};

export type OptInQuestion = Base & {
  type: "optin";
  checkboxLabel: string;
  disclosure: string;
};

export type Question = SingleQuestion | ChecklistQuestion | SliderQuestion | ChoiceQuestion | PairsQuestion | OptInQuestion;

export type SectionId = "friends" | "picks" | "out" | "campus" | "wrap";

export type ShapeVariant = "arch" | "diagonal" | "corner" | "rise";

export type Section = { id: SectionId; label: string; shape: ShapeVariant; flip?: boolean };

/* --------------------------------------------------------------- sections */

export const sections: Section[] = [
  { id: "friends", label: "Friends", shape: "rise" },
  { id: "picks", label: "This or that", shape: "corner" },
  { id: "out", label: "Going out", shape: "arch" },
  { id: "campus", label: "Campus", shape: "diagonal" },
  { id: "wrap", label: "Wrap-up", shape: "corner", flip: true },
]

/* -------------------------------------------------------------- questions */

const tenScale: Bucket[] = Array.from({ length: 10 }, (_, i) => ({
  id: String(i + 1),
  label: String(i + 1),
  cardLabel: `${i + 1}/10 quarter`,
}));

/** Same five buckets for both "people" sliders; `card` phrases each one for the card. */
const peopleScale = (card: (range: string) => string): Bucket[] =>
  [
    ["lt25", "Under 25", "under 25"],
    ["25-50", "25–50", "25–50"],
    ["50-100", "50–100", "50–100"],
    ["100-250", "100–250", "100–250"],
    ["250+", "250+", "250+"],
  ].map(([id, label, range]) => ({ id, label, cardLabel: card(range) }));

export const questions: Question[] = [
  // Friends
  {
    id: "foundPeople",
    section: "friends",
    type: "choice",
    headline: "Do you feel like you've found your people?",
    sub: "Only ever counted class-wide.",
    choices: [
      { id: "yes", label: "Yes" },
      { id: "sort-of", label: "Sort of" },
      { id: "not-yet", label: "Not yet" },
    ],
  },
  {
    id: "friendFormed",
    section: "friends",
    type: "choice",
    headline: "When did your friend group form?",
    choices: [
      { id: "nso", label: "NSO week" },
      { id: "weeks-1-3", label: "Weeks 1–3" },
      { id: "mid-quarter", label: "Mid-quarter" },
      { id: "still-forming", label: "Still forming" },
    ],
  },
  {
    id: "metHow",
    section: "friends",
    type: "checklist",
    optionsKey: "metHow",
    favorites: 0,
    countWord: "picked",
    card: "hidden",
    cardOfTotal: false,
    cardTitle: "Met friends through",
    headline: "How did you meet your core friends?",
    sub: "Pick all that apply.",
  },
  {
    id: "friendGroup",
    section: "friends",
    type: "slider",
    headline: "How many people do you consider your core friends?",
    buckets: [
      { id: "1-2", label: "1–2", cardLabel: "1–2 core friends" },
      { id: "3-4", label: "3–4", cardLabel: "3–4 core friends" },
      { id: "5-6", label: "5–6", cardLabel: "5–6 core friends" },
      { id: "7-10", label: "7–10", cardLabel: "7–10 core friends" },
      { id: "10+", label: "10+", cardLabel: "10+ core friends" },
    ],
  },
  {
    id: "knownBy",
    section: "friends",
    type: "slider",
    headline: "How many people do you kind of know, or know of you?",
    sub: "The Insta-mutuals tier.",
    buckets: peopleScale((r) => `Known by ${r}`),
    outsideBucket: { id: "unknown", label: "No idea" },
  },
  {
    id: "situationships",
    section: "friends",
    type: "slider",
    sensitive: true,
    headline: "Situationships this quarter?",
    sub: "This one stays in the vault. Off your card unless you add it yourself; otherwise it's just one tally in a class-wide total.",
    buckets: [
      { id: "0", label: "0", cardLabel: "No situationships" },
      { id: "1", label: "1", cardLabel: "1 situationship" },
      { id: "2", label: "2", cardLabel: "2 situationships" },
      { id: "3+", label: "3+", cardLabel: "3+ situationships" },
    ],
  },
  // This or that
  {
    id: "picks",
    section: "picks",
    type: "pairs",
    headline: "This or that",
    sub: "Quick taps. Skip any you can't pick.",
    pairs: [
      { id: "dining", options: [{ id: "arrillaga", label: "Arrillaga" }, { id: "wilbur", label: "Wilbur" }] },
      { id: "library", options: [{ id: "green", label: "Green" }, { id: "lathrop", label: "Lathrop" }] },
      { id: "night", options: [{ id: "kickback", label: "Kickback" }, { id: "party", label: "Party" }] },
      { id: "clock", options: [{ id: "early-bird", label: "Early bird" }, { id: "night-owl", label: "Night owl" }] },
      { id: "outdoors", options: [{ id: "lake-lag", label: "Lake Lag" }, { id: "the-dish", label: "The Dish" }] },
    ],
  },
  // Going out
  {
    id: "traditions",
    section: "out",
    type: "checklist",
    optionsKey: "traditions",
    favorites: 0,
    countWord: "done",
    other: true,
    card: "row",
    cardOfTotal: true,
    cardTitle: "Traditions",
    headline: "Which Stanford traditions did you make it to?",
    sub: "This fall.",
  },
  {
    id: "greekRow",
    section: "out",
    type: "checklist",
    optionsKey: "greekRow",
    favorites: 2,
    other: true,
    card: "place",
    cardOfTotal: false,
    cardTitle: "Frats",
    headline: "Which frats have you been to?",
    sub: "Star up to 2 favorites.",
  },
  {
    id: "lateNights",
    section: "out",
    type: "slider",
    headline: "How many nights did you stay up past 1am?",
    sub: "This quarter.",
    onCard: 1,
    buckets: [
      { id: "0", label: "0", cardLabel: "No nights past 1am" },
      { id: "1-5", label: "1–5", cardLabel: "1–5 nights past 1am" },
      { id: "6-15", label: "6–15", cardLabel: "6–15 nights past 1am" },
      { id: "16-30", label: "16–30", cardLabel: "16–30 nights past 1am" },
      { id: "most", label: "Most nights", cardLabel: "Most nights past 1am" },
    ],
  },
  {
    id: "sfTrips",
    section: "out",
    type: "slider",
    headline: "How many times did you go to SF?",
    sub: "This quarter.",
    onCard: 2,
    buckets: [
      { id: "0", label: "0", cardLabel: "No trips to SF" },
      { id: "1", label: "1", cardLabel: "1 trip to SF" },
      { id: "2-3", label: "2–3", cardLabel: "2–3 trips to SF" },
      { id: "4-6", label: "4–6", cardLabel: "4–6 trips to SF" },
      { id: "7+", label: "7+", cardLabel: "7+ trips to SF" },
    ],
  },
  // Campus
  {
    id: "dorm",
    section: "campus",
    type: "single",
    optionsKey: "dorms",
    search: true,
    headline: "Where do you live?",
    sub: "Your dorm this fall.",
  },
  {
    id: "diningHalls",
    section: "campus",
    type: "checklist",
    optionsKey: "diningHalls",
    favorites: 2,
    other: true,
    card: "place",
    cardOfTotal: true,
    cardTitle: "Dining halls",
    neverBeen: true,
    headline: "Which dining halls have you eaten at?",
    sub: "Tap every one you've tried. Star up to 2 favorites.",
  },
  {
    id: "eatElsewhere",
    section: "campus",
    type: "checklist",
    optionsKey: "eatElsewhere",
    favorites: 3,
    other: true,
    card: "place",
    cardOfTotal: false,
    cardTitle: "Cafes & spots",
    neverBeen: true,
    headline: "Where else do you eat on campus?",
    sub: "Cafes and spots off the meal plan. Star up to 3.",
  },
  // Wrap-up
  {
    id: "quarterRating",
    section: "wrap",
    type: "slider",
    headline: "Rate your quarter.",
    sub: "1 is rough. 10 is the best quarter of your life.",
    onCard: 3,
    buckets: tenScale,
  },
  {
    id: "outsideCircle",
    section: "wrap",
    type: "choice",
    headline: "Made a friend outside your usual circle this quarter?",
    choices: [
      { id: "yes", label: "Yes" },
      { id: "trying", label: "Trying" },
      { id: "not-yet", label: "Not yet" },
    ],
  },
  {
    id: "match",
    section: "wrap",
    type: "optin",
    headline: "Wanna find people you're similar to but never run into?",
    sub: "Optional. Off unless you turn it on.",
    checkboxLabel: "Match me over break",
    disclosure:
      "Over break, you'll see up to five opted-in frosh you're most alike with, and they'll see you too. We'll show you exactly what's shared before anything goes out, and you can opt out anytime.",
  },
];

/* ------------------------------------------------------------------- copy */

export const copy = {
  landing: {
    title: "Frosh Fall Wrapped",
    lines: [
      "The Stanford 500s was dumb, but it’s natural to get comfortable staying in groups and miss out on new friends.",
      "Frosh Fall Wrapped is about seeing it so we can get out of it.",
      "A few minutes on how you actually spent your first quarter. The full Wrapped, with how the whole class answered, drops over break.",
    ],
    start: "Start",
    resume: "Pick up where you left off",
    viewCard: "See your card",
  },
  login: {
    headline: "Sign in with Stanford",
    sub: "Use your @stanford.edu Google account. Frosh only.",
    button: "Continue with Google",
    notStanford: "That wasn't a Stanford account. Pick your @stanford.edu one.",
    failed: "Sign-in didn't finish. Try again.",
    notConfigured: "Sign-in isn't set up on this copy yet.",
    finishing: "Signing you in",
  },
  survey: {
    skip: "Skip",
    next: "Next",
    finish: "See my card",
    back: "Back",
    saved: "Saved",
    searchLabel: "Search",
    searchPlaceholder: "Search",
    noResults: "Nothing matches. Try another spelling.",
    otherLabel: "Something else?",
    otherPlaceholder: "Type it in",
    sliderHint: "Drag to answer",
    favoriteLimit: (n: number, noun: string) =>
      `Up to ${n} ${noun}${n === 1 ? "" : "s"}. Tap a filled star to swap.`,
    closed: "The survey is closed. Your card is still yours.",
  },
  card: {
    eyebrow: "Frosh Fall Wrapped",
    title: "this fall",
    heroCaption: "places tried",
    neverBeen: "Never been",
    picks: "This or that",
    numbers: "Numbers",
    social: "Friends",
    addTitle: "Add to your card",
    addFriends: "Friend numbers",
    addFriendsHelp: "Core friends and who knows you",
    addSituationships: "Situationships",
    addSituationshipsHelp: "Off unless you turn it on",
    footerLeft: "Full Wrapped over break",
    download: "Download",
    share: "Share card",
    edit: "Edit answers",
    shareLink: "Share your link",
    preparing: "Preparing your card",
    imageError: "Couldn't make the image. Try again.",
    retry: "Try again",
  },
  share: {
    title: "Bring your people in",
    body: "Send this to the frosh you'd want to compare with. The more of the class that's in, the better everyone's Wrapped gets.",
    copy: "Copy link",
    copied: "Copied",
    share: "Share",
    download: "Download card",
    counter: (n: number) => `${n} ${n === 1 ? "person" : "people"} joined through your link.`,
    close: "Not now",
    shareText: "Frosh Fall Wrapped. Help get the frosh class to 500 (yes, that 500).",
  },
  goal: {
    title: "Get us to 500",
    body: "Yes, that 500. Once 500 frosh are in, we release the class distribution. Real data, not vibes. Please get the satire this time.",
    count: (n: number, target: number) => `${n.toLocaleString("en-US")} of ${target}`,
    caption: "frosh are in",
    reached: "We hit 500. Poetic, honestly. The class distribution is on its way. Please get the satire this time.",
  },
  done: {
    headline: "That's your quarter.",
    sub: "Your full Wrapped arrives over break. We'll email you.",
    viewCard: "See your card again",
    delete: "Delete my data",
  },
  deleteFlow: {
    headline: "Delete everything?",
    body: "This removes your answers, your referral link and your login email from Frosh Fall Wrapped. It can't be undone.",
    confirm: "Delete my data",
    cancel: "Keep it",
    done: "Deleted. Thanks for being part of it.",
    leave: "Done",
    error: "Couldn't delete. Try again.",
  },
};

/* ---------------------------------------------------------------- helpers */

export function questionById(id: string): Question | undefined {
  return questions.find((q) => q.id === id);
}

export const isClosed = (now = Date.now()) => now > Date.parse(dates.closesAt);
