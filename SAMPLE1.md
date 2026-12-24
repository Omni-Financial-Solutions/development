# Omni Marketing (formerly Sample 1): experiment copy of the Omni home page

Renamed Omni Marketing 2026-12-16 per user (visible labels only: page
title, main footer Company link). File remains `sample-1.html`; repo and
org names unchanged. Footer finalised same day: bigger wordmark, brand
line as Omni Payment Solution, a subsidiary of Renda Financial
Technologies, Inc., concept-build language removed, corporate / point
of sale / money and settlement / security and compliance writeups added
below the footer link columns.

## Purpose

Sample 1 is a test copy of the home page. New home page ideas are built and
judged there first. The main build (`index.html`) stays untouched until a
change is explicitly approved for promotion. This file is the decision
record: what differs, what is still pending, and what has already been
promoted.

## How to switch

- Main: https://omni-financial-solutions.github.io/development/
  (footer, Company column: "Omni Marketing" goes to the experiment)
- Sample 1: https://omni-financial-solutions.github.io/development/sample-1.html
  (topbar "Main site" link, and footer Company column "Back to main",
  both return to main)

## Code separation rules (so the two never tangle)

1. Experiment markup lives only in `sample-1.html`. `index.html` changes
   only when the user approves promoting an item, or for the shared asset
   version bump.
2. Experiment CSS lives in one clearly marked section at the end of
   `assets/style.css`, every rule scoped under `body.sample-1`
   (the class is on the `<body>` tag of `sample-1.html` only).
3. Experiment JS in `assets/app.js` is guarded: it runs only when its
   markup exists, so `index.html` behaviour is unchanged.
4. Shared assets are versioned (`assets/style.css?v=NN`,
   `assets/app.js?v=NN`); bump the version in BOTH files on every deploy
   so HTML, CSS and JS never cache-skew.
5. Sample 1 classes are prefixed `s1-` so they are easy to find, audit
   and remove.

## Decision table: Sample 1 differences vs main

| # | Difference | Status |
|---|------------|--------|
| a | Nav merged into the logo header row (one header: logo, nav, actions) | PENDING |
| b | First hero removed; the clip box opens the page | PENDING |
| c | First Business types section removed; full-bleed version only | PENDING |
| d | Hardware as uneven bento, two up and two down (Register wide photo, Terminal and Stand light inset, Reader wide black), people-free photos, "See more devices" goes to the Hardware screen, the two footnote lines deleted, section header "Hardware that earns its place on the counter." | PENDING |
| e | Audience toggle zone below Hardware: "For business / For developers" compact segmented pill right of the zone header, zone background and pill track in the bento card grey #F4F4F4, no sticky, normal scroll; business panel holds How it works, RenPay, Alfie; developers panel holds API, SaaS & AI billing, Who builds on Omni; Customer stories stays below, shared | PENDING |
| f | No page switcher at the top of Sample 1 (home page only entry; header and footer links still reach the other screens) | PENDING |
| g | Pure white page background #FFFFFF (body and topbar; main keeps paper #FBFBF9). Deliberate section colours kept: audience zone and device cards #F4F4F4, dark clip box and bands, photo sections. Added 2026-12-15 per user | PENDING |
| h | Footer background #F4F4F4, same grey as the audience (dual) zone, full-bleed; main footer unchanged. Added 2026-12-16 per user | PENDING |

## Already promoted or done directly on main

- Dropdown hover fix (invisible bridge over the hover gap): built in
  Sample 1, promoted to main 2026-12-11, now in the base CSS rules.
- Pricing section removed from the home screen: done directly on main
  before Sample 1 existed; all pricing lives on the Pricing screen.
- "Start selling today. Let Alfie handle tomorrow." closing section and
  its black background removed: done directly on main before Sample 1
  existed.
- "One platform" section: redesigned directly on main 2026-12-11.
  An uneven 2x2 bento was built first and rejected by the user the
  same day (kept in git history at 191c39f), then an editorial
  numbered index list, also rejected (5ef7a66). The expanding
  photo accordion panels that followed (631ab79) were approved by
  the user the same day ("this is nice") and ported into Sample 1,
  so the section now matches on both pages and is no longer a
  main-ahead difference. Build with APIs card removed from the
  section in every version.

- "How it works / Selling in three steps" (main, noted 2026-12-11
  before redesign exploration): eyebrow "How it works", headline
  "Selling in three steps", supporting "From the box to your first
  payout, most sellers are live the same day." Three step cards in a
  grid (.steps-grid / .step-card / .step-num): 1 Order your reader,
  2 Take payments anywhere, 3 Get paid into Renda, copy as live at
  commit 0fcdc95. Restore point if the redesign is rejected.

