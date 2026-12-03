# RESEARCH.md: option-list sources and flags

This file records where every option in the survey's place and department lists came from, what the editorial pass changed, and what is still uncertain.

- **Researched:** 2026-12-02. Every source below was checked that day. Nothing was added from memory.
- **Source of truth:** `config/options.json`. The app reads it directly (`src/lib/options.ts`). Editing a label or removing an item there needs no code change. The only hard-coded ids are sample data in the dev preview card (`src/app/dev/card/PreviewCard.tsx`).
- **Keep ids stable once the survey is live.** Answers store ids, so renaming an id orphans every answer that used it. Change the `label` instead.
- **Search** matches `label`, `cardLabel`, `code` and `group` only. A nickname that is in none of those can't be found.
- **Keep every `dorms` id in `lounges`.** The lounges question pre-checks the respondent's dorm only if that id also exists in `lounges`.

| List | Shipped | In research notes |
|---|---|---|
| dorms | 25 | 25 |
| lounges | 47 | 47 |
| greekRow | 6 | 49 |
| diningHalls | 8 | 8 |
| lateNight | 4 | 4 |
| cafes | 12 | 12 |
| restaurants | 16 | 26 |
| studySpots | 27 | 30 |
| gyms | 11 | 13 |
| departments | 38 | 166 (of 254 codes) |

