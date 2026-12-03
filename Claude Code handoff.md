# Fall Quarter Wrapped — Claude Code handoff

Build spec for Claude Code. Export this tab as Markdown, add it to the repo, and point Claude Code at it alongside the design-language file.

## Vision and message

Fall Quarter Wrapped is a short, opt-in survey about how Stanford's first-years actually spent their first quarter — and its point is that the 500s, or any arbitrary social structure, should be something we notice and step outside of, not something that quietly picks our friends.

**The message, everywhere (site, Fizz post, card):**

- Every campus sorts itself. Who hangs out with whom, who brings whom where, which groups you'd never walk up to. We joked about it as the 500s.
- It's real and it's arbitrary, and it decides who you meet unless you notice it.
- This project makes it visible so we can get out of it — never to rank anyone.

**What it is, in two phases**

1. **Tonight: the survey.** About three minutes, mostly checkboxes and sliders. At the end, a small card of *your own* quarter: what you've tried, what you haven't. An "oh wow, this is my quarter" moment.
2. **One to two weeks into winter break: the full Wrapped.** How your quarter compares to the class, what the class looks like as a whole, and — if you opt in — the five people you're most alike with, especially people you might not know.

**Riding three things everyone already knows:** the 500s, Marriage Pact, and Spotify Wrapped.

**Principles for the build:** minimal, mobile-first, no feature or UI over-engineering. Frosh only (Class of 2030).

## Scope: tonight vs later

Tonight ships exactly five things: a landing page, an About page, login, the survey, and a small end card with a share popup. Everything else waits.

**Build tonight**

- [ ] Landing page with the message and a Start button
- [ ] About page: purpose, what happens next, privacy in plain words
- [ ] `@stanford.edu` magic-link login with a Class of 2030 attestation
- [ ] The survey, per the survey spec below
- [ ] End card: your own quarter, computed only from your answers
- [ ] Share popup with a personal referral link after the card
- [ ] Delete-my-data button
- [ ] Admin page showing response counts only

**Do not build tonight**

- The full Wrapped, class comparisons, or any aggregate display
- Match computation or match reveals (only store the opt-in)
- Spread maps, dorm unlocks, leaderboards, group codes
- Any animation or UI flourish beyond what the design file specifies

**Design the data model for later.** Store answers so the full Wrapped and matching can be computed over break without a migration (see the Later section).

## Tonight's flow

Eight steps from landing to share, one section per screen, a progress bar throughout, and every question skippable.

1. **Landing** — the message in three lines, Start, and a link to About.
2. **Login** — Stanford email magic link, then one checkbox: "I'm a first-year (Class of 2030)." If they arrived through `/r/[code]`, the referral is attached here.
3. **Your dorm** — pick your dorm, rate it 1–10.
4. **Food** — dining halls, campus cafes, non-meal-plan restaurants: tried + favorites.
5. **Places** — study spots, gyms, dorm lounges you hang out in, frats and Row houses: tried + go-tos.
6. **Classes** — departments you've taken a class in, plus a favorite.
7. **Numbers** — friend group size, people you know, people who know you, late nights, trips to SF and Palo Alto.
8. **Optional** — the 18+ section, then the match opt-in, each with its own explanation and a clear Skip.

Submit → **end card** → **share popup** → a done screen: "Your full Wrapped arrives over break. We'll email you." plus a delete-my-data link. Answers stay editable until the survey closes.

## Survey spec

Every question is a checklist or a bucketed slider — no open-ended text except a short "Other" on place lists — and every question can be skipped.

**Checklist questions** (tap a row = tried; tap its star = favorite)

| Question | Favorites allowed | "Other" option |
| --- | --- | --- |
| Your dorm (single pick) + how much you like it, 1–10 | — | No |
| Dining halls you've eaten at | Up to 2 | Yes |
| Campus cafes you've been to | Up to 2 | Yes |
| Restaurants off the meal plan, on campus and nearby | Up to 3 | Yes |
| Study spots you've used | Up to 2 | Yes |
| Gyms and rec spaces you've used | 1 | Yes |
| Dorm lounges you hang out in, including other dorms | — | No |
| Frats and Row houses you've been to | Up to 2 | No |
| Departments you've taken a class in | 1 | No |

**Number questions** (a slider that snaps to buckets)

