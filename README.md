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
- POS terminal: `sample-3.html`
- Omni online checkout: `sample-4.html` (also holds the design-reference
  archive: the former home hero and side-by-side hardware section)
- SAAS dashboard: `sample-5.html` (Loopwork AI billing; layout matches the business dashboard)
- Developer Console: `sample-6.html`
- Documentation: `sample-7.html` (page history: `SAMPLES.md`)
- Customer portal: `sample-8.html` (hosted, business-branded portal
  sample; Loopwork AI subscriber view)
- API reference: `sample-9.html` (dark by default, bright optional;
  17 sections, endpoint/parameter tables, code tabs, Try it)

These pages are reached from the home footer and are the mains
for their surfaces. Filenames keep their original sample-N form. Static frontend: `assets/style.css` and
`assets/app.js` shared by all pages, versioned (`?v=NN`, bump in all
files on every deploy). Experiment changes stay scoped to their page
until promoted on the user's decision.
