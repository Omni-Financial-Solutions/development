# Samples 3 to 7: experiment copies of Terminal, Checkout, Billing, Console, Documentation

Created 2026-12-21 per user: create Sample 3, 4, 5 and 6 in the
footer, for Terminal, Checkout, Billing and Console respectively.
Sample 7 added 2026-12-22: the public Documentation page, distinct
from the private Console (Sample 6). Each is a standalone page, no
marketing and no top view switcher. Small topbar: omni wordmark,
"<View> · Sample N" label, Back to main. Legal footer strip at the
bottom of each page, same copy as Omni Dashboard (business):
subsidiary line plus licensed partners / PCI line.

| Page | File | Duplicates | Notes |
|---|---|---|---|
| Sample 3 | `sample-3.html` | Terminal view | POS sale, card/RenPay payment, Alfie-reconciled receipt |
| Sample 4 | `sample-4.html` | Checkout view | Summary, Apple Pay, RenPay, card form, success |
| Sample 5 | `sample-5.html` | Billing view | Loopwork AI, Alfie rail + drawer; nav sub-screens added (see below) |
| Sample 6 | `sample-6.html` | Console view | Docs nav, Test/Live, API keys copy/reveal, test request JSON + log |
| Sample 7 | `sample-7.html` | New: public Documentation | 15 sections, search, code tabs curl/Node/Python + copy, endpoint tables, JSON examples |

Footer Company column links Sample 3 to 7 on `index.html` (the
promoted Omni Marketing home, 2026-12-24), next to
Omni Dashboard (business). The dashboard (`sample-2.html`) carries
an experiment links row above its legal footer strip.

## Purpose

Each sample is a test copy of its view. New ideas for that surface
are built and judged there first. The main build (`index.html`)
stays untouched until a change is explicitly approved for promotion.
This file is the decision record for Samples 3 to 7; Sample 1 and
Sample 2 keep their own logs (`SAMPLE1.md`, `SAMPLE2.md`).

## Code separation rules (so nothing tangles)

1. Experiment markup lives only in its `sample-N.html`. `index.html`
   changes only on approved promotion, or for the shared asset
   version bump / footer links.
2. Experiment CSS lives in one clearly marked section at the end of
   `assets/style.css`, every rule scoped under `body.sample-N`.
3. Experiment JS in `assets/app.js` is guarded by markup presence
   (Sample 5 sub-screens run only when `[data-s5-link]` exists, Sample 7 docs only when `[data-s7-nav]` exists), so
   main behaviour is unchanged. Shared view JS (Terminal POS,
   Checkout, Console, Alfie rail/drawer) was already guarded.
4. Shared assets are versioned (`assets/style.css?v=NN`,
   `assets/app.js?v=NN`); bump the version in ALL files (index,
   sample-2 to sample-7) on every deploy.
5. Sample classes are prefixed `sN-` so they are easy to find,
   audit and remove.

## Promotion

When the user approves an item: port it alone into the matching
`index.html` view (un-scope CSS, un-guard JS as needed), verify
live, mark it PROMOTED here, then reset that sample to a fresh copy
of the main view or delete it.

## Differences vs main

All four started as exact duplicates of their main view
(2026-12-21), plus topbar and legal footer strip. Record every
experiment here with date and verdict: PENDING, PROMOTED, or
REJECTED (remove code).

PENDING 2026-12-21, Sample 5 only: Billing nav sub-screens. In main
the Billing sidebar links (Subscriptions, Usage, Invoices,
Customers, Dunning, Plans, Settings) are decorative; Sample 5 makes
each one a real screen with content reconciled to the Loopwork AI
demo numbers (MRR $48,290, 1,284 subscriptions, $18,940 usage,
$1,940 of $2,314 recovered), heading updates per screen, "New plan"
opens Plans, and Developer Console links to Sample 6. Assets ?v=62.

