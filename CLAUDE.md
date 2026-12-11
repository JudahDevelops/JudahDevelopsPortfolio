# Portfolio Website — Claude Code Instructions

## Quick Start

Dev server: `npm run dev` (port 3000)
Build: `npm run build`
Lint: `npm run lint`
No test suite configured.

## Project Map

Single-page portfolio built with Next.js 16 (App Router) and plain CSS. The hero's entrance is CSS; the client JS is `CabinetMotion`, `FloatingEmail` and `ShotViewer`.

- `app/page.tsx` — Skip link, header, hero (name folder, headline, lede, buttons, then `<HeroObjects />`), `<Cabinet />`, contact, `<FloatingEmail />`
- `components/ShotViewer.tsx` — Client. Opens a card's full screenshot in a `<dialog>` instead of leaving for the bare JPG; the links stay plain links without JS
- `components/FloatingEmail.tsx` — Client. The Email button kept in reach between the hero and contact (top right; bottom right on phones)
- `components/HeroObjects.tsx` — The hero's one picture: a customer's WhatsApp question answered automatically, and the n8n code step that wrote the answer; server component
- `components/Cabinet.tsx` — The desk (heading, drawn pile, loose slips, `Computer`) and the five content sections as folders (method, websites, tools, skills, experience; the Clients folder was removed in Dec 2026 as too thin, don't add it back without asking). Folder specs (tone, biro label on the desk, scroll per shuffle, card layout and size) and card markup live here; server component
- `components/CardVisuals.tsx` — The picture half of each card: browser-framed screenshot (a link to the full image; optional zoom), CMS and calendar sketches, work-history logo or initials
- `components/CabinetMotion.tsx` — Adds `is-live`, sizes the cabinet to its scroll timeline and drives the desk, folders and cards from scroll. Off under reduced motion and with `?static` (the desk's "See all work on one page" link); on that one-page view `.is-plain` shows a fixed "Back to the folders" button (bottom left) whose href follows the folder in view
- `app/cabinet.css` — Folder/card/visual styles: static layout by default, sticky stage under `.cabinet.is-live`
- `public/work/` — Card screenshots, 1600 wide: client demos captured with names replaced by roles and sites by letters (`developer-demo`, `practice-demo`, `events-centre`), `multonion`, `learning-platform`, the sites, and the Cannon Thoughts photo
- `public/logos/` — Official logos for work history, taken from each organisation's own site or code (Multonion `logo.svg` from its website repo, Belsoft from belsoftsystems.com, Nile from nileuniversity.edu.ng)
- `scrollcraft/` — scroll-craft BRIEF.md and FINGERPRINTS.md; `lab/` (screenshots) is gitignored
- `app/globals.css` — Design tokens on `:root` (light + dark), type scale, every section's layout
- `app/layout.tsx` — Archivo (variable, with `wdth` axis), Caveat (handwriting only) and JetBrains Mono (code, stack labels and the name's file label) via `next/font/google`; metadata with Open Graph, Twitter card and canonical (`metadataBase` from `lib/site.ts`)
- `app/opengraph-image.tsx`, `app/icon.svg`, `app/sitemap.ts`, `app/robots.ts` — share card, favicon (manila folder, JO), SEO. JSON-LD `Person` is in `page.tsx`
- `lib/content.ts` — All copy and project data: `engagements`, `method`, `sites`, `tools`, `skills`, `experience`, with each project's `stack` and public `code` link. Edit content here, not in the page
- `public/` — Static images. Remote images must be allowlisted in `next.config.ts`

## Design

- **Concept:** paper against a system, then getting rid of the paper. The hero shows one job done by the system: a customer's question answered automatically, beside the code that answered it. Below it the desk: the shop's five folders, labelled in biro, beside a computer holding the same five records; on scroll each label is struck out and its record lights up on the computer, one at a time, then the folders file themselves into the cabinet. Things a layman recognises on sight, no business jargon.
- **Palette:** `--paper` cool bond, `--ink` blue-black, `--copy-pink` / `--copy-yellow` duplicate sheets, `--flag` red for strike-outs and the name label's band. The accents are the folder colours, one per job everywhere it appears (`[data-tone]` in `cabinet.css`: `--f-front`, `--f-back`, `--f-soft`, `--f-accent`): manila = sales (the computer's headline, always lit) and the name folder, slate = money owed/method, rose = stock/websites, straw = customers/tools, teal = receipts/work history, lilac = price list/skills, sage = contact. `--cta` (deep green) is the Email button everywhere. The header tabs, the hero's rows, the desk computer's records, the folders and the contact folder all use that mapping. `--f-accent` is the dark shade for links and marks (4.5:1 on paper, white, copy sheets and its folder). `--biro` is only pen on paper (hero note, ring). Light only: `layout.tsx` sets `data-theme="light"`; the paper concept has no dark mode.
- **Header and hero:** the top of a cabinet. The hero is the front folder: a full-width card (`--cover`) whose tab is the name link (`.site-header .name`, "Home" on phones). Behind it, `NAV` in `page.tsx` lists the six section folders front to back (Method … Skills, Work history, then Contact); `.nav-edges` draws their top edges stacked full width, reaching down behind the hero's rounded corners, and each tab stands on its own edge one `--step` higher than the one in front. The hero is drawn over the header (`z-index: 1`), so its corners hide the edges; it lays no box-shadow because that would darken the name tab's seam (the cast shadow is `.nav-edges::after`). Its background is a faint dot grid on `--cover`, cleared behind the words, plain card under the tab and fading into `--paper` at the bottom so neither edge shows a seam; colour comes from a glow in each object's folder colour under it. It fills the first screen (`min-height: 100svh - --header-h`; the header has a set height at every size). Tabs keep ink text on every colour (9:1); hover underlines, because `--f-accent` on `--f-back` is under 4.5:1. The name tab reads Home; the name itself is on the hero's own folder (`.name-folder`, a typed label in JetBrains Mono 700). At 760px and below Contact leaves the row (the floating Email button covers it), Home is 14px and the five section tabs overlap like stacked folder tabs, with short names (Sites, History).
- **Width:** every section uses `--page-x` (the gutter, or centred at 1680 on wide screens) for its side margins, the live stage's desk and folders included, so the hero, cabinet and contact line up. The hero headline is also capped by viewport height so it fits the first screen on laptops.
- **Type:** Archivo, plus Caveat for handwriting only (hero paper, desk labels and slips). Headlines use `font-stretch: 125%` (expanded); body at normal width.
- **Numbering** appears only on the four-step method, because it is a real sequence.
- **Avoid:** all-caps eyebrow labels, arrows on links, gradient glows, identical card grids. Monospace is for code, stack labels and the name's file label only. No all-caps labels except the typed name label.

## The Filing Cabinet

Every section between the hero and contact is a manila folder (`Cabinet.tsx`): folder on the left, its sheets on the right. Live mode puts the desk and all five folders in one sticky `.stage`; CabinetMotion sets the cabinet height from a timeline and plays:

1. **The desk.** The real folders start posed as the heap (a transform on each `.file`, origin at the folder's centre; places from `HEAP_*` fitted into `[data-pile]`, with the gap between folders grown until each biro label clears the tab and top edge of the folder in front, turns included: `placeHeap`). Slips fall, then one folder at a time its label is struck out (`--strike`) and its record on the computer lights up in its colour (`--lit` on `[data-lit="<folder id>"]`), back folder first. After a beat with every record lit, the heading and computer leave and the folders are filed back first, the first folder last and on top. The label fades (`--scrawl`) before the printed title and tab text arrive (`--printed`), so they never overlap.
2. **Per folder:** all its sheets slide out of the folder's open side together into a deck → each `step` of scroll sends the front sheet round to the back → the deck goes back in.
3. **Between folders:** the front folder lifts slightly, drops out of the stage, and comes back up behind the stack into the last place; the rest move forward one `--peek`. Every folder is always in view, each tab in its own share of the width (`--tab` = index, `--tabs` = count, set on the stage), so every tab can be clicked from anywhere. Only `.folder-back` and `.folder-front` take clicks in live mode; the `.folder` box would cover the tabs behind it. Tabs, the header and `#hash` links jump instantly (`html:has(.cabinet.is-live)` turns off smooth scrolling). Folders with several sheets list them on the front (`.folder-index`, the one in front marked with `aria-current`; each jumps to its sheet; hidden on phones). The stage background takes `TINT` of the front folder's colour, blending as folders swap.

Phones and portrait tablets (`max-width: 760px` or `max-aspect-ratio: 4/5`, same query in CSS and JS): computer above the heap; deck on top, a short folder docked at the bottom, sheets rise out of its top and are clipped at its bottom edge while inside it.

- Sheets sit between `.folder-back` (z 1) and `.folder-front` (z 20); a sheet switches above the front only once it no longer overlaps it. So `.folder` must never become a stacking context: no transform, opacity, filter, z-index or container-type on it.
- Folder titles are printed on the front panel and tabs are the same colour as the folder (`--back`); no labels or tape. Depth shading is `--shade` mixed into `--back`/`--front`, so tab and body darken together. All four corners use `--corner`; tabs are inset by `--tab-in` so the first one never sits on the curve.
- Folders that have not entered yet wait just below the stage, never `visibility: hidden`: hidden links drop out of the tab order. Focusing a tab or sheet link scrolls to where that folder/sheet is in front; `#hash` links and `hashchange` do the same.
- Stacked layout: the docked folder is about as tall as its sheets (`--docked`, 40svh between 200 and 400px; the deck is capped at 1.15 times it), so a sheet never looks bigger than the folder it came out of. A 23svh folder under full-height sheets was rejected as reading that way. Sheets in the folder are scaled to fit inside it. If the folder ever hangs below the stage, the stage lifts by that overhang (`lift`) before it unpins, so contact never slices it. Contact fills `100svh` in live mode so the scroll ends on it.
- Motion language (paper): on-screen moves ease in and out, exits accelerate (`easeIn`), landings decelerate (`easeOut`) with a small settle; the desk runs about 1.7 stage heights (strikes 0.055 apart, filing from 0.66, 0.12 apart, so about three folders move at once); cards come out in 0.3 (0.18 for a one-sheet folder), folders swap in 0.4, the last card holds 0.15 of a step. The whole cabinet is about 9 stage heights; check `data-sc-timeline` after changing any constant.
- `.desk` and its children must not become stacking contexts either (no transform, opacity, filter, z-index or container-type on `.desk`, `.desk-scene`, `.desk-pile`), or the slips (z 100) drop behind the folders.
- Static fallback (no JS, reduced motion) is the same markup as a normal grid, with the desk as a still picture: a drawn pile (`.pile-static`, hidden live) beside the computer with every record lit (`--lit` defaults to 1). Keep it working.
- Side-by-side layout under 1260px wide: decks are made taller (`aspect-ratio` near 1), because a sheet narrower than 500px stacks its picture over its text and a wide, short deck leaves the picture a sliver.
- To add a card: add data in `lib/content.ts`; the folder's scroll length grows automatically.
- Verify with the scroll-craft harness: `?sc-verify` in the URL adds harness markers, `html.sc-ready` and `data-sc-timeline` (each folder's out/shuffle start in stage heights). Run from a dir with `playwright-core` (e.g. `~/Work/group39-learn`): `SCROLLCRAFT_CHROME=/usr/bin/brave node ~/.claude/skills/scroll-craft/scripts/shoot.mjs --url "http://localhost:3000/?sc-verify" --out <repo>/scrollcraft/lab/shots`, plus `--width 390 --height 844` and `--height 664` for phones. Test against `next build && next start`, not the dev server (its badge lands in shots). `data-sc-verify-state` includes folder entry, `lift` and the stage top, and follows `scrollY` on a timer, because headless shots do not always run a frame before the read. Tab through as well: every stop should be on screen and on top.

## Content Rules

- Positioning: "Software developer building systems and AI automations for businesses in Abuja." Works at Multonion (no title shown, never "Chief AI Officer"), consults for businesses in Abuja, studies Computer Science at Nile University of Nigeria. Belsoft (frontend developer) ended Jun 2026.
- Tool names belong in project stacks, the Skills folder and code only; the pitch and headings stay plain.
- **Consulting clients are anonymised** — sector and city only. No client names, no prices, no internal findings.
- Name things in plain standard terms ("Expenditure tracking"), not slogans.
- Gender-neutral wording for clients and their staff.
- Write like someone who ships: specific outcomes, active verbs, few words. Folders have no description under the title.

## Pitfalls

- Hero layout: kept deliberately simple (one message, one picture). Wide screens (1000px up): words left-aligned on the left (name folder, headline, lede, Email as the one primary button, WhatsApp), the chat card and code card on the right. Below 1000px: one centred column with the picture under the buttons; on phones it takes the room left so the hero fills the screen. Don't add more objects, a proof strip or pointer effects back without asking; the owner found the busier version too much. Under reduced motion nothing animates.

- `AGENTS.md` holds Next.js 16 agent rules — read `node_modules/next/dist/docs/` before using unfamiliar Next.js APIs.
- Git over SSH fails from Claude's sandbox; push with `git -c credential.helper='!gh auth git-credential' push https://github.com/JudahDevelops/JudahDevelopsPortfolio.git main`.
