# Frosh Fall Wrapped: design system

Visual reference: the black-and-pink/red stepped-extrusion screens from Wrapped 2024, plus Wrapped 2026's interaction patterns: white pill actions, one focal element per screen. We borrow the language only. There's no Spotify logo, font, green or name anywhere.

Check every new screen against this file. If something isn't here, it doesn't ship.

## Color: two hues, black and white

| Token | Value | Means |
|---|---|---|
| `bg` | `#000000` | Story canvas |
| `page` | `#0D0D0D` | Around the 9:16 frame on desktop; sheet background |
| `fg` | `#FFFFFF` | Text, primary buttons |
| `fg-2` | white 72% | Secondary text (≥ 4.5:1 on black) |
| `line` | white 24% | Rules, empty tracks, rings |
| `surface` | white 12% | Inputs, icon buttons |
| `red` | `#E81808` | **Tried / selected**: check discs, slider fill, progress toward 500 |
| `pink` | `#F858C8` | **Favorite** (filled star); the light end of shapes |

- **Shape gradient:** pink → red → `#1A0000` → black. It's the only gradient, used only on shapes.
- **Never color alone:** a check or star always changes shape too.
- **None of these:** other hues, glows or shadows.
- **The one exception:** Google's multicolor "G" on the sign-in button, which Google's branding rules require.

## Type: Figtree only

Self-hosted (`src/fonts`, OFL). The same files feed the PNG card.

| Token | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| `display` | 80 / 0.95 | 800 | −0.04em | Slider number, card hero |
| `display-sm` | 56 / 1.0 | 800 | −0.035em | Landing title, long slider labels |
| `h1` | 32 / 1.1 | 800 | −0.03em | One per screen |
| `h2` | 24 / 1.15 | 800 | −0.02em | Sheets, admin sections |
| `title` | 17 / 1.3 | 700 | 0 | Rows, buttons |
| `body` | 15 / 1.45 | 400 | 0 | Supporting lines |
| `caption` | 13 / 1.4 | 500 | 0 | Counters, notes (`fg-2`) |
| `micro` | 11 / 1.2 | 800 | +0.06em, uppercase | Eyebrows, group headers, card footer |

Numbers use `.tabular`.

## Space, radii, layout

- **Spacing:** a 4-pt rhythm, only 4, 8, 12, 16, 24, 32, 48 and 64.
- **Gutters:** chrome (progress, top bar, footer) uses `px-4`; content uses `px-6`.
- **Radii:** two of them. `full` for buttons, inputs, search and icon buttons; `frame` (16) for the story frame and sheets. Nothing else is rounded.
- **Story frame:** full-bleed `100dvh` on phones. At ≥ 640px it's a centered 9:16 frame on `page`.
- **Alignment:**
  - List screens are left-aligned. The headline is fixed and the list scrolls between header and footer.
  - Slider and statement screens are centered in the clear band between the shapes.

## Components

- **Primary button:** white pill, black `title`, 52 tall. While loading it shows three pulsing dots, never a spinner.
- **Secondary button:** text only.
- **Icon button:** a 44px `surface` circle.
- **Icons:** `Icon.tsx` only, on a 24 grid with a 2px round stroke. No icon library and no emoji.
- **Check disc:** an empty ring that becomes a red disc with a check.
- **Star:** an outline that becomes filled pink. It sits in its own 44px target.
- **Progress:** one 3px segment per section (four), filling by question.
- **Sheet:** a native `<dialog>` that rises from the bottom, on a `page` background with a 1px top `line`.
- **Choice pills:** stacked full-width outline pills with a check disc; picking one auto-advances.
- **Slider:** 4px track with a red fill and a 28px white thumb. The big number sits above it, and a tap counts as an answer.

## Graphic: StepShapes

Stepped, stacked slices with the shape gradient, generated from a seed (`src/lib/shapes.ts`). Each section gets its own variant so screens don't blend together.

| Section (in survey order) | Variant |
|---|---|
| Friends | rise; its steps climb with the bucket you pick |
| Going out | arch |
| Campus | diagonal |
| Wrap-up | corner, flipped |

Usage rules:
- List screens dim the shapes to 30% so text stays readable. Slider screens use full strength.
- The landing and link-preview image use the extruded **"500"** in Figtree 900.
- The card uses an arch from the top edge.

## Charts (/admin only)

`DistributionChart.tsx` is Satori-safe like the card, so `/admin` and the dev slide PNG (`/dev/chart-image`) share it.

- **Form:** horizontal bars for categories, columns for ordered scales (sliders, the 1–10 rating).
- **Marks:** square bars, 16 thick (columns 24 wide) from a 1px `line` baseline. The longest bar sets the scale and reaches 80%, leaving room for its value.
- **Color:** `red` = picked. `pink` = starred as favorite, drawn first in the same bar with a 2px gap, and the chart gets a legend. Answers off the list (none, something else, no idea) use `line`.
- **Labels:** one percentage at each bar's tip, in white. Exact counts are in the hover title. Every chart states how many answered and what the percentage is of.
- **Privacy:** aggregates of completers only. Labels come from config, so typed text never appears.

## Motion

- **Entrances only:** a screen fades in and rises 16px (240ms); shapes slide in 24px from their edge (400ms, `cubic-bezier(.2,.8,.2,1)`).
- **No loops,** except the loading dots and skeletons.
- **Reduced motion:** `prefers-reduced-motion` turns every animation into a cut.

## Copy

- **Where it lives:** all of it is in `config/survey.ts`.
- **Tone:** warm and self-aware. Lead with the message: every campus sorts itself, it's arbitrary, notice it and step outside it, never rank anyone.
- **Promises:** privacy and no-ranking promises are stated plainly, never as jokes, and the code must keep them.
- **Format:** sentence case. Errors say what happened and what to do. Saving shows errors only; there's no "Saved" toast.

## The card (1080 × 1920)

- **Rendering:** `CardLayout.tsx` uses flexbox and inline styles only (Satori-safe). The page scales it live, and `/api/card` renders the PNG from the same component.
- **Content, top to bottom:**
  - Eyebrow, then the hero: your quarter rating ("8 out of 10, my fall quarter"), or places tried if you skipped it.
  - Up to 6 rows, three across, in survey order: friend group formed, met them through, traditions, frats, dorm, dining halls.
  - "Never been" (2 dining halls, seeded per person), then the numbers line.
  - Optional "Friends" line (friend numbers, situationships), shown only when the person turns it on under the card. Both are off by default, and the line takes the place of "Never been".
  - Footer: "Full Wrapped soon" and the site host.
- **Rules:** only your own answers. No comparisons with anyone. Sensitive questions only reach the card through the person's own toggle, never through config.
