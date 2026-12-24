# Omni Dashboard (business): experiment copy of the Omni Dashboard (file SAMPLE2.md, page sample-2.html)

Created 2026-12-17 per user: duplicate the dashboard so it can be worked
on and built separately. `sample-2.html` is a standalone dashboard-only
page (Maple & Main Café demo, sidebar sub-screens Payments to Settings,
Alfie rail and Ask Alfie drawer), no marketing and no top view switcher.
Small topbar: omni wordmark, "Dashboard · Sample 2", Back to main.
Footer Company column links "Sample 2" on both `index.html` and
`sample-1.html` (Omni Marketing).

## Purpose

Sample 2 is a test copy of the Dashboard. New dashboard ideas are built
and judged there first. The main build (`index.html` Dashboard view)
stays untouched until a change is explicitly approved for promotion.
This file is the decision record: what differs, what is still pending,
and what has already been promoted.

## How to switch

- Main: https://omni-financial-solutions.github.io/development/
  (footer, Company column: "Sample 2")
- Omni Marketing: https://omni-financial-solutions.github.io/development/sample-1.html
  (footer, Company column: "Sample 2")
- Sample 2: https://omni-financial-solutions.github.io/development/sample-2.html
  (topbar "Back to main" returns to main)

## Code separation rules (so the two never tangle)

1. Experiment markup lives only in `sample-2.html`. `index.html` changes
   only when the user approves promoting an item, or for the shared asset
   version bump / footer link.
2. Experiment CSS lives in one clearly marked section at the end of
   `assets/style.css`, every rule scoped under `body.sample-2`
   (the class is on the `<body>` tag of `sample-2.html` only).
3. Experiment JS in `assets/app.js` is guarded: it runs only when its
   markup exists, so `index.html` behaviour is unchanged. Shared JS
   blocks for absent views (Terminal POS, Checkout) are guarded, and
   `data-view-link` targets missing on Sample 2 route to
   `index.html#<view>`.
4. Shared assets are versioned (`assets/style.css?v=NN`,
   `assets/app.js?v=NN`); bump the version in ALL files (index,
   sample-1, sample-2) on every deploy so HTML, CSS and JS never
   cache-skew.
5. Sample 2 classes are prefixed `s2-` so they are easy to find, audit
   and remove.

## Promotion

When the user approves an item: port it alone into the `index.html`
Dashboard view (un-scope CSS, un-guard JS as needed), verify live,
mark it PROMOTED here, then reset Sample 2 to a fresh copy of the main
dashboard or delete it.

## Differences vs main dashboard

Sample 2 started as an exact duplicate of the main Dashboard view
(2026-12-17), plus its topbar. Record every experiment here with
date and verdict: PENDING, PROMOTED, or REJECTED (remove code).

PENDING 2026-12-17, picks 1+2+3 from competitor dashboard review
(Stripe/Square/Shopify), user approved build into Sample 2:
1. Exceptions strip at top of Overview (declined payments, $18.50
   refund review, oat milk low, Reader battery 24%), each with an
   Alfie-prepared one-tap action that resolves to a done state.
2. Gross to net bridge card: $3,842.16 gross, less refunds $96.50,
   discounts $68.40, card/Interac fees $65.68, equals $3,611.58 net
   payout. RenPay $1,191.07 (31%, 30 sales), $33.09 card fees avoided
   at 2.4% + 15c. HST $412.66 reserved separately, not deducted.
3. Sales by hour vs last Thursday (paired bars, legend, hover values)
   plus labour: $118.62 net sales per labour hour, 17.6% labour share
   of net sales, 31 hrs, Alfie one-line peak/dip explanation.
Sample dates refreshed to current week (Thu Dec 17, 2026): payouts
Dec 14 to 17 sales, weekly goal Dec 14 to 20, rent Jan 1, invoices,
customers, campaigns and reports moved to December. Main dashboard
dates untouched until promotion.

Maintenance 2026-12-17: naming swept to Omni Payment Solution, asset version matched across pages, dead CSS removed.

PENDING 2026-12-20, user direction, Sample 2 only:
1. Categorisation corrected: Omni is for all businesses, not specific
   to Renda account holders. No Renda account assumed anywhere.
   Sense Save / Smart Spend references removed: HST sits in an Omni
   tax reserve, payouts go to the linked bank account (generic),
   payout history status reads "Paid out", "Payouts to Renda" is now
   "Payouts". Settings gains a Linked account panel stating any bank
   works and a Renda Business account is optional, never required.
   Alfie canned answers use the same wording on Sample 2 only
   (body-class guard; main answers unchanged). RenPay kept as the
   customer payment method.
2. Full-screen fluid scale: dash-main max-width cap removed, content
   fills viewport width (no right empty space), sidebar/rail fluid,
   three panel columns from 1750px, type/spacing scale up at 1600px
   and 2200px (iMac), panels stack at 1500px and below (MacBook).
   Same UI design, scale and layout only. Reversible: delete the
   scoped CSS block at the end of style.css.
3. Alfie chat pushes: on desktop the drawer opens on the right and
   the dashboard (topbar included) shrinks by the drawer width
   instead of being covered; rail hides while chat is open, no
   scrim; close restores full width. Mobile keeps overlay + scrim.
4. Single logo: sidebar omni wordmark removed, topbar logo kept,
   business profile moved to the top of the sidebar with a
   "Payout account linked" line.
Assets bumped to ?v=54 on all pages; index/sample-1 diffs are the
version bump only.

