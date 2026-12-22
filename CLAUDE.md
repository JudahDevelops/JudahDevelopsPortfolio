# Portfolio Website — Claude Code Instructions

## Quick Start

Dev server: `npm run dev` (port 3000)
Build: `npm run build`
Lint: `npm run lint`
No test suite configured.

## Project Map

Single-page portfolio built with Next.js 16 (App Router) and plain CSS. The hero's entrance is CSS; the client JS is `CabinetMotion`, `FloatingEmail` and `ShotViewer`.

- `app/page.tsx` — Skip link, header, hero (name folder, headline, lede, buttons, then `<HeroObjects />`), `<Cabinet />`, contact (question, buttons, email, and the About sheet), `<FloatingEmail />`. The WhatsApp links carry a prefilled first line
- `app/not-found.tsx` — The 404 page, on the name folder
- `components/ShotViewer.tsx` — Client. Opens a card's full screenshot in a `<dialog>` instead of leaving for the bare JPG; the links stay plain links without JS
- `components/FloatingEmail.tsx` — Client. The Email button kept in reach between the hero and contact (top right; bottom right on phones)
- `components/HeroObjects.tsx` — The hero's one picture: a white sheet with one WhatsApp thread, the customer's question, the n8n code step that answers it, and the reply; server component
- `components/Cabinet.tsx` — The desk (heading, drawn pile, loose slips, `Computer`) and the five content sections as folders, work first: projects, websites, method, skills, experience. The Clients folder (Dec 2026, too thin) and the n8n workflows folder (Oct 2026) were removed at the owner's request; don't add either back without asking. Folder specs (tone, biro label on the desk, scroll per shuffle, card layout and size) and card markup live here; server component
- `components/CardVisuals.tsx` — `BrowserShot`: the picture on each project and website card, a link to the full screenshot. `phone` is a second picture of the same work on a phone, shown at 760px and below (CSS swaps them; both load lazily, so the hidden one is never fetched)
- `components/CabinetMotion.tsx` — Adds `is-live`, sizes the cabinet to its scroll timeline and drives the desk, folders and cards from scroll. Off under reduced motion, on screens under 480px tall (phones on their side) and with `?static` (the desk's "See all work on one page" link); on that one-page view `.is-plain` shows a fixed "Back to the folders" button (bottom left) whose href follows the folder in view
- `app/cabinet.css` — Folder/card/visual styles: static layout by default, sticky stage under `.cabinet.is-live`
- `public/work/` — Card screenshots: `<name>.jpg` 1600 wide and `<name>-phone.jpg` 780 wide. Taken from the live sites; Study Hub's phone picture is from its own landing page, and Timeblock's are its real calendar component rendered with a made-up week. `developer-demo`, `practice-demo`, `events-centre` and `multonion` are untracked client demo captures from the old Clients folder: don't commit them (`git add` files by name)
- `assets/` — Static font cuts for the share card, which cannot read variable fonts
- `public/logos/` — Official logos for work history, taken from each organisation's own site or code (Multonion `logo.svg` from its website repo, Belsoft from belsoftsystems.com, Nile from nileuniversity.edu.ng)
- `scrollcraft/` — scroll-craft BRIEF.md and FINGERPRINTS.md; `lab/` (screenshots) is gitignored
- `app/globals.css` — Design tokens on `:root` (light + dark), type scale, every section's layout
- `app/layout.tsx` — Archivo (variable, with `wdth` axis), Caveat (handwriting only) and JetBrains Mono (code, stack labels and the name's file label) via `next/font/google`; metadata with Open Graph, Twitter card and canonical (`metadataBase` from `lib/site.ts`)
- `app/opengraph-image.tsx`, `app/icon.svg`, `app/sitemap.ts`, `app/robots.ts` — share card (Archivo and JetBrains Mono from `assets/`), favicon (manila folder, JO), SEO. JSON-LD `Person` is in `page.tsx`
- `lib/content.ts` — All copy and project data: `projects`, `sites`, `method`, `skills`, `experience`, with each project's `stack`, live `href` and public `code` link. Edit content here, not in the page
- `public/` — Static images. Remote images must be allowlisted in `next.config.ts`

## Design

- **Concept:** paper against a system, then getting rid of the paper. The hero shows one job done by the system: a customer's question answered automatically, beside the code that answered it. Below it the desk: the shop's five folders, labelled in biro, beside a computer holding the same five records; on scroll each label is struck out and its record lights up on the computer, one at a time, then the folders file themselves into the cabinet. Things a layman recognises on sight, no business jargon.
- **Palette:** `--paper` cool bond, `--ink` blue-black, `--copy-pink` / `--copy-yellow` duplicate sheets, `--flag` red for strike-outs and the name label's band. The accents are the folder colours, one per job everywhere it appears (`[data-tone]` in `cabinet.css`: `--f-front`, `--f-back`, `--f-soft`, `--f-accent`): manila = sales (the computer's headline, always lit) and the name folder, slate = money owed/method, rose = stock/websites, straw = customers/projects, teal = receipts/work history, lilac = price list/skills, sage = contact. `--cta` (deep green) is the Email button everywhere. The header tabs, the hero's rows, the desk computer's records, the folders and the contact folder all use that mapping. `--f-accent` is the dark shade for links and marks (4.5:1 on paper, white, copy sheets and its folder). `--biro` is only pen on paper (hero note, ring). Light only: `layout.tsx` sets `data-theme="light"`; the paper concept has no dark mode.
- **Header and hero:** the top of the cabinet, at the same height and spacing as the stack further down (`--header-h` equals the cabinet's `--stack-top` plus its tab), so scrolling from one to the other changes nothing. The hero is the front folder: full width in manila, with a back panel, lip and thumb notch like every folder below, the name on a large typed label (`.hero-name`), and one white sheet (`.demo`). Its bottom edge stops a little short of the screen so it reads as a folder. Home is its tab; behind it `NAV` in `page.tsx` lists the six section folders front to back (Projects, Websites, Method, Skills, Work history, then Contact), one even column each, and `.nav-edges` draws their top edges full width, each tab one `--step` higher than the one in front. The hero is drawn over the header (`z-index: 1`), so its corners hide the edges. Tabs keep ink text on every colour; hover underlines. At 1100px and below tabs use short names; at 760px and below Contact leaves the row (the floating Email button covers it).
- **Width:** every section uses `--page-x` (the gutter, or centred at 1680 on wide screens) for its side margins, the live stage's desk and folders included, so the hero, cabinet and contact line up. The hero headline is also capped by viewport height so it fits the first screen on laptops.
- **Type:** Archivo, plus Caveat for handwriting only (desk labels and slips). Headlines use `font-stretch: 125%` (expanded); body at normal width.
- **Numbering** appears only on the four-step method, because it is a real sequence.
- **Avoid:** all-caps eyebrow labels, arrows on links, gradient glows, identical card grids. Monospace is for code, stack labels and the name's file label only. No all-caps labels except the typed name label.

## The Filing Cabinet

Every section between the hero and contact is a manila folder (`Cabinet.tsx`). Since the Dec 2026 redesign each folder **fills the screen** in its colour, like the hero and contact folders, and its sheets lie large on its front beside the title. (Before, a half-width folder stood beside a small deck, so half of every screen was empty.) Live mode puts the desk and all five folders in one sticky `.stage`; CabinetMotion sets the cabinet height from a timeline and plays:

1. **The desk.** The real folders start posed as the heap (a transform on each `.file`, origin at the folder's centre; places from `HEAP_*` fitted into `[data-pile]`, with the gap between folders grown until each biro label clears the folder in front: `placeHeap`). On phones a full-screen folder is tall and narrow, so its lower part is cropped (`crop`, a clip-path on `.file`) until it flies. Slips fall, then one folder at a time its label is struck out (`--strike`) and its record on the computer lights up (`--lit` on `[data-lit="<folder id>"]`), back folder first. Then the heading and computer leave and the folders are filed back first. The label fades (`--scrawl`) before the printed title and tab text arrive (`--printed`).
2. **Per folder:** its sheets rise behind the front panel to the top of the screen, then come down over the panel's lip (`overLip`: the part still behind the lip is clipped, so nothing jumps in front) and lie as a deck → each `step` of scroll sends the front sheet out to the right and round to the back → the deck goes back in the same way.
3. **Between folders:** the front folder lifts slightly, drops out of the stage, and comes back up behind the stack into the last place; the rest move forward one `--peek`. Every tab is always in view and clickable (`--tab` = index, `--tabs` = count). On wide screens the tabs stop short of the floating Email button (`--tab-end`). Only `.folder-back` and `.folder-front` take clicks in live mode; the `.folder` box would cover the tabs behind it. Tabs, the header and `#hash` links jump instantly. Folders with several sheets list them on the front (`.folder-index`, `aria-current` on the one in front); on phones that index becomes numbered buttons at the bottom left, beside the Email button. The stage background takes `TINT` of the front folder's colour.

Phones and portrait tablets (`max-width: 760px` or `max-aspect-ratio: 4/5`, same query in CSS, `CabinetMotion` and `.cta-float`): title across the top, sheet under it, numbers and Email at the bottom.

- Sheets sit between `.folder-back` (z 1) and `.folder-front` (z 20) until they come over the lip (z 30+). So `.folder` must never become a stacking context: no transform, opacity, filter, z-index or container-type on it.
- Folders run `--over` below the stage, so their rounded lower corners only show while moving. Contact is pulled up by its tab's height, so its tab stands over the last folder.
- `--peek` is registered with `@property` because CabinetMotion reads it as pixels; an unregistered `clamp()` reads as text.
- Every sheet is white: the folder is the colour. Sizes: `full` for cards with pictures, `mid` for lists.
- Folders that have not entered yet wait just below the stage, never `visibility: hidden`: hidden links drop out of the tab order. Focusing a tab or sheet link scrolls to where that folder/sheet is in front; `#hash` links and `hashchange` do the same.
- Motion language (paper): on-screen moves ease in and out, exits accelerate (`easeIn`), landings decelerate (`easeOut`). The whole cabinet is about 9 stage heights; check `data-sc-timeline` after changing any constant.
- `.desk` and its children must not become stacking contexts either (no transform, opacity, filter, z-index or container-type on `.desk`, `.desk-scene`, `.desk-pile`), or the slips (z 100) drop behind the folders.
- Static fallback (no JS, reduced motion, short screens) is the same markup as a normal grid, with the desk as a still picture: a drawn pile (`.pile-static`, hidden live) beside the computer with every record lit. Keep it working.
- To add a card: add data in `lib/content.ts` and both pictures in `public/work/`; the folder's scroll length grows automatically.
- Verify against `next build && next start` (the dev badge lands in shots), with `?sc-verify` for `data-sc-timeline` (each folder's out/shuffle start in stage heights) and `data-sc-verify-state`. Check that no sheet is cut off at 320x568, 360x640, 390x664, 390x844, 768x1024, 1024x768, 1440x900 and 2560x1440, and tab through: every stop should be on screen and on top.

## Content Rules

- Positioning: "Software developer building systems and AI automations for businesses in Abuja." Consults for businesses in Abuja and studies Computer Science at Nile University of Nigeria. Multonion (2026; no title shown, never "Chief AI Officer") and Belsoft (frontend developer, to Jun 2026) are both past.
- Tool names belong in project stacks, the Skills folder and code only; the pitch and headings stay plain.
- **Consulting clients are anonymised** — sector and city only. No client names, no prices, no internal findings.
- Study Hub's counts (lessons, questions, courses) come from its landing page; update them together.
- Cannon Thoughts links to `cannon-thoughts.vercel.app`: its own domain, cannonthoughtswithib.com, stopped resolving in Dec 2026.
- Name things in plain standard terms ("Expenditure tracking"), not slogans.
- Gender-neutral wording for clients and their staff.
- Write like someone who ships: specific outcomes, active verbs, few words. Folders have no description under the title.

## Pitfalls

- Hero layout: kept deliberately simple (one message, one picture). Wide screens (1000px up): name label, headline, lede and buttons on the left (Email is the one primary button, then WhatsApp), the sheet on the right. Below 1000px: one left-aligned column with the sheet under the buttons, and the whole hero still fits one screen; phones under 760px tall show the two messages without the code. On load the thread plays once (question, code line by line, reply); under reduced motion nothing animates. Don't add more objects, a proof strip or pointer effects back without asking; the owner found the busier version too much.

- `AGENTS.md` holds Next.js 16 agent rules — read `node_modules/next/dist/docs/` before using unfamiliar Next.js APIs.
- Git over SSH fails from Claude's sandbox; push with `git -c credential.helper='!gh auth git-credential' push https://github.com/JudahDevelops/JudahDevelopsPortfolio.git main`.