PENDING 2026-12-22, Sample 7: public Documentation page, distinct
from the Console. Left nav with 15 sections (Getting started,
Authentication, Payments, Payment Links, Checkout, Terminals/POS,
RenPay QR, Payouts, Billing/Subscriptions, Customers, Disputes,
Webhooks, Errors, Sandbox/Test mode, Changelog), working search
filter, each section its own panel with endpoint table, code tabs
(curl/Node/Python) with copy buttons, JSON response example, and
notes. Consistent positioning: Omni for all businesses, no Renda
account assumed, licensed partners handle processing/PCI, RenPay
1.5% flat, published rates. Footer Sample 7 links on main, Omni
Marketing, and the dashboard experiment row. Assets ?v=63.

PENDING 2026-12-22, Sample 6 only: developer console built out
properly. Nine side-nav screens (Overview with API health, requests,
success rate, latency and recent errors; API keys with publishable
and secret reveal/copy, roll with confirm, restricted key create and
revoke; Webhooks with add-endpoint flow, signing secret, deliveries,
detail, resend and disable; Logs with method/status/search filters
and request detail; Events with payload and replay; Sandbox with
test methods and simulate payment/refund/dispute/webhook plus reset;
Workbench explorer that runs requests into Logs; Team & access with
invite, role change and remove; Settings with API version, retry
window, alerts, rotate-all and sandbox reset). Test/Live toggle
drives keys, stats and labels. Full-screen fluid layout, single
logo, legal footer, Documentation Sample 7 cross-link. Markup only
in sample-6.html, CSS body.sample-6 scoped s6-, JS guarded by
[data-s6-nav]. Assets ?v=64.

CLEANUP 2026-12-24: Omni Marketing promoted to main `index.html`;
old switcher views/subpages removed; Samples 2 to 7 are now the
mains for their surfaces, reached from the footer. Former home hero
and side-by-side hardware section archived under Sample 4 Checkout.
Assets ?v=65.

BRIGHT/DARK 2026-12-24: sun/moon theme switcher in the topbar of
Dashboard (sample-2), Billing (sample-5), Console (sample-6) and
Documentation (sample-7) only. Default bright, choice shared across
the four pages via localStorage "omni-theme", applied before first
paint. Home, Terminal and Checkout unchanged. Assets ?v=66.

RENAMES + LAYOUT 2026-12-25: user-facing names settled, filenames
unchanged. Sample 3 is POS terminal, Sample 4 is Omni online
checkout, Sample 5 is SAAS dashboard (exact caps SAAS), Sample 6 is
Developer Console, Sample 7 is Documentation. No "Sample N" labels
remain user-facing. SAAS dashboard layout now matches the business
dashboard: full-screen fluid shell, single topbar logo (sidebar logo
removed), sticky sidebar, Alfie rail, drawer pushes content on
desktop, theme toggle, legal strip inside the main column; Loopwork
AI customer and billing screens/data preserved. POS terminal product
grid and cart lines now carry real product photos. Assets ?v=68.

HOME FIX + POS DEVICES 2026-12-26: home content column restored to
1456px and logo strip top padding removed (dead #view-marketing
rules re-scoped to body.home; Shopify spacing block left parked).
POS terminal page now previews all four devices stacked, each with
seller and customer views labelled: Register $999 (dual screen,
cart syncs to customer display, charge, RenPay/card, receipt),
Terminal $399 (existing working flow, labelled), Stand $249
(tablet seller screen, spin to customer), Tap $69 (screenless
reader; seller sets amount/items in phone app, sends to Tap,
reader lights, customer tap or RenPay, receipt). Assets ?v=70.

POS FORM FACTORS 2026-12-26: device previews rebuilt to physical
shape. Register and Stand are wide landscape screens on counter
bases/stands, products left, selected items outlined right, with
separate landscape customer displays (order left, payment right).
Terminal is a long portrait handheld with printer slot and side
card slot, seller and customer views. Tap is a portrait phone app
beside the small screenless reader. Page column widened to 1456px.
All sale/payment/reset flows unchanged. Assets ?v=71.

