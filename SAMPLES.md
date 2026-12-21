# Samples 3 to 6: experiment copies of Terminal, Checkout, Billing, Console

Created 2026-12-21 per user: create Sample 3, 4, 5 and 6 in the
footer, for Terminal, Checkout, Billing and Console respectively.
Each is a standalone page duplicating that one view from `index.html`,
no marketing and no top view switcher. Small topbar: omni wordmark,
"<View> · Sample N" label, Back to main. Legal footer strip at the
bottom of each page, same copy as Omni Dashboard (business):
subsidiary line plus licensed partners / PCI line.

| Page | File | Duplicates | Notes |
|---|---|---|---|
| Sample 3 | `sample-3.html` | Terminal view | POS sale, card/RenPay payment, Alfie-reconciled receipt |
| Sample 4 | `sample-4.html` | Checkout view | Summary, Apple Pay, RenPay, card form, success |
| Sample 5 | `sample-5.html` | Billing view | Loopwork AI, Alfie rail + drawer; nav sub-screens added (see below) |
| Sample 6 | `sample-6.html` | Console view | Docs nav, Test/Live, API keys copy/reveal, test request JSON + log |

Footer Company column links Sample 3 to 6 on `index.html` and
`sample-1.html` (Omni Marketing), next to Omni Marketing and
Omni Dashboard (business). The dashboard (`sample-2.html`) carries
an experiment links row above its legal footer strip.

## Purpose

Each sample is a test copy of its view. New ideas for that surface
are built and judged there first. The main build (`index.html`)
stays untouched until a change is explicitly approved for promotion.
This file is the decision record for Samples 3 to 6; Sample 1 and
Sample 2 keep their own logs (`SAMPLE1.md`, `SAMPLE2.md`).

## Code separation rules (so nothing tangles)

1. Experiment markup lives only in its `sample-N.html`. `index.html`
   changes only on approved promotion, or for the shared asset
   version bump / footer links.
2. Experiment CSS lives in one clearly marked section at the end of
   `assets/style.css`, every rule scoped under `body.sample-N`.
3. Experiment JS in `assets/app.js` is guarded by markup presence
   (Sample 5 sub-screens run only when `[data-s5-link]` exists), so
   main behaviour is unchanged. Shared view JS (Terminal POS,
   Checkout, Console, Alfie rail/drawer) was already guarded.
4. Shared assets are versioned (`assets/style.css?v=NN`,
   `assets/app.js?v=NN`); bump the version in ALL files (index,
   sample-1 to sample-6) on every deploy.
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