> **Update 2026-12-03 (survey rework):** Study spots, late night, departments and lounges were cut. Cafes and restaurants were merged into one 16-item `eatElsewhere` list (dropped: Coupa Huang, TA Café GSB, CoHo Alumni Center, Med Café, Decadence Mini Market, Subway, Wetzel's, Zaida's, Ray's Grill, EVGR Pub, Market at Munger, Arbuckle). New `traditions` list: Band Run (NSO), Mausoleum Party, Gaieties, Big Game (all fall, per Stanford OSE / Stanford Report) and fountain hopping. Full Moon on the Quad was left out because it is held in spring. Sections below for cut lists are kept for reference only.

## Prune before launch

1. **Restaurants (16) and cafes (12):** Thomas said he'll cut these himself. He has already cut restaurants to on-campus only. The weakest remaining candidates in the notes:
   - not meal spots: `decadence-mini-market`, `market-at-munger`
   - 21+ for drinks and in the grad area: `evgr-pub`
   - GSB weekday lunch only: `arbuckle`
   - rarely visited by first-years: `med-cafe`
   - may have closed: `coupa-huang`
2. **Upperclass lounges (22):** keep them, since first-years visit, or trim. At minimum, consider `duan`: it is shared with grad students, far out in Escondido Village, and the chart lists its space count as "TBD".
3. **Weak study spots:**
   - weakly sourced: `y2e2` (only a 2014 Daily quote) and `wallenberg-hall` (only a negative 2018 Stanford Review)
   - restricted access: `robert-crown-law-library` (locked during Law reading and exam periods) and `gsb-business-library` (library hours only)
   - far away: `lane-medical-library`
4. **Niche gyms:**
   - `roble-gym` is not a Rec facility (it is dance studios)
   - `red-barn` is equestrian
   - `cobb-track-angell-field` public hours are unverified
   - also relabel `acsr`: "Arrillaga Sports Center" is easy to confuse with the varsity Arrillaga Family Sports Center, which the notes excluded
5. **Cross-list duplicates:** `the-axe-and-palm` is in both `lateNight` and `restaurants`, and `on-call-cafe` is in both `lateNight` and `cafes`. Keep both copies or drop one.
6. **Late Night at Lakeside status:** `late-night-lakeside` is open according to R&DE's Dec 2026 schedule, but a stale third-party tracker says "Closed indefinitely". `lateNight` has only 4 options and no write-in, so a dead option matters more here.

---

## dorms

**Shipped: 25.** These are 15 all-frosh houses and 10 four-class houses where first-years can live. There is one entry per house, and each is grouped by complex (Wilbur Hall, Stern Hall, and so on). Neighborhood names are not used, because ResEd ended the neighborhood system in 2025-26.

**Sources**
- [R&DE 2026-27 Undergraduate Housing Chart (PDF, Feb 23, 2026)](https://rde.stanford.edu/sites/default/files/2026-02/2026-27_UG_Housing_Chart.pdf): every population label (Frosh, 4-Class, Upperclass). Garbled PDF text was read as Castaño, Schiff, Norcliffe and Mayfield, and the R&DE and ResEd pages confirm those spellings.
- [R&DE Undergraduate Housing Assignments](https://rde.stanford.edu/studenthousing/Undergraduate-Housing-Assignments): 2026-27 residence list.
- R&DE complex pages:
  - [Branner](https://rde.stanford.edu/studenthousing/branner-hall)
  - [Crothers](https://rde.stanford.edu/studenthousing/crothers-hall)
  - [Florence Moore](https://rde.stanford.edu/studenthousing/florence-moore-hall)
  - [Gerhard Casper Quad](https://rde.stanford.edu/studenthousing/gerhard-casper-quad)
  - [Governor's Corner](https://rde.stanford.edu/studenthousing/governor%E2%80%99s-corner-%E2%80%93-sterling-quad)
  - [Lagunita Court](https://rde.stanford.edu/studenthousing/lagunita-court)
  - [Stern](https://rde.stanford.edu/studenthousing/stern-hall)
  - [Wilbur](https://rde.stanford.edu/studenthousing/wilbur-hall)
- [R&DE self-operated houses](https://rde.stanford.edu/studenthousing/self-operated-houses): Muwekma-Tah-Ruk as a self-op theme house.
- [ResEd Houses index](https://resed.stanford.edu/neighborhoods): houses grouped by complex.
- [ResEd Larkin](https://resed.stanford.edu/houses/stern-hall-houses/larkin), [ResEd East FloMo / SLE](https://resed.stanford.edu/houses/florence-moore-houses/flomo-east-alondra-cardenal-and-faisan-sle), [ResEd West Lag](https://resed.stanford.edu/houses/lagunita-court-houses/west-lag).
- Context:
  - [Daily: neighborhoods discontinued (Aug 2025)](https://stanforddaily.com/2025/08/14/resed-discontinues-neighborhood-system/)
  - [Daily: 2026-27 process without neighborhoods (Mar 2026)](https://stanforddaily.com/2026/03/03/oae-rules-block-roommate-groups/)
  - [Daily: FroSoCo discontinued (2021)](https://stanforddaily.com/2021/04/20/outdoor-house-loses-appeal-for-denied-theme-housing-haus-mitt-and-frosoco-also-discontinued-under-resx/)

**Editorial pass**
- No changes. The items, labels and groups are the same as in the research list.
- Discrepancy: the notes give Robinson and Schiff's complex as "Governor's Corner (Sterling Quad)", while `options.json` uses "Governor's Corner" for every GovCo entry.

**Flags for Thomas to decide**
- **4-class, not frosh-only:** `cardenal`, `potter`, `ujamaa`, `burbank`, `casa-zapata`, `sally-ride`, `junipero`, `okada`, `otero`, `muwekma-tah-ruk`. No source gives their frosh share, except SLE (`cardenal`), where "most participants are frosh". Theme houses fill by pre-assignment. Keep them, because otherwise first-years living there have no answer.
- `muwekma-tah-ruk`: a Row self-op theme house that is also 4-class. It appears in `dorms` and `lounges` under the same id. It was also in `greekRow` until Thomas cut that list to six frats.
- `schiff`: all-frosh "except for one floor of Schiff for 2026-27".
- `alondra`: all-frosh with the SLE theme. The sources don't say whether every resident is in SLE.
- `west-lagunita`: residents may name the sub-house instead. The label includes "(Eucalipto & Granada)", so search finds both.
- `sally-ride`: ResEd's description text places it in Wilbur, but its navigation, R&DE and the chart all say Stern. Stern is used.
- **Not included:** FroSoCo (discontinued in 2021); Roble and Toyon (Upperclass, so they are in `lounges`); Kimball ("Upperclass and Transfer", in `lounges`).

---

## lounges

**Shipped: 47.** These are all 25 `dorms` entries under the same ids, plus 22 upperclass residences. Row houses are not included; the research put them in `greekRow`, which Thomas has since cut to six frats.

**Sources**
- [R&DE 2026-27 Undergraduate Housing Chart (PDF)](https://rde.stanford.edu/sites/default/files/2026-02/2026-27_UG_Housing_Chart.pdf): the population label for every entry.
- Upperclass labels per house, from the R&DE complex pages:
  - [Crothers](https://rde.stanford.edu/studenthousing/crothers-hall)
  - [Florence Moore](https://rde.stanford.edu/studenthousing/florence-moore-hall)
  - [Gerhard Casper Quad](https://rde.stanford.edu/studenthousing/gerhard-casper-quad)
  - [Governor's Corner](https://rde.stanford.edu/studenthousing/governor%E2%80%99s-corner-%E2%80%93-sterling-quad)
  - [Lagunita Court](https://rde.stanford.edu/studenthousing/lagunita-court)
  - [Stern](https://rde.stanford.edu/studenthousing/stern-hall)
  - [Wilbur](https://rde.stanford.edu/studenthousing/wilbur-hall)
- [R&DE Roble Hall](https://rde.stanford.edu/studenthousing/roble-hall): "Upperclass".
- [R&DE Toyon Hall](https://rde.stanford.edu/studenthousing/toyon-hall): "Upperclass". The main lounge holds 500+.
- [R&DE Mirrielees](https://rde.stanford.edu/studenthousing/mirrielees-house): upperclass apartments with a "Mirrielees Common Area".
- [R&DE EVGR undergraduates](https://rde.stanford.edu/studenthousing/new-EVGR-undergraduates): Duan has undergrads on the lower floors and grads on the upper floors, and it has a student lounge and a game room.
- [ResEd Houses index](https://resed.stanford.edu/neighborhoods): confirms the house names (Treat, Suites, Meier/Naranja, Norcliffe/Adelfa).

**Editorial pass**
- No changes.
- Discrepancy: the notes say Row houses aren't repeated in `lounges`, but `muwekma-tah-ruk` is there (group "The Row"), because all 25 dorm ids are copied in. Leave it there, so the prefill works for its residents.

**Flags for Thomas to decide**
- **Upperclass, so first-years only visit:** `crothers-memorial`, `faisan`, `gavilan`, `loro`, `paloma`, `kimball`, `ng`, `adams`, `treat`, `murray`, `yost`, `govco-suites`, `adelfa`, `meier`, `naranja`, `norcliffe`, `roble`, `toyon`, `twain`, `trancos`, `mirrielees`, `duan`.
- `duan`: shared with graduate students, far out in Escondido Village (EVGR-A), and the chart lists its space count as "TBD". Drop it if the list should stay tight.
- `mirrielees`: apartment-style. Its common area is not a classic lounge, and the R&DE page never says "lounge".
- `kimball`: "Upperclass and Transfer".
- `treat`: labelled "EAST (Treat)" as the chart has it. ResEd and R&DE say "Treat", and search matches both.
- `govco-suites`: the four Suites houses (Anderson, Griffin, Jenkins, Marx) are one entry because the chart lists them as one row. Split it if students name the individual houses.
- `meier` / `naranja` and `norcliffe` / `adelfa`: ResEd pairs them, but the chart lists them separately, so they are separate entries.
- **Lounges not verified house by house:** only Toyon, Duan and Mirrielees were checked for lounge or common-space wording.

---

## greekRow

**Shipped: 6.** These are six fraternities: `kappa-alpha-order` (KA), `sigma-nu` (SNu), `sigma-phi-epsilon` (SigEp), `kappa-sigma` (KSig), `phi-kappa-psi` (Phi Psi) and `sigma-chi` (Sig Chi). The question is "Which frats have you been to?", and it has a "Something else?" free-text field.

**Sources**
- [R&DE Greek Houses](https://rde.stanford.edu/studenthousing/greek-houses): the 2026-27 house tables. All six fraternities are housed:
  - Kappa Alpha at 664 Lomita
  - Kappa Sigma at 1035 Campus Drive
  - Phi Kappa Psi at 592 Mayfield
  - Sigma Chi at 550 Lasuen
  - Sigma Nu at 557 Mayfield
  - Sigma Phi Epsilon at 1047 Campus Drive
- [R&DE 2026-27 Undergraduate Housing Chart (PDF)](https://rde.stanford.edu/sites/default/files/2026-02/2026-27_UG_Housing_Chart.pdf): the Row Houses table.
- [ResEd Row houses](https://resed.stanford.edu/houses/row-houses): the Sigma Chi move to 550 Lasuen.
- [FSL Our Community](https://fsl.stanford.edu/our-community) and [FSL How to Join](https://fsl.stanford.edu/how-join): the chapter roster and the older housed/unhoused data.
- [Daily: Sigma Chi returns to 550 (Jan 2026)](https://stanforddaily.com/2026/01/08/sigma-chi-returns-to-550-terra-and-synergy-combine/) (context).

**Editorial pass**
- Thomas cut the list from 49 to these six. All six are among the 11 chapters R&DE lists as housed in 2026-27. Everything else was removed:
  - the 5 housed sororities
  - the 24 non-Greek Row houses (co-ops, self-ops, and the theme houses, including `muwekma-tah-ruk`)
  - the 14 unhoused chapters
- Thomas relabelled each one with the name students use. The labels are now KA, SNu, SigEp, KSig, Phi Psi and Sig Chi, where the research used the full chapter names.

**Flags for Thomas to decide**
- **Labels are not sourced:** the notes call "SigEp" and "Phi Psi" common usage but cite no source for them. "KA", "SNu", "KSig" and "Sig Chi" are Thomas's own names and are not in the notes. The full chapter names are no longer in any label.
- `kappa-alpha-order`: the FSL dashboard says KA was "housed in 2024-25 but is unhoused now". R&DE's 2026-27 page and the chart both list it at 664 Lomita, so it is treated as housed. The FSL page is likely stale.
- `sigma-chi`: FSL says unhoused, but for 2026-27 it is housed at 550 Lasuen (R&DE, ResEd and the Daily).

---

## diningHalls

**Shipped: 8.** Arrillaga, Branner, FloMo, Gerhard Casper, Lakeside, Ricker, Stern, Wilbur.

**Sources**
- [R&DE Dining Locations & Hours](https://rde.stanford.edu/dining-hospitality/dining-locations-hours): fall hours for all 8 halls, plus the Row, Co-op and Suites dining that is "not open to the public".
- [R&DE Winter Break Schedule (PDF, Dec 2026)](https://rde.stanford.edu/sites/default/files/2026-12/SDHA%202026%20Dining%20%26%20Retail%20Winter%20Break%20Schedules.pdf): closure and reopening dates for the same 8 halls. This is the most current source.
- [R&DE dining hall menus](https://rdeapps.stanford.edu/dininghallmenu/): the 8 halls plus "EVGR Dining".
- [R&DE meal plans](https://rde.stanford.edu/dining-hospitality/dining-hall-meal-plans): the 2026-27 plans work at "any open dining hall". Fall quarter runs Sept 18 to Dec 11, 2026.

**Editorial pass**
- Short labels: "Arrillaga Family Dining Commons" became "Arrillaga", "Florence Moore Dining (FloMo)" became "FloMo", "Gerhard Casper Dining Commons" became "Gerhard Casper", and "X Dining" became "X". The `gerhard-casper` card reads "Casper".

**Flags for Thomas to decide**
- `branner`: the allergen-friendly hall. Weekday lunch and dinner only, with no breakfast or weekend hours listed.
- `gerhard-casper`: weekday lunch and dinner only, with no breakfast or weekends listed.
- `florence-moore`: labelled "FloMo", the nickname R&DE also uses. The official name, "Florence Moore Dining", is no longer in the label or the card, so a search for "Florence" finds nothing.
- **EVGR Dining (not included):** it still appears in the menu app, but not on the fall hours page or the Dec 2026 PDF. Its fall 2026 operation couldn't be verified. Adding it would need a new id.
- **Not included (not open to all undergrads):** Suites Dining, Yost/Murray/EAST, Row self-op houses and co-ops.

---

## lateNight

**Shipped: 4.** Arrillaga Nights, Late Night at Lakeside, TAP, On Call Café. The question has no write-in.

**Sources**
- [R&DE Dining Locations & Hours](https://rde.stanford.edu/dining-hospitality/dining-locations-hours): fall late-night hours.
  - Arrillaga Nights: Tue–Sat, 9 PM–2 AM.
  - Late Night Kitchen at Lakeside: Sun–Thu, 9:30 PM–2 AM.
  - TAP: weekdays 11 AM–2 AM, weekends 5 PM–2 AM.
- [R&DE Winter Break Schedule (PDF, Dec 2026)](https://rde.stanford.edu/sites/default/files/2026-12/SDHA%202026%20Dining%20%26%20Retail%20Winter%20Break%20Schedules.pdf): last service is after Dec 8 for Arrillaga Nights and after Dec 10 for Lakeside and TAP.
- [R&DE Cardinal Eats](https://rde.stanford.edu/dining-hospitality/cardinal-eats): the ordering app lists all three R&DE spots.
- [On Call Café](https://www.oncall.cafe/): student-run, Mon–Thu 7:30–11:30 PM.
- [Approaching Stanford: cafés on campus (Jul 2026)](https://approaching.stanford.edu/opportunities/cafes-campus): OnCall at Old Union.

**Editorial pass**
- `late-night-lakeside` was relabelled "Late Night at Lakeside", the Winter Break PDF's wording. Discrepancy: the notes say the list used the hours-page name, "Late Night Kitchen at Lakeside", which Cardinal Eats also uses. A search for "Kitchen" no longer matches.
- `the-axe-and-palm` is "TAP (The Axe & Palm)". `arrillaga-nights` and `on-call-cafe` lost their parentheticals.

**Flags for Thomas to decide**
- `late-night-lakeside`: a third-party tracker ([open.stanf.org](https://open.stanf.org/)) says "Closed indefinitely". That tracker is stale (it still lists Round Table, which closed Sept 2026), and R&DE's Dec 2026 PDF has it running until Dec 10, so it is treated as open. Closing times may vary.
- `arrillaga-nights`: Tue–Sat only, and it ended for the quarter after Dec 8, before the others.
- `the-axe-and-palm`: also in `restaurants` under the same id. Keep both or drop one.
- `on-call-cafe`: student-run (ASSU), not R&DE. Also in `cafes` under the same id.
- **Considered but not added:** UMe Tea (open to midnight on weekdays), EVGR Pub & Brewery (to midnight Thu–Sat), The Market at Munger (to 9–10 PM), CoHo (to 10 PM on weekdays) and Ray's Grill (to 10 PM). With no write-in, anywhere else can't be recorded.

---

## cafes

**Shipped: 12.** Thomas will cut this list himself.

**Sources**
- [R&DE Cafés](https://rde.stanford.edu/dining-hospitality/cafes): the R&DE café list, which includes UMe Tea ("NEW!"), Forbes Family Café, Olives and Med Café.
- [R&DE Winter Break Schedule (PDF, Dec 2026)](https://rde.stanford.edu/sites/default/files/2026-12/SDHA%202026%20Dining%20%26%20Retail%20Winter%20Break%20Schedules.pdf): Starbucks, UMe Tea, Forbes, Olives and Med Café are operating through mid-December.
- [R&DE Tresidder / Union Square](https://rde.stanford.edu/dining-hospitality/union-square-tresidder-memorial-union): Starbucks among the Tresidder vendors.
- [Daily: "An ode to Coupa Café" (Feb 2026)](https://stanforddaily.com/2026/02/04/an-ode-to-coupa-cafe/): four campus Coupas (Green Library, Y2E2, GSB, Huang express).
- [GSB Dining](https://www.gsb.stanford.edu/visit/dining): TA Café, "Operated by Coupa Café".
- [paloalto.org campus dining guide](https://paloalto.org/stanford/dining-on-campus/): a third-party guide with late-Oct 2026 hours for the Coupas.
- [Green Library page](https://library.stanford.edu/libraries/cecil-h-green-library): the study space "facing Coupa Café".
- [Approaching Stanford: cafés on campus (Jul 2026)](https://approaching.stanford.edu/opportunities/cafes-campus): CoHo, OnCall, and three Coupas.
- [CoHo Stanford](https://www.cohostanford.com/location/coho-stanford/): Tresidder location and hours. It is closed Dec 12 to Jan 2.
- [CoHo Alumni Center](https://www.cohoalumnicenter.com/) and [About](https://www.cohoalumnicenter.com/about/): 326 Galvez St.
- [Daily: CoHo partnership (Nov 2026)](https://stanforddaily.com/2026/11/20/coho-extend-partnership-friendlier/): both CoHo locations are current.
- [On Call Café](https://www.oncall.cafe/): student-run, Old Union.

**Editorial pass**
- "Coupa Café (…)" became "Coupa (…)", and the location parentheticals were shortened. For example, "(Huang Engineering Center)" became "(Huang)", "Med Café (Li Ka Shing Center)" became "Med Café (LKSC)", and "UMe Tea (in The Axe & Palm, Old Union)" became "UMe Tea (TAP)".
- TAP, Ray's Grill and EVGR Pub (filed as cafés by R&DE) were moved to `restaurants` during research.

**Flags for Thomas to decide**
- **All four Coupas** (`coupa-green-library`, `coupa-y2e2`, `coupa-huang`, `coupa-gsb-ta-cafe`): coupacafe.com returned 403 on every page. They rest on the Daily, the GSB page and the third-party paloalto.org guide.
- `coupa-huang`: a grab-and-go corner with short midday hours. The Jul 2026 article counts only three campus Coupas, so this one may have closed, or it may be what that article calls "E-Quad".
- `coupa-y2e2`: no published hours on any fetched source.
- `coupa-gsb-ta-cafe`: on the GSB campus. Saturday hours are 10–2.
- `coho-alumni-center`: no hours found, and a little off the student core.
- `med-cafe`: at the School of Medicine. Rarely visited by first-years.
- `ume-tea`: new in 2026-27, a boba counter inside TAP.
- `on-call-cafe`: student-run, open Mon–Thu nights only, and probably closed for finals. Also in `lateNight`.
- **Not included (not on main campus):** Verve Coffee (SLAC) and Cardinal Café (Redwood City). No source found a Coupa at Lathrop, Beckman or the hospital.

---

## restaurants

**Shipped: 16, all "On campus".** The question is "Where do you eat off the meal plan?" ("On campus."). Thomas will make any further cuts himself.

**Sources**
- [R&DE Tresidder / Union Square](https://rde.stanford.edu/dining-hospitality/union-square-tresidder-memorial-union): Decadence, Decadence Mini Market, Wetzel's, Zaida's, Kikka, SAJJ, Panda Express and Subway, with hours.
- [R&DE Winter Break Schedule (PDF, Dec 2026)](https://rde.stanford.edu/sites/default/files/2026-12/SDHA%202026%20Dining%20%26%20Retail%20Winter%20Break%20Schedules.pdf): all of those, plus TAP, Ray's Grill, the Market at Munger and EVGR Pub, are operating in Dec 2026.
- [Daily: SAJJ replaces Round Table (Oct 2026)](https://stanforddaily.com/2026/10/21/sajj-tresidder-review/)
- [Daily: Union Square column (Jan 2026)](https://stanforddaily.com/2026/01/27/all-you-can-eat-does-union-square-work-for-you/)
- [Treehouse](https://www.treehouseatstanford.com/), [Treehouse location](https://www.treehouseatstanford.com/location/treehouse/) and [About](https://www.treehouseatstanford.com/about/): the same operator runs Ray's Grill, CoHo and Treehouse.
- [Ray's Grill](https://www.raysgrillstanford.com/): 750 Escondido Rd.
- [R&DE Cafés](https://rde.stanford.edu/dining-hospitality/cafes): TAP, Ray's Grill and EVGR Pub.
- [R&DE Markets](https://rde.stanford.edu/dining-hospitality/markets): The Market at Munger and Decadence Mini Market.
- [GSB Dining](https://www.gsb.stanford.edu/visit/dining): Arbuckle Dining Pavilion.
- `kali` (Kali) and `blend` (Blend): **added by Thomas, no research source.**

**Editorial pass**
- Thomas cut all 12 off-campus entries: the former Downtown Palo Alto, Town & Country and Stanford Shopping Center groups. They were:
  - `ramen-nagi`, `salt-and-straw`, `orens-hummus`
  - `boba-guys`, `howies-pizza`, `lulus-mexican`, `gotts-roadside`, `penny-ice-creamery`
  - `delarosa`, `dumpling-time`, `taro-san`, `tender-greens`
- Thomas added `kali` and `blend`.
- The 14 researched on-campus entries keep their location in the label, for example "(Tresidder)".

**Flags for Thomas to decide**
- `kali`, `blend`: no source in the notes. Their location, hours and operator are unrecorded, so consider adding a location to each label to match the others.
- `sajj-tresidder`: new in Sept 2026, replacing Round Table. Don't re-add Round Table.
- `decadence`, `decadence-mini-market`: weekdays only. The Mini Market is a convenience store.
- `kikka-sushi`: weekdays only, and closes at 7 PM.
- `zaidas-kitchen`: R&DE lists Mon–Fri only, but a Jan 2026 Daily column says it opens on weekends.
- `evgr-pub`: Thu–Sat 5 PM–midnight, 21+ for drinks, and in the grad residences.
- `market-at-munger`: a grocery market, open Tue–Sat.
- `arbuckle`: a GSB cafeteria, weekday lunch only.
- `treehouse`: Saturday closing time unclear. Its outdoor bar, The Arbor, is now an events space and is not included.
- `the-axe-and-palm`: also in `lateNight`.
- **Not included (on campus):** Med School food trucks (rotating, and they take no meal plan or Cardinal Dollars).

---

## studySpots

> **Update 2026-12-03:** Thomas condensed this to 12 general locations: Green, Lathrop, science & engineering libraries, another library, Engineering Quad, Main Quad, Tresidder, Old Union, CoHo, outside, dorm lounge, dorm room. The research below is kept for reference only.

**Shipped: 27.** Libraries 14, Around campus 11, Home 2.

**Sources**
- [Stanford Libraries: all locations and hours](https://library.stanford.edu/all-locations-and-hours): the official list of 26 branches.
- [Library hours (live)](https://library-hours.stanford.edu/): the week of Nov 29 to Dec 5, 2026. Confirms each library is open and gives the short names.
- [LibCal hours](https://appointments.library.stanford.edu/hours): Green, East Asia, Terman.
- [Places to study](https://library.stanford.edu/libraries/places-to-study): official study rooms and areas.
- [Visit us / access rules](https://library.stanford.edu/about-stanford-libraries/visit-us): access rules (Stanford ID needed after hours).
- Library pages:
  - [Green](https://library.stanford.edu/libraries/cecil-h-green-library)
  - [Terman](https://library.stanford.edu/libraries/terman-engineering-library)
  - [Li & Ma](https://library.stanford.edu/libraries/robin-li-and-melissa-ma-science-library)
  - [East Asia](https://library.stanford.edu/libraries/east-asia-library)
  - [Cubberley](https://library.stanford.edu/libraries/cubberley-education-library)
  - [Classics](https://library.stanford.edu/libraries/classics-library)
  - [Bowes](https://library.stanford.edu/libraries/bowes-art-architecture-library)
  - [Branner](https://library.stanford.edu/libraries/branner-earth-sciences-library-map-collections)
  - [Archive of Recorded Sound](https://library.stanford.edu/libraries/archive-recorded-sound) (dropped item)
- [Tanner Philosophy Library](https://philosophy.stanford.edu/tanner-memorial-library-philosophy): "open to anyone with a SUnet ID card".
- [Law Library access](https://law.stanford.edu/robert-crown-law-library/access-policies/), [GSB Library visit](https://www.gsb.stanford.edu/library/about/visit), [Lane eligibility](https://lane.stanford.edu/using-lib/eligibility.html): coordinate-library access.
- [The Hub: study spaces](https://thehub.stanford.edu/find-study-spaces) and [hours](https://thehub.stanford.edu/hours-operation-and-location): The Hub @ Lathrop and the 24-Hour Study Space.
- [Daily: Meyer Green opens (2015)](https://stanforddaily.com/2015/11/21/meyer-green-to-open-on-tuesday-nov-24/): Meyer Library was razed.
- [Student Affairs "Top 10 Study Spots" (c. Mar 2024)](https://studentaffairs.stanford.edu/flourishmar2024/featured-student-story/top-10-study-spots): source for Huang, Old Union, d.school, the community centers, Tresidder, the Law School Terrace and dorm lounges.
- [Tresidder Memorial Union](https://tresidder.stanford.edu/tresidder-memorial-union), [Old Union complex](https://tresidder.stanford.edu/old-union-complex), [Tresidder home](https://tresidder.stanford.edu/): seating areas, CoHo, the Old Union lounge, and Meyer Green.
- [Huang Center dedication](https://engineering.stanford.edu/news/huang-center-dedicated-lauded-stanfords-engineering-anchor): student lounges, carrels and booths.
- [Stanford Review: study spots reviewed (2018)](https://stanfordreview.org/stanford-study-spots-reviewed/) and [Daily: study spots on campus (2014)](https://stanforddaily.com/2014/12/04/study-spots-on-campus/): student publications.

**Editorial pass**
- **Dropped 3:**
  - `hoover-library-archives`: a research reading room, by reservation only.
  - `miller-library-hopkins`: off campus at Hopkins Marine Station in Pacific Grove.
  - `archive-of-recorded-sound`: a specialist audio archive. Few first-years.
- **Regrouped:** Libraries (ids ending in `library`), Around campus, and Home (`dorm-lounge`, `dorm-room`).
- **Shortened labels:** for example "Cecil H. Green Library" became "Green Library", "Robert Crown Law Library" became "Law Library", "Business Library (GSB, Bass Center)" became "GSB Library", "Bowes Art & Architecture Library" became "Art & Architecture Library", "Jen-Hsun Huang Engineering Center" became "Huang", and "Cultural & Community Centers" became "Community centers".
- Discrepancy: the notes say 30 entries (17 libraries + 13 others). The shipped count is 27.

**Flags for Thomas to decide**
- `y2e2`: **weakly sourced**. The only source is a 2014 Daily quote, and no official source lists it as a study space.
- `wallenberg-hall`: **weakly sourced**. The only source is the 2018 Stanford Review, which was negative about it.
- `robert-crown-law-library`: undergrads are locked out during Law School reading and exam periods, which include the end of fall quarter.
- `gsb-business-library`: non-GSB students get access during library hours only (Mon–Fri 9–5 this week).
- `lane-medical-library`: on the medical campus, far from undergrad housing.
- `coupa-cafe-green`: a café, not a library space. The same café is `coupa-green-library` in `cafes`, and likewise CoHo is `coho` here and `coho-tresidder` in `cafes`. These are different ids for the same places.
- `lathrop-library`: one entry covers both The Hub and the 24-Hour Study Space. Split it if you want the detail. `east-asia-library` is a separate entry, on the 2nd floor.
- `green-library`: its sub-rooms are folded in. The Bing Wing basement is closed for construction.
- `d-school`: from the Student Affairs list only. Access rules weren't checked.
- `law-school-terrace`: an outdoor spot, open 24/7.
- `classics-library`, `tanner-philosophy-library`: small departmental libraries, open to any Stanford ID holder.
- `community-centers`, `meyer-green`, `dorm-lounge`, `dorm-room`: generic catch-alls.
- **Not included:** Meyer Library (demolished in 2015), Hoover Tower (no source), off-campus spaces, units inside Green or Branner, and Treehouse (covered by `tresidder-union`).

---

## gyms

**Shipped: 11.**

**Sources**
- [Rec & Wellness: Stanford Campus locations](https://rec.stanford.edu/visit/locations/stanford-campus): AOERC, ACSR, the Outdoor Fitness Court, the Dish, the Perimeter Trail, Ford/Burnham and Avery.
- [Rec & Wellness: all locations](https://rec.stanford.edu/visit/locations): includes Red Barn and tennis.
- [Rec & Wellness: facility hours](https://rec.stanford.edu/visit/facility-hours): AY 2026-27 hours. Entry is free with an SUID.
- [Rec & Wellness: aquatics](https://rec.stanford.edu/move/aquatics/stanford-campus-aquatics): the Avery Recreation Pool is the rec pool. The Avery Aquatic Center is closed to most members.
- [Rec & Wellness: tennis, pickleball and golf](https://rec.stanford.edu/locations/tennis-pickleball-and-golf): West Campus courts are open to students. Taube South is closed.
- [Rec & Wellness: membership FAQ](https://rec.stanford.edu/visit/membership/frequently-asked-questions): lockers.
- [GoStanford: Cobb Track and Angell Field](https://gostanford.com/facilities/cobb-track-and-angell-field): "open every day for campus recreation".
- [GoStanford: Burnham Pavilion and Ford Center](https://gostanford.com/facilities/burnham-pavilion-and-ford-center) (dropped item).
- [Roble Arts Gym](https://making.stanford.edu/roble-arts-gym): "free and open to all students", with dance studio access.
- [ExploreCourses](https://explorecourses.stanford.edu/): 2026-27 DANCE courses meet in "Roble Gymnasium 113".
- [Red Barn](https://redbarn.stanford.edu): the riding academy and a PE class.

**Editorial pass**
- **Dropped 2:**
  - `ford-burnham`: Rec lists hours and lockers there, but no source calls it a workout space. Athletics describes it as a court plus rowing offices.
  - `avery-aquatic-center`: the varsity complex, listed as "Closed every day". Students swim at `avery-rec-pool`.
- **Shortened labels:** "Arrillaga Center for Sports and Recreation (ACSR)" became "Arrillaga Sports Center" (the card reads "ACSR"), "Cobb Track and Angell Field" became "Cobb Track", "Roble Gym (dance studios / Roble Arts Gym)" became "Roble Gym", and "Red Barn (equestrian center)" became "Red Barn".

**Flags for Thomas to decide**
- `acsr`: the label "Arrillaga Sports Center" is close to the varsity Arrillaga Family Sports Center, which the notes excluded as an Athletics building. Consider using the full official name.
- `roble-gym`: **not a Rec & Wellness facility**. It is the Roble Arts Gym and dance studios. Keep it only if dance or PE classes count as working out.
- `red-barn`: equestrian, with riding classes. Niche.
- `cobb-track-angell-field`: only the Athletics page says it is open for recreation. Rec doesn't list it, and public hours weren't verified.
- `aoerc-climbing-wall`: inside AOERC. Merge it into `aoerc` if you don't want sub-options.
- `west-campus-tennis`: by reservation (ClubLocker). Pickleball shares the courts.
- `the-dish`, `perimeter-trail`, `outdoor-fitness-court`: outdoor spots, all listed by Rec. The Dish is open roughly sunrise to sunset.
- **Not included:**
  - LKSC Fitness Center (undergrads not permitted)
  - the Redwood City and SLAC rec centers
  - Taube South (closed)
  - the golf course
  - Arrillaga Family Sports Center and Maples (varsity buildings)
  - Lake Lagunita (no source)

---

## departments

**Shipped: 38.** By group:
- Humanities & Sciences 23
- Engineering 10
- Undergraduate Education 3 (`college`, `pwr`, `sle`)
- Sustainability 1 (`earthsys`)
- Athletics & PE 1 (`athletic`)

The question is "Which departments have you taken a class in?". It has a "Something else?" field and no longer opens on search.

**Sources**
- [ExploreCourses (2026-2027)](https://explorecourses.stanford.edu/): 256 subject links in 10 school groups. Every `code` and `school` and the starting labels come from here.
- [ExploreCourses XML catalog view (fetched once per code, with CODE replaced)](https://explorecourses.stanford.edu/search?view=xml-20200810&filter-coursestatus-Active=on&page=0&academicYear=20262027&q=CODE&filter-departmentcode-CODE=on): active 2026-27 courses and scheduled sections by term.

**How the list got to 38**
1. **Research (254 to 166):** a code was kept if it had a course numbered below 190 with a scheduled 2026-27 section. Excluded were codes with no active courses, codes that were grad-only or directed-reading-only, MLA, and the off-campus programs.
2. **Merge script (166 to 153):** dropped the 13 codes with no undergrad section in Autumn 2026.
3. **Thomas (153 to 38):** kept the 38 largest departments that first-years commonly take. This was an editorial choice for survey length, not a sourcing problem. Students in anything else can use "Something else?".

**Editorial pass**
- **Groups:** school names were shortened (for example, "School of Humanities & Sciences" became "Humanities & Sciences"). The full `school` and `code` are kept, and the list is sorted by group, then label.
- **Relabels:** `college` became "COLLEGE" and `sle` "SLE". The research labels were "Civic, Liberal & Global Education (COLLEGE)" and "Structured Liberal Education (SLE)".

**Flags for Thomas to decide**
- `athletic` ("Athletics & Club Sports") is a PE-style activity code, the only one left. Keep it if PE classes count as a department.