SAAS DASHBOARD BUILD-OUT 2026-12-26: Developer Console + New plan
moved from the page head to the top header top-right, like the
business dashboard; New plan opens the create flow from any screen.
Global header search (customers, invoices, plans, subscriptions)
plus per-screen search + status/metric filters with empty states on
Subscriptions, Usage events, Invoices, Customers, Dunning, Plans.
All screens built out data-driven for Loopwork AI: subscription
create/detail/pause/resume/cancel/change plan/quantity, usage
meters + events + record usage, invoice create/detail/send/void/
mark paid/download/export CSV, customer add/edit/detail/payment
method, dunning cases with Alfie approve/retry now/schedule +
recovery settings, plan create/edit/archive/restore, settings
(billing, taxes, emails, recovery) with save. KPIs, MRR, dunning
badge and Alfie rail sync with actions. Workspace switcher and
side user wired. Bright/dark + mobile verified. Assets ?v=72.

SAAS PROFILE DROPDOWN PARITY 2026-12-26: SAAS dashboard profile now
mirrors the business dashboard location selector exactly (rotating SVG
chevron, menu layout, selected check, keyboard/outside/Escape close,
same font sizes). Profile reads Loopwork AI / Developer tools; menu
lists the SAAS businesses the user controls with their kind (Loopwork
AI Developer tools, Northbeam Analytics Analytics, Craftline Design
tools, Fieldset CRM). No switch-to-business-dashboard option; the
old workspace modal is removed. Selecting updates profile, eyebrow
and Showing context, toast notes demo data stays Loopwork AI's.
Assets ?v=73.

CUSTOMER PORTAL 2026-12-29: new footer sample page sample-8.html,
"Customer portal", linked from home footer Company column, the
business dashboard page-links row and the SAAS dashboard footer.
Hosted portal Omni provides, branded as the business (Loopwork AI,
small Powered by Omni line); demo note states businesses with their
own account pages can keep them, portal is the optional alternative.
Magic-link sign-in demo (no password, no Omni account), Sana Rao on
Growth $149/month renewing Jan 15, 2027, usage meters, card on file,
next invoice with HST, invoice downloads, billing details edit.
Flows: update card with validation, change plan with proration for
17 days left in cycle, pause/resume, cancel with save offer
(downgrade/pause) then reason, reactivate, sign out. Bright/dark via
shared omni-theme. Assets ?v=74.

MEMBERSHIPS 2026-12-29: business dashboard (sample-2) gains a
Memberships screen under Grow, beside Loyalty and Campaigns, with a
failed-payment badge. KPIs: active members, recurring revenue,
paused or cancelled, failed payments. Plans Coffee Club $29, Beans
at Home $39, All-Access Café $79 with create, edit, archive and
restore. Members table with search plus status and plan filters, add
member, detail drawer with billing history, freeze, resume, change
plan, cancel, reactivate and retry. Alfie failed-payment recovery
panel with retry all, per-member retry and portal-link send. Customer
portal settings: on/off, allowed member actions (update card, change
plan, pause, cancel, invoices), copyable portal link and preview to
sample-8. KPIs, badge and recovery sync with every action. Same
recurring engine as SAAS billing, member language for physical
businesses (gyms, studios, clubs). Bright/dark and mobile. Assets
?v=75.


SAAS CUSTOMER PORTAL CONTROLS 2026-12-29: SAAS dashboard gains a
Customer portal screen: enable/disable, branding (business name,
logo text, accent), magic-link sign-in method, allowed customer
actions (update card, change plan, pause, cancel, invoices, usage),
copyable portal link, preview to sample-8, activity stats and recent
portal events. Settings persist in localStorage; preview updates as
controls change. Customers rows and customer detail gain Send portal
link, which records an event and increments links sent. Customers
status badges fixed into a straight 112px column with consistent
96px centered badges and aligned actions. Bright/dark and mobile.
Assets ?v=76.