| Question | Buckets |
| --- | --- |
| How big is your core friend group? | 1–2 · 3–4 · 5–6 · 7–10 · 10+ |
| How many people here do you feel you actually know? | Under 25 · 25–50 · 50–100 · 100–250 · 250+ |
| How many people here do you think know of you? | Under 25 · 25–50 · 50–100 · 100–250 · 250+ · No idea |
| Nights you stayed up past 1am this quarter | 0 · 1–5 · 6–15 · 16–30 · Most nights |
| Usual bedtime on a school night | Before 11 · 11–12 · 12–1 · 1–2 · After 2 |
| Trips to SF this quarter | 0 · 1 · 2–3 · 4–6 · 7+ |
| Trips to Palo Alto this quarter | 0 · 1–2 · 3–5 · 6–10 · 10+ |

**Input rules**

- Long lists (restaurants, departments) get a search box at the top.
- "Other" is a short text field, 40 characters max, labeled "places only — no names of people."
- Buckets, not exact numbers: easier to answer, and safer to store.
- All copy, options, and buckets live in one config file, so Thomas can edit them without touching code.

## Option lists to research

Claude Code researches every list from official Stanford sources, writes them to one config file, and cites each — Thomas then adds and cuts before launch. Never invent a place.

**Deliverables**

- `config/options.json` — one array per category; each option has `id`, `label`, and a short `cardLabel`.
- `RESEARCH.md` — for each category, the source URLs used, the date checked, and a flag on anything uncertain (closed, renamed, seasonal, grad-only).

**Categories and where to look**

| Category                      | Where to look                                                                                              | Notes                                                    |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dorms (your dorm)             | Stanford R&DE housing and ResEd pages for 2026–27 first-year residences                                    | Frosh houses only                                        |
| Dining halls                  | R&DE Dining                                                                                                | Meal-plan halls open to undergrads this fall             |
| Campus cafes                  | R&DE cafes, Stanford maps                                                                                  | Include each Coupa location separately                   |
| Restaurants off the meal plan | On-campus retail, plus places students go on University Ave, Town & Country, Stanford Shopping Center      | Cap around 40; Thomas will prune                         |
| Study spots                   | Stanford Libraries locations, plus common non-library spots (engineering buildings, student union lounges) | Libraries listed individually                            |
| Gyms and rec                  | Stanford Recreation & Wellness facilities                                                                  | Include outdoor fields only if commonly used to work out |
| Dorm lounges                  | Same residence list as dorms, plus upperclass houses frosh visit                                           | Lounge = the house's name                                |
| Frats and Row houses          | Stanford Fraternity & Sorority Life organization list, Row house list                                      | Flag housed vs unhoused                                  |
| Departments                   | ExploreCourses subjects for 2026–27                                                                        | Friendly names, grouped by school, searchable            |
|                               |                                                                                                            |                                                          |

## Sensitive questions

Three opt-in pieces need special handling.

**1. The 18+ section** (sleepovers, hookups, situationships)

- Shown only after the person checks "I'm 18 or older." Some first-years are 17, so this gate is required, not optional.
- Fully skippable, bucketed, stored in its own table, and covered by delete-my-data.
- Never shown on the card unless the person turns it on, never used for matching, and only ever reported as class-wide totals.

| Question | Buckets |
| --- | --- |
| Situationships this quarter | 0 · 1 · 2 · 3+ |
| Nights you slept over at someones.. | 0 · 1 · 2 · 3+ |

**2. Gender — recommendation: skip tonight.** Nothing in the current plan uses it. If you add it later: your own only, optional, with "prefer not to say," totals only, never used for matching.

**3. Match opt-in** — off by default, with this disclosure shown right beside the checkbox:

> If you opt in, you'll see up to five opted-in frosh you're most alike with, and each of them will see you too. A match shows a first name, a dorm, and the things you have in common — like a go-to study spot. It never shows your numbers, your 18+ answers, or anything you don't share.

## End-of-survey card

One small card of the person's own quarter — what they tried, what they haven't — computed only from their answers and the option lists, so it works for the very first respondent.

**On the card**

- Title: "Your fall quarter" with the Fall Quarter Wrapped name.
- One line per category, for example: "Dining halls: 6 of 9 · favorite Arrillaga."
- "Never been": up to three untried places across categories, picked in a stable order per person.
- One numbers line, for example: "12 nights past 1am · 3 trips to SF."
- Footer: the site URL and "Full Wrapped over break."

**Rules**

- No comparisons to anyone else; the class doesn't exist yet in tonight's build.
- 18+ answers stay off the card unless the person turns them on.
- Show it on screen, with Download (1080×1920 PNG) and Share buttons. No slides, no animation.

## Share popup and referrals

Right after the card, a popup hands the person their own link — the referrals quietly record who brought whom in, which becomes the network data for the full Wrapped.

**The popup**