- "How it works" design iterations on main (naming user-set
  2026-12-12). Design 1: original three step cards grid, noted
  above as the restore point. Design 2:
  sticky-visual scrolling steps, built directly on main 2026-12-12
  (4ea8efe): left sticky visual crossfading per step (device photo,
  reader photo, designed payout panel), right scrolling steps with
  progress line. Design 3: three tall portrait photo cards side by
  side (numeral, title and copy anchored bottom-left over a dark
  gradient, payout chip on card 3), built on main 2026-12-12,
  verdict pending. Design 3 was replicated into Sample 1 on
  2026-12-12 per user, WITHOUT the 01/02/03 numerals (main keeps
  them; everything else identical, section sits in the audience
  zone business panel). Design 1 now lives only in history
  (restore point 0fcdc95); Design 2 in history at 4ea8efe.

- "RenPay at the counter" (main, restore point noted 2026-12-12
  before redesign): split panel layout (.renpay-panel): restaurant
  photo left, copy right with eyebrow "RenPay at the counter",
  headline "The QR code that skips the card entirely", supporting
  line, three-point check-list (1.5% flat / about six seconds /
  every scan a new RenPay user), "See RenPay on the terminal"
  button to the Terminal view. Copy as live at commit 05c97dc.
  Sample 1 still runs this design inside its audience zone.
- "RenPay at the counter" redesigned directly on main 2026-12-12:
  dark full-bleed band, copy verbatim (layout rework only, no
  rewording), designed QR checkout panel with looping scan-to-Paid
  animation and a card vs RenPay QR fee strip on an $18.40 sale
  (keep $17.81 vs $18.12). Restore point: commit 9aadc98.
- "RenPay at the counter" reworked again on main 2026-12-15,
  verdict pending, following the Square payments page section
  "Find the information you need to keep going.": light section,
  header (eyebrow + headline verbatim) above one wide full-column
  photo (21:9, about 600px tall, customer paying at a counter
  terminal), supporting line, three points and button bottom-left
  over a scrim, floating white QR card right with $18.40 and
  "Paid · Settled instantly", fee comparison kept as a frosted
  chip under the QR card (hidden on small screens). Dark band
  above is the restore point (9aadc98); Sample 1 still keeps the
  original split panel in its audience zone.
- RenPay photo section adjusted on main 2026-12-15 per user:
  image taller (2:1, 680px minimum at desktop), QR card square
  (260x260) with smooth rounded corners at bottom right, scan
  animation removed, fee chip removed, and the three points now
  use the developer section check-list checkmarks (check-list
  light) instead of silver dashes. Ported into Sample 1
  2026-12-15 per user, replacing the old split panel inside the
  audience zone business panel; RenPay now matches main on both
  pages (split panel CSS removed as dead).