FITNESS & MEMBERSHIPS ON HOME 2026-12-30: Business types panel gains
an eighth kind after Beauty & wellness: Fitness & memberships,
"Members pay themselves", plans billing on their own, portal
freeze/change/cancel, Alfie recovering failed payments, proof line
"Memberships, front desk payments and your app, one customer record",
real gym photo, button into sample-2.html#memberships. Header
Business types dropdown gains the kind too. Business dashboard gains
hash deep links: every screen opens from its hash on load and stays
in sync on hash/back navigation, reports included
(sample-2.html#report-loss). Assets ?v=77.

BLACK GRADIENT TEST 2026-12-30: business dashboard (sample-2) bright
theme only. Logo wordmark, primary and gradient buttons, active nav,
badges, charts and progress move from silver to a black/dark gradient
with the same angles and stop pattern, white text on gradient
surfaces. Dark theme keeps silver, other pages unchanged, Alfie
gradient unchanged. Test before any wider rollout. Assets ?v=79.


BLACK GRADIENT ROLLOUT + SAAS PARITY + CLEANUP 2026-12-30: black/dark
gradient is now official on every bright screen (home incl. footer
wordmark, POS, checkout, SAAS dashboard, Customer portal; Developer
Console and Documentation logo and buttons only, layout untouched).
Dark themes keep silver, Alfie gradient unchanged, favicon mark now
black gradient. SAAS dashboard aligned to the business dashboard as
the root UI: breakpoint tiers (1600/2200 scale, 860 shell, 1080 rail
and KPI, 1500/1750 grid, 861 drawer push, 700 mobile), pinned 64px
topbar with search at button metrics, dropdown, toolbar and form
values, modal scrim/head/actions/close, toast, row buttons, inner
cards (plans, meters, dunning cases), customers head, KPI margins,
dark input and inner-card backgrounds, invalid-field state; shared
input focus outline added to the business dashboard. Cleanup: dead
#view-marketing Shopify-spacing block removed (values in git history
and SAMPLE1.md; Jan 2 spacing decision still open), dead subpage wrapper rules, dead classes
.dash-brand, .dash-head-actions, .s2-sr, .s5-per removed, unused
assets/omni-wordmark.svg deleted, invalid dark meters media query
fixed. Assets ?v=81. Second cleanup pass from full audit: orphan selectors (.resp, .bars.mini, .omni-wordmark.lg, .eyebrow.light, .hero-ctas.center, foot-cols button, .mkt-footer .fineprint, .biz-switch>div), unused --amber-tint, duplicate rules, dead .insight-dismiss JS handler, dead logo template and data-s2-panel attributes removed.

API REFERENCE 2026-12-30: new footer sample page sample-9.html, linked
from home footer Developers and Company columns; Documentation side
card and Developer Console endpoint link now point here, guides stay
in Documentation. Dark screen by default on first visit, bright
optional via toggle; choice stored page-specifically in localStorage
"omni-api-theme" so other pages keep the shared bright default.
Black gradient logo/buttons on bright, silver on dark. 17 sections
(Authentication, Errors, Idempotency, Pagination, Rate limits,
Payments, Checkout Sessions, Payment Links, Customers, Subscriptions,
Memberships, Invoices, Usage, Payouts, Disputes, Webhooks, Terminals),
each with endpoint table, parameters table, curl/Node/Python tabs with
copy, JSON response with copy, and a Try it panel (editable JSON body,
simulated response, invalid JSON returns a simulated 400). Left nav
search, hash routing. Endpoints consistent with Console/Documentation
(omni_test_/omni_live_, RenPay, no Renda account assumed). Assets ?v=82.

SILVER EXCEPTIONS + DARK HOVER FIX 2026-12-30: home hero "See it in
action" back to silver gradient (btn-silver, dark text) and favicon
back to previous silver tile with white rounded O; black gradient
official elsewhere on bright screens unchanged. Dark-state bug fixed:
hover/touch on active silver-gradient items (API reference nav and
same pattern in Dashboard, SAAS, Console, Documentation, Portal)
flipped text white and unreadable because generic hover rules won on
equal specificity; explicit dark active hover/active/focus guard at
end of style.css keeps silver background and dark text. Assets ?v=83.

