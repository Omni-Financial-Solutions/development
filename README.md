# Omni Payment Solution

Omni Payment Solution, a subsidiary of Renda Financial Technologies, Inc.
The payments side of Renda: point-of-sale terminals, online checkout and
APIs, with Alfie running financial operations alongside every payment.
Omni partners with RenPay, another Renda Financial Technologies, Inc.
subsidiary, for person-to-person payments. Omni is for all businesses;
no Renda account is assumed.

## Pages

- Main home: https://omni-financial-solutions.github.io/development/
  (`index.html`, the promoted Omni Marketing page; the old switcher
  build with its six views and fourteen subpages was removed in the
  2026-12-24 cleanup, see `SAMPLE1.md`)
- Omni Dashboard (business): `sample-2.html` (see `SAMPLE2.md`)
- Sample 3 Terminal: `sample-3.html`
- Sample 4 Checkout: `sample-4.html` (also holds the design-reference
  archive: the former home hero and side-by-side hardware section)
- Sample 5 Billing: `sample-5.html`
- Sample 6 Console: `sample-6.html`
- Sample 7 Documentation: `sample-7.html` (Samples 3 to 7: `SAMPLES.md`)

The sample pages are reached from the home footer and are the mains
for their surfaces. Static frontend: `assets/style.css` and
`assets/app.js` shared by all pages, versioned (`?v=NN`, bump in all
files on every deploy). Experiment changes stay scoped to their page
until promoted on the user's decision.