- Main home section headlines set to the clip headline's boldness
  2026-12-15 per user: .clip-overlay h2 computes to 700, so main
  marketing .sec-head h2 went 800 to 700. First hero h1 stays 800,
  clip headline unchanged, Alfie/Developers headlines already 700.
  Ported to Sample 1 2026-12-15 per user: the :not(.sample-1)
  scope was dropped so marketing .sec-head h2 is 700 on both
  pages, and the audience zone header ("One platform, two ways
  in.") also went 800 to 700. Headline weight now matches main.

- "Alfie, inside Omni" alternative A built directly on main
  2026-12-16 below the current Alfie section (centred header, four
  capability cards, wide dark live panel), then replaced by
  alternative B the same day per user ("build b, replace A with
  B"): A markup/CSS/JS removed completely. B is a bento mosaic
  below the current section: editorial header row (headline left,
  supporting right), large dark conversation tile, stat tile (96
  payments matched, $412.66 HST, 18% ahead), four capability
  tiles in varied spans. Current section untouched. Original vs
  B choice pending; when chosen, remove the loser section and its
  code. Sample 1 unchanged apart from asset bump.
- Alternative C added below B on main 2026-12-16 per user idea:
  reuse the first hero layout (words left, photo with sticker
  cards right) without the black background, on the light page
  ground. Original vs B vs C choice pending; when chosen, remove
  the loser sections and their code. Sample 1 unchanged apart
  from asset bump.
- C chosen by user 2026-12-16 ("this one is good") and ported to
  Sample 1 the same day, replacing Sample 1's Alfie section inside
  the audience zone business panel (C on the zone #F4F4F4, white
  stickers, Schedule/Ask working).
- Main cleaned up 2026-12-16 per user ("clean up on main"): C is
  the settled "Alfie, inside Omni" design on both main and
  Sample 1, in the original section position on main (between
  RenPay and Developers). Original section and alternative B
  removed completely (markup, alfie-b CSS/JS, old split panel
  CSS); classes renamed alfie-c- to alfie-home-. Restore points
  in git history: original as of pre-fd474fc, B at bc3eb64,
  A at fd474fc.

- Main home spacing trial 2026-12-16, verdict pending, borrowing
  the Shopify POS page rhythm (user: content "spaced out, like
  breathing room, cohesive and not packed"; fonts unchanged).
  Spacing only, one scoped override block at the end of
  assets/style.css (body:not(.sample-1) #view-marketing), so
  Sample 1 and the other main screens are untouched; delete the
  block to revert. Before -> after (desktop): section vertical
  padding 88 -> 112px (mobile 60 -> 72; Alfie section top
  16 -> 112, its tightening exception removed), header block to
  content 48 -> 64px (RenPay header 36 -> 64), eyebrow to
  headline 18 -> 24, headline to supporting 14 -> 20, supporting
  line-height to 1.5, clip box outer margin 44/32 -> 64/48,
  business-types header to panel 44 -> 64. Card gutters to 24px
  (One platform panels 14, hardware 18, How it works 16,
  segments 22, stories 16, gallery 14; FAQ list 12 -> 16) and
  card padding toward 32-40 (hardware 28 -> 32, segments
  34 -> 40, business-types copy 48 -> 40, SaaS panel margin
  56 -> 64 and padding to 40, FAQ question 20/24 -> 24/32).
  No content, sections, colours, fonts, copy, images or layout
  structures changed. Page length: desktop 13,961 -> 15,024px
  (+1,063, +7.6%), mobile 21,973 -> 22,696px (+723, +3.3%),
  headless-measured. Density / one-idea-per-section is a later
  decision, not part of this trial.
- Spacing trial extended to Sample 1 2026-12-16 per user, so
  the rhythm now applies to both pages; verdict still pending,
  including the dial noted on main (112px section padding vs
  about 80px if it reads too airy). The scoped block's
  :not(.sample-1) was dropped; Sample 1 adaptations follow the
  shared rules in assets/style.css: clip box (first under the
  merged header) margin-top 40px desktop / 32 mobile instead of
  main's 64/40, bottom margin shared 48/32; hardware bento
  gutters 14 -> 24px for consistency with the trial (reference
  gap was 14), bento write-up inset 26/24 -> 32/32 (24 mobile),
  bento cells keep padding 0; audience zone padding 88/40 ->
  112 top / 0 bottom with margin-top 8 -> 0, zone header
  eyebrow/headline/support on the shared 24/20/1.5 rhythm,
  first section in each audience panel 64px under the zone
  header (48 mobile, header-to-content), later zone sections
  at the shared 112px (72 mobile) so zone sections breathe
  like main sections, last zone section's bottom padding
  closes the grey zone. White #FFFFFF background kept; fonts,
  colours, copy and layouts unchanged. Sample 1 page length:
  desktop 10,853 -> 11,654px (+801, +7.4%), mobile
  15,087 -> 15,478px (+391, +2.6%), headless-measured
  before/after; main page length unchanged at 15,024px.

## Promotion process

1. User picks an item from the decision table.
2. Port that item alone into `index.html` (markup plus un-scoping its
   CSS from `body.sample-1` into the base rules, and un-guarding its JS
   if needed).
3. Commit, push, verify on the live main page.
4. Mark the item PROMOTED here with the date and commit.
5. When the table is settled, either reset `sample-1.html` to a fresh
   copy of the new main for the next round of experiments, or delete
   Sample 1 and its scoped CSS/JS entirely.

Maintenance 2026-12-17: naming swept to Omni Payment Solution, concept-build pill and concept-pricing fineprint removed, dead CSS removed, asset version matched across pages.

## PROMOTED 2026-12-24: Omni Marketing is the new main

Per user cleanup decision: Omni Marketing became the main home page
(`index.html`, body class `home`, `home-` class prefix). The old main
build (header view switcher, six views, fourteen subpages) was
removed; Dashboard, Terminal, Checkout, Billing, Console and
Documentation live on as Samples 2 to 7, reached from the footer.
`sample-1.html` was deleted (git history preserves it). Nav and
footer links remapped to the sample pages or in-page sections; no
dead hash links. Two sections from the old home were preserved under
Sample 4 Checkout as a design-reference archive: the first hero
("Payments, powered by Alfie") and the side-by-side hardware section.
Dead CSS/JS from the removed views was cleaned out (view switcher,
business-type tabs, old console, dedicated subpage styles). Assets
?v=65. This log is closed; home changes now happen directly on
`index.html`.