SETTINGS REBUILD 2026-12-31: business dashboard Settings rebuilt in
Stripe's grouped setup with Omni design. Landing groups Personal,
Account, Product and Alfie settings, three-column icon/title/description
entries with search. Each entry opens a subpage with breadcrumb, title
and top tab selection (Business: Account details, Account status,
Business details, Tax details, Branding, Locations, Customer emails;
Plans and fees: Pricing, Invoice history, Fees). 360 coverage across
personal details, communication, team/security/approvals, payouts,
plans/pricing, compliance, data/danger zone, payments/RenPay/tipping,
POS/devices, checkout/links, memberships/portal, loyalty, campaigns,
items/inventory, orders, invoices, disputes, reports, notifications,
developers and Alfie, with the payroll summary opt-in preserved.
Working forms, toggles, validation, save persistence and hash routes
(#settings, #settings/business/tax-details). Assets ?v=84.

SETTINGS POLISH 2026-12-31: main Settings landing spaced into
section cards on the dashboard background (Personal, Account, Product
and Alfie), entries with larger padding and hover/focus states.
Alfie rail and drawer start closed when entering Settings and only
open when the user opens them. Every Settings subpage standardized:
breadcrumb pill, sticky tabs, bordered panels, aligned status rows,
consistent fields/toggles/actions, sticky save bar, scroll-to-top and
focus on entry/tab/back, mobile and dark cleanup. Assets ?v=85.

SETTINGS ROOT CARDS 2026-12-31: Settings boxes pulled back to the
business dashboard root design thesis. Section and subpage surfaces
are the Overview .panel itself (24px radius, no border, 24px padding
scaling to 28/32px wide, panel shadow); entries are the insight/
exception inner card (20px radius, 1px line, 18px padding, inner
shadow, no hover lift); search and fields use setup-input tokens
(12px radius, 11/13px padding); breadcrumb is reports breadcrumb
text, not a pill; save bar is a panel surface, not glass. Spacing,
grouping, Alfie-closed and functionality unchanged. Assets ?v=86.

## SAAS + Console Settings pages (2027-01-01)
Settings design thesis applied to SAAS dashboard (sample-5) and
Developer Console (sample-6) settings pages only; other screens
untouched. Grouped landing (SAAS: Personal/Account/Product/Alfie,
11 areas incl. Customer portal entry into the portal screen;
Console: Developer/Account/Security, 6 areas), section .panel
cards, inner-card entries, setup-input search, tabbed subpages
with plain breadcrumb and panel save bar, root tokens panel 24 /
inner 20 / input 12 shared via generalized s2-set CSS scope.
SAAS preserves billing/tax/email/recovery forms and save toast;
Alfie closed by default on entering Settings. Console preserves
account/API version/webhook retry/alerts form, saved note, and
danger rotate/reset modals. Assets ?v=87.

## API reference Shopify layout (2027-01-01)
Chris reference: Shopify and Stripe API reference pages. Side nav
now flush to the left edge full height under the 64px topbar
(card surface, right border, own scroll), content moved left into
an 880px column, and the freed right side carries Shopify's
on-this-page rail instead of Stripe's code column: Overview plus
the open section's topics (Endpoints, Parameters, Example request,
Example response, Try it, Good to know), built from the panel
headings, click scrolls in place without touching the section
hash, active topic tracks scroll. Background and panel card
unchanged, dark default, 17 sections, search, hash, code tabs and
Try it preserved. Rail hides at 1180px and below; mobile keeps the
Sections toggle. Assets ?v=89.

## API reference type match (2027-01-01)
API reference (sample-9) font sizes matched to the business
dashboard computed type: body 16/1.55, panel h2 32 (dash-head h2),
h3 17.5 (panel h3), lede 15.5/1.6 (settings description), nav
14.5/600 (dash nav), nav groups 11px mono (nav-group), rail items
14/600 (reports submenu), table 13.5 with 11.5 headers (tx-table),
labels 13/600, search 15 setup-input tokens, side card insight
type, crumb eyebrow tokens, check list 14.5. Wide screens scale
exactly as the dashboard at 1600px (body 17.5, h2 38, nav 15.5,
h3 19.5, table 14.5, btn-sm 14.5) and 2200px (body 19, h2 44,
nav 17, h3 21, table 15.5, wordmark 34). Layout, dark default
and functionality unchanged. Assets ?v=90.

## Main marketing page renamed Orbin (2027-01-01)
Chris: main marketing page only, company name Orbin, logo same
Lobster Two font, styling and gradient reading "orbin", every
Omni on that page changed to Orbin (title, meta, header/footer
logo, headlines, body, devices, code examples, FAQ, legal:
Orbin Payment Solution). Other pages untouched and still Omni;
shared JS rebrands device-modal and Alfie tax-reserve strings at
render time on the home page only (body.home). Repo, URLs,
filenames, classes, ids and storage keys unchanged. Assets ?v=91.