- Copy: "Send this to the frosh you'd want to compare with. The more of the class that's in, the better everyone's Wrapped gets."
- Buttons: Copy link, Share (the phone's share sheet), Download card.
- A small counter: "N people joined through your link." No rankings, no comparisons to other people's links.

**Mechanics**

- Each participant gets a short random `referral_code`; the link is `/r/[code]`.
- Opening it stores the code in a cookie for 7 days, then redirects to the landing page.
- On first login, store `referred_by_code` once; it never changes afterward.
- Referral data is never shown to anyone as who-referred-whom — only each person's own count.

## Landing and About copy

Draft copy in Thomas's voice; keep the landing to what fits on one phone screen.

**Landing**

> **Fall Quarter Wrapped**
>
> Every campus sorts itself. We called it the 500s. It's arbitrary — and it decides who you meet unless you notice it.
>
> Three minutes on how you actually spent your first quarter. Get your card now; your full Wrapped arrives over break.
>
> &#91;Start\] · About
>
> Frosh only · Opt-in · No rankings, ever

**About**

> **Why this exists.** In November my friends and I joked that each Stanford class quietly sorts into 500-person social groups. A lot of you told me what you thought of that — fair. The part I actually believe: the sorting is real, it's arbitrary, and it shapes who we become friends with before we've even talked. This is an attempt to make it visible so we can step outside it.
>
> **What happens next.** Tonight you answer the survey and get a card of your own quarter. One to two weeks into winter break, everyone gets their full Wrapped: how your quarter compares to the class, what the class looks like as a whole, and — if you opt in — the five frosh you're most alike with but might not know.
>
> **What we'll never do.** Rank anyone. Show anyone your individual answers. Use your 18+ answers for anything except class-wide totals. Sell or share your data.
>
> **Your data.** Stanford login only. Answers stored apart from your email. No class stat is shown unless at least 25 people are behind it. Delete everything anytime; raw answers are deleted at the end of winter quarter.
>
> **Who made this.** Thomas Wang '30 and friends. Not affiliated with Stanford, Marriage Pact, or Spotify.

## Data and privacy rules

These are requirements, not suggestions — a leak of this dataset is the one outcome that would sink the project and Thomas with it.

1. **Stanford email only**, via magic link, enforced server-side. No passwords.
2. **No question asks for another person's name or identity.** "Other" fields accept places only.
3. **Identity split from answers:** email stays in auth; `participants` uses a random `pid`; answers are keyed to `pid`; 18+ answers live in their own table.
4. **Row-level security on every table:** a user can read and write only their own rows.
5. **No endpoint returns another participant's data** — tonight, none at all.
6. **Minimum group of 25** behind any aggregate shown later, class-wide or by dorm.
7. **Referrals:** each person sees only their own count. Who-referred-whom is never displayed.
8. **Admin access:** Thomas plus at most one named person. The service key never goes in the repo; the admin page shows counts only.
9. **Delete-my-data** removes every row tied to the user and clears any `referred_by_code` that points to them.
10. **Raw answers deleted at the end of winter quarter** (exact date set before launch); only aggregates are kept.
11. **Collect nothing else:** no contacts, no location, no third-party trackers.
12. **The About page states these rules** in plain words, and the code must match it.

## Tech stack, routes, data model

Next.js on Supabase, deployed to Vercel — unless the design-language file says otherwise, in which case follow it.

**Stack**

- Next.js (App Router) + TypeScript + Tailwind
- Supabase: Postgres, magic-link auth, row-level security, an auth hook that rejects non-`@stanford.edu` emails
- Vercel hosting; the card PNG rendered with `@vercel/og`

**Routes**

- `/` landing · `/about` · `/r/[code]` referral redirect
- `/login` and `/auth/callback`
- `/survey` — one step per section
- `/card` — the end card, then the share popup
- `/admin` — counts only, email allowlist
- `/api/card` — the PNG · `/api/delete` — delete-my-data

**Data model**

| Table | Fields | Readable by |
| --- | --- | --- |
| `participants` | random `pid`, `user_id`, `class_attested_at`, `is_18_plus`, `referral_code`, `referred_by_code`, `match_opt_in`, `created_at` | Owner only |
| `responses` | `pid`, `answers` (jsonb), `config_version`, `submitted_at`, `updated_at` | Owner only |
| `responses_18` | `pid`, `answers` (jsonb), `show_on_card` | Owner only |

**Storage conventions**

- Store option `id`s, never labels, so renaming a place doesn't break old answers.
- Checklist answers as `{ category: { tried: [ids], favorites: [ids], other: "text" } }`; numbers as bucket ids.
- Stamp every response with the `config_version` it was answered against.
- Questions, buckets, and copy live in `config/survey.ts`; places live in `config/options.json`.

**Env vars:** `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server only), `ADMIN_EMAILS`.

## Later: the full Wrapped (design for it, don't build it)

Released one to two weeks into winter break; tonight's data model must support all of it without a migration.

**You vs. the class**

- For each category: what share of the class tried each place you tried.
- "Rare picks": places under 10% of the class tried that you did.
- "Missing classics": places over 70% tried that you never have.
- Your numbers placed on the class distribution, including the perception gap — how many people the class thinks know them, versus how many they say they know.

**The class as a whole** (each stat needs at least 25 people behind it)

- Most- and least-tried places, and the class favorites in each category.
- Dorm ratings by dorm.
- Late nights, bedtimes, SF and Palo Alto trips, friend-group sizes.
- 18+ answers as class-wide totals only.
- The 500s, tested: the shape of how the survey spread through referrals, aggregate only.

**Matches** (opt-in only)

- Up to five most-alike opted-in frosh, weighted toward people outside your dorm and far from you in the referral chain — the "uncanny similarities with people you might not know."
- Visibility is symmetric: if you see them, they see you.
- Built from places, favorites, and number answers; never from 18+ answers.
- A match shows a first name, dorm, and your top shared items.

**Matching sketch:** a vector per person from tried and favorite places (favorites weighted higher) plus bucket answers; cosine similarity; a penalty for the same dorm and for being within two referral hops; then pick pairs so each person has at most five and every pair is visible both ways.

**Delivery:** an email when it's ready, a short Wrapped page, and shareable cards.

## Design

Follow Thomas's design-language Markdown file in the repo for type, color, spacing, and components; where it's silent, choose the plainest option rather than inventing a style.

- **UI/UX inspirations** will be added separately by Thomas — wait for them before styling anything beyond the design file.
- **Minimal by default:** mobile-first, one section per screen, large tap targets, Skip always visible, simple transitions only, no illustrations.
- **No pressure patterns:** sharing is never required to see your card, and opt-ins are off by default.
- **No borrowed branding:** no Stanford marks, nothing that resembles Spotify Wrapped's visual identity.
- **Accessible basics:** readable at default font sizes, labeled inputs, and color never the only signal.

## Acceptance criteria

Claude Code checks each of these before calling tonight done, and reports which pass.

- [ ] A non-`@stanford.edu` email cannot sign in, even by calling the API directly.
- [ ] The full survey can be finished in about three minutes on a phone, on iOS Safari and Android Chrome.
- [ ] Every question can be skipped, and the survey still submits.
- [ ] The 18+ section never appears unless "I'm 18 or older" is checked.
- [ ] No question or "Other" field invites a person's name.
- [ ] The end card renders from the person's own answers alone, on screen and as a downloadable PNG.
- [ ] The share popup appears after the card, and the referral link records `referred_by_code` exactly once.
- [ ] No endpoint returns another participant's data.
- [ ] Delete-my-data removes every row tied to the user.
- [ ] All copy, options, and buckets load from `config/`, and changing them needs no code change.
- [ ] `RESEARCH.md` lists a source for every option list.

## Fizz post

The 500s, then Marriage Pact, then Spotify Wrapped — and the message last, so it's the thing people leave with.

**Long version**

> first the 500s. then marriage pact. now everyone's posting their spotify wrapped.
>
> so: fall quarter wrapped. 3 minutes on how you actually spent your first quarter — dining halls, study spots, late nights, all of it. you get your card tonight. everyone's full wrapped drops over break: how your quarter compares to the class, and (if you opt in) the frosh you're weirdly similar to but have never met.
>
> the point isn't to rank anyone. the 500s are real and they're arbitrary — this is about seeing them so we stop letting them pick our friends. frosh only, opt-in.

**Short version**

> 500s guy here. you did marriage pact. you posted your spotify wrapped. now do fall quarter wrapped — 3 minutes, your quarter in one card tonight, the whole class's over break. the point: notice the 500s so you can get out of them.

## Open questions for Thomas

Eight calls to make before Claude Code starts; type yours in the last column.

| Question | Suggested | Your pick |
| --- | --- | --- |
| When does the survey close? | End of finals week |  |
| When does the full Wrapped drop? | About one week after finals |  |
| When are raw answers deleted? | Last day of winter quarter |  |
| Keep the 18+ section, or part of it? | Keep sleepovers and situationships; cut hookups if it feels like too much |  |
| Gender question? | Skip for now |  |
| Domain | A Vercel subdomain tonight |  |
| Second admin | One named friend, or nobody |  |
| Contact email on the About page | A new address just for this |  |
