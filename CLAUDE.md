# Portfolio Website — Claude Code Instructions

## Quick Start

Dev server: `npm run dev` (port 3000)
Build: `npm run build`
Lint: `npm run lint`
No test suite configured.

## Project Map

Single-page portfolio built with Next.js 16 (App Router) and plain CSS. The hero animation is CSS-only; the only client JS is `CabinetMotion`.

- `app/page.tsx` — Header, hero (with the `Slips` figure), `<Cabinet />`, contact
- `components/Cabinet.tsx` — The six content sections as folders (clients, method, builds, websites, tools, experience). Folder specs (tone, scroll per shuffle, card layout and size) and card markup live here; server component
- `components/CardVisuals.tsx` — The picture half of each card: n8n workflow drawing, method ring, client module sketch + stamp, browser-framed screenshot, CMS/calendar/terminal sketches, role seal
- `components/CabinetMotion.tsx` — The only client JS. Adds `is-live`, sizes the cabinet to its scroll timeline and drives folders and cards from scroll. Off under reduced motion
- `app/cabinet.css` — Folder/card/visual styles: static layout by default, sticky stage under `.cabinet.is-live`
- `lib/workflows.ts` — Generated node maps of the six n8n workflows. Regenerate with `node scripts/extract-workflows.mjs ~/Work/n8n-builder/workflows`
- `public/work/` — Site screenshots (Florece's Place, Belsoft dashboard) and the Cannon Thoughts photo, resized for the cards
- `scrollcraft/` — scroll-craft BRIEF.md and FINGERPRINTS.md; `lab/` (screenshots) is gitignored
- `app/globals.css` — Design tokens on `:root` (light + dark), type scale, every section's layout
- `app/layout.tsx` — Archivo (variable, with `wdth` axis) via `next/font/google`, metadata
- `lib/content.ts` — All copy and project data: `engagements`, `method`, `builds`, `sites`, `tools`, `experience`. Edit content here, not in the page
- `public/` — Static images. Remote images must be allowlisted in `next.config.ts`

## Design

- **Concept:** the carbon-copy paperwork Nigerian businesses run on (requisition → purchase order → delivery note → payment voucher). The hero fans four slips of one purchase and a ballpoint-blue line draws the price check a system adds. That is the page's one bold element; everything else stays quiet.
- **Palette:** `--paper` cool bond, `--ink` blue-black, `--biro` ballpoint blue (the only accent), `--copy-pink` / `--copy-yellow` duplicate sheets, `--flag` red for serial numbers. Dark mode is ink-blue, set under `prefers-color-scheme` and `[data-theme]`.
- **Type:** Archivo only. Headlines use `font-stretch: 125%` (expanded); body at normal width.
- **Numbering** appears only on the 10-step method, because it is a real sequence.
- **Avoid:** all-caps eyebrow labels, monospace data labels, arrows on links, gradient glows, identical card grids.

## The Filing Cabinet

Every section between the hero and contact is a manila folder (`Cabinet.tsx`): folder on the left, its sheets on the right. Live mode puts all six in one sticky `.stage`; CabinetMotion sets the cabinet height from a timeline and, per folder, plays: the folder slides up over the last one (earlier folders stay behind, `--peek` px higher, tabs staggered in three positions and still clickable) → all its sheets slide out of the folder's open side together into a deck → each `step` of scroll sends the front sheet round to the back → the deck goes back in as the next folder arrives. Phones and portrait tablets (`max-width: 760px` or `max-aspect-ratio: 4/5`, same query in CSS and JS): deck on top, folder docked at the bottom, sheets rise out of its top.

- Sheets sit between `.folder-back` (z 1) and `.folder-front` (z 20); a sheet switches above the front only once it no longer overlaps it. So `.folder` must never become a stacking context: no transform, opacity, filter, z-index or container-type on it.
- Folder titles are printed on the front panel and tabs are the same colour as the folder (`--back`); no labels or tape. Depth shading is `--shade` mixed into `--back`/`--front`, so tab and body darken together. All four corners use `--corner`; tabs are inset by `--tab-in` so the first one never sits on the curve.
- Folders that have not entered yet wait just below the stage, never `visibility: hidden`: hidden links drop out of the tab order. Focusing a tab or sheet link scrolls to where that folder/sheet is in front; `#hash` links and `hashchange` do the same.
- Stacked layout only: the docked folder hangs below the stage, so after the last deck returns the whole stage lifts by that overhang (`lift`) before it unpins. Without it the contact section slices the last folder. Contact fills `100svh` in live mode so the scroll ends on it.
- Static fallback (no JS, reduced motion) is the same markup as a normal grid. Keep it working.
- To add a card: add data in `lib/content.ts`; the folder's scroll length grows automatically.
- Verify with the scroll-craft harness: `?sc-verify` in the URL adds harness markers, `html.sc-ready` and `data-sc-timeline` (each folder's out/shuffle start in stage heights). Run from a dir with `playwright-core` (e.g. `~/Work/group39-learn`): `SCROLLCRAFT_CHROME=/usr/bin/brave node ~/.claude/skills/scroll-craft/scripts/shoot.mjs --url "http://localhost:3000/?sc-verify" --out <repo>/scrollcraft/lab/shots`, plus `--width 390 --height 844` and `--height 664` for phones. Test against `next build && next start`, not the dev server (its badge lands in shots). `data-sc-verify-state` includes folder entry, `lift` and the stage top, and follows `scrollY` on a timer, because headless shots do not always run a frame before the read. Tab through as well: every stop should be on screen and on top.

## Content Rules

- Positioning: Chief AI Officer for Nigerian businesses (Chief AI Officer at Multonion; independent consulting in Abuja; frontend developer at Belsoft).
- **Consulting clients are anonymised** — sector and city only. No client names, no prices, no internal findings.
- Name things in plain standard terms ("Expenditure tracking"), not slogans.
- Gender-neutral wording for clients and their staff.
- Write like someone who ships: specific tools, specific outcomes, active verbs.

## Pitfalls

- The hero `.slips` figure is one scaled canvas: slips, pen SVG (viewBox 480×440) and note are all sized in `--u` (one design pixel, `100cqw / --d`), so they stay aligned at any width. Phones use a 400-wide design and shift the pen path by `translateX(-66px)`. If you move a slip or edit the pen path, re-check the ring against the price at 1280px and 375px. `overflow-x: clip` on `.canvas` stops the wider SVG from causing horizontal scroll.

- `AGENTS.md` holds Next.js 16 agent rules — read `node_modules/next/dist/docs/` before using unfamiliar Next.js APIs.
- Git over SSH fails from Claude's sandbox; push with `git -c credential.helper='!gh auth git-credential' push https://github.com/JudahDevelops/JudahDevelopsPortfolio.git main`.