PENDING 2026-12-20, Square Reports analysis, user approved build:
1. Lean Reports sub-screen with selector: Summary, Payment methods
   (card/Interac/RenPay/cash + fees, $33.09 RenPay fees avoided),
   Items, Team, Taxes, Transactions. Each exports a real CSV
   generated client-side from its table. Payment mix now includes
   cash 7% / $286.40 (card 50% / $1,903.76) so the drawer reconciles;
   totals still $3,842.16 / 96 payments / $65.68 fees.
2. Loss view: discounts $68.40 + comps $42.75 + voids $56.25 =
   $167.40, up 26% vs last Thursday, Alfie anomaly flag (4 of 5
   voids on Register 1, 5 to 7 pm) with one-tap void approval.
3. Cash drawer light: float $150 + cash sales $286.40, less refund
   $18.50 and supplier payout $60 = $357.90 expected. Counted input
   updates difference live, Alfie flags shortages over $5, close
   drawer saves the record.
4. Disputes full: sidebar item with badge, exception strip card,
   $86.20 chargeback on order #1043 (not received, evidence due
   Dec 24), five Alfie-gathered evidence items, one-tap Submit
   evidence to submitted state, timeline to bank decision.
Payment link / Take a payment buttons left as-is (user deferred).
Assets bumped to ?v=55 on all pages; index/sample-1 diffs are the
version bump only.

PENDING 2026-12-20, Reports navigation rebuild, user direction:
Reports is now a side-nav dropdown (chevron, aria-expanded,
keyboard arrows/Escape) listing Summary, Payment methods, Items,
Team, Taxes, Transactions, Loss. Each report is its own page with
breadcrumb (Reports / X), own header, and own properties bar
(date range + relevant filter + Export CSV). In-page selector rail
removed. Cash drawer moved out of Reports to the Devices screen as
an operations panel, interactions preserved. Assets ?v=56.

PENDING 2026-12-21, scroll fix + location dropdown, user direction:
Scroll bug root cause: sticky sidebar fixed at calc(100vh - 61px)
with top:61px while the Sample 2 topbar is taller, sidebar content
taller than shorter viewports, flex children able to shrink, and no
internal sidebar scroll, trapping Settings/Alfie/user below the fold.
Fix: topbar pinned to 64px, sidebar top/height matched in dvh,
flex:none children, sidebar overflow-y auto with overscroll contain,
dash-main bottom padding 88px, Alfie rail offset matched. Location
selector: "Payout account linked" removed, location line is one
specific name (Danforth), proper SVG chevron rotating open, working
menu (Danforth / Scarborough / King Street / All locations) updating
the label and "Showing X" context, checkmark, outside/Escape close,
aria-haspopup/expanded/checked. Demo numbers unchanged per location.
Assets ?v=57.

PENDING 2026-12-21, working setup flows + header buttons, user approved:
Payment link / Take a payment moved from dashboard head to topbar
top right (behaviour kept, routes to main checkout/terminal).
Setup audit found the flows absent, not dead: no Add/Create controls
existed on Items, Team, Loyalty, Campaigns, Invoices, Customers or
Devices. Built as accessible modal flows (validation, error states,
Escape/scrim/cancel close, toast, list updates in-page): Add product
(name/price/category/SKU/stock/HST toggle), Add team member
(role/permissions/invite, also joins recorded tips), Edit loyalty
program (rate/reward/enrolment/active, member count), Create
campaign (offer/audience/channel/dates), Create invoice, Add
customer (loyalty enrolment increments members), Add device
(pairing code). Tipping panel on Team: enable, editable presets,
custom amount, pooling vs individual, recorded tips per team
member (today/week/count/average, $214.60 today, $1,186.35 week),
sharing label updates on save. Mobile table overflow contained.
Assets ?v=58.

PENDING 2026-12-21, Alfie payroll summary opt-in, user agreed:
Omni has no payroll feature or product, so nothing implies Alfie
runs or organises payroll and there is no owner-approves-payroll
step. Settings gains a Payroll summary setup panel: toggle "Let
Alfie prepare a payroll summary" default OFF, explanation that
Alfie calculates hours and tips from Omni data into a summary for
export to the owner's payroll provider or tool, and deductions,
remittances and filing stay with the provider. Options when on:
pay period weekly/biweekly, export format CSV, include recorded
tips toggle. Off: Overview payroll card hidden, Team note neutral,
Team Payroll summary panel shows setup prompt linking to Settings.
On: Overview card "Payroll summary is ready" ($2,860 estimated
gross, 4 staff, payout covers it) with Export summary (real CSV:
staff, hours, tips, estimated gross, total) and Dismiss; Team
panel shows the per-staff summary table plus Export. Wording swept:
no "Approve payroll", no "Payroll is prepared"; tips note says
sharing rule applies in recorded totals and, if opted in, the
payroll summary. Toggle persists in localStorage (guarded).
Assets ?v=59.

PENDING 2026-12-21, product image + edit/delete, user asked:
Add product modal gains optional product image: file choose or
drag and drop (PNG/JPG/WEBP/GIF, 5 MB max, type/size validation
messages), live preview, remove/replace, or paste an image URL
(http/https validated, load failure flagged). Client-side preview
only, copy says nothing is uploaded. Saved products show a
thumbnail in Items; no image shows a clean initial tile, existing
items included. Every product row (existing and newly added) has
Edit (same modal prefilled incl. image replace/remove, Save
changes updates the list) and Delete (confirm dialog, removes,
toast with Undo restoring the row in place). Assets ?v=60.

- 2026-12-21: renamed user-facing to "Omni Dashboard (business)" (title, topbar, footer links on main + Omni Marketing); file stays sample-2.html. Legal footer strip added at bottom of dashboard main content.

CLEANUP 2026-12-24: Omni Marketing promoted to main; dashboard
experiment row now links Home plus Samples 3 to 7. Assets ?v=65.
