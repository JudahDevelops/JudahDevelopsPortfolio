"use client";

import { useEffect } from "react";

/*
  Drives the filing cabinet. The markup is server-rendered and reads on its
  own as a desk, then folders with their cards beside them; this adds
  `is-live` and turns the cabinet into one sticky stage. Scroll plays:
  1. The desk: the six real folders sit as a heap beside a computer. The
     loose slips fall off, the biro labels are struck out, and the folders
     are picked up one by one and filed into a stack, back first.
  2. Per folder, which fills the screen: its cards rise out of the top and
     come down over the lip to lie on the folder's front as a deck, each
     step of scroll sends the front card round to the back, and the deck
     goes back in the way it came.
  3. Between folders: the front folder drops away and comes back up behind
     the stack while the others move forward. Every tab stays in view.
  Off under prefers-reduced-motion and on screens under 480px tall, where
  the static layout stays.

  Motion language: paper. On-screen moves ease in and out, exits accelerate,
  landings decelerate with a small settle. Lengths are in stage heights:
  quick 0.3, standard 0.6, slow 1 for the filing.
*/

type Pose = { x: number; y: number; s: number; r: number };
type Rect = { l: number; t: number; r: number; b: number };

type File = {
  section: HTMLElement;
  cards: HTMLElement[];
  n: number;
  stepVh: number;
  // Scroll positions (document px).
  enterStart: number;
  enterEnd: number;
  outStart: number;
  outEnd: number;
  shuffleStart: number;
  stepPx: number;
  returnStart: number;
  returnEnd: number;
  // Geometry, relative to the section (which fills the stage).
  W: number;
  H: number;
  x0: number;
  y0: number;
  front: Rect;
  folder: Rect;
  inFolder: Pose[];
  mess: Pose[];
  tilt: number[];
  // Its place in the heap on the desk, as a transform of the whole section,
  // and what the heap is laid out from: the folder's size and centre, and
  // its biro label, tab and top edge relative to that centre.
  pile: Pose;
  heap: { w: number; h: number; ox: number; oy: number; label: Rect; tab: Rect; edge: number };
  // On phones the folder is tall and narrow, so on the desk its lower part
  // is cropped to a folder's proportions: how much, and from where.
  crop: number;
  bottom: number;
  // How far to drop to be clear of the stage.
  drop: number;
  // Its records on the desk's computer, and its colour as RGB.
  lit: HTMLElement[];
  tint: number[];
  // The folder's index of its sheets.
  index: HTMLElement[];
  mark?: HTMLElement;
};

// The desk, in stage heights.
const HOLD = 0.1; // the desk holds still once pinned
const SLIPS = [0, 0.06]; // when each loose slip starts to fall
const SLIP_FALL = 0.3;
// One folder at a time: its label is struck out, then the same record
// lights up on the computer in the folder's colour.
const STRIKE = 0.12; // one biro line
const STRIKE_START = 0.08;
const STRIKE_GAP = 0.055;
const LIGHT = 0.12; // a record lighting up, from late in its strike
const FLY_START = 0.66; // a beat with every record on screen, then filing
const FLY = 0.4; // one folder's flight
const FLY_GAP = 0.12; // about three folders in the air at once
const EXIT = [FLY_START - 0.05, FLY_START + 0.45]; // the computer leaves
const TITLE_EXIT = [FLY_START - 0.15, 0.25]; // the heading goes quickly, before the first folder reaches it
// How much of the front folder's colour the page takes.
const TINT = 0.2;

// The cabinet.
const OUT = 0.42; // for a folder's cards to come out
const RETURN = 0.34; // and to go back in
const SINGLE = 0.8; // a folder with one sheet comes out and goes back quicker
const ENTER = 0.4; // front folder to the back
const EARLY = 0.3; // the next folder's cards start out before it has settled in front
const RETURN_LAST = 0.4;
const TRANSIT = 0.55; // share of each shuffle step spent moving; the rest holds
const TAIL = 0.15; // hold on the last card, as a share of a step
const RISE = 0.4; // share of a sheet's way out spent rising behind the front panel

// The heap: per depth (0 = top of the heap, the first folder), sideways
// offset as a share of the pile's width, and a turn in degrees.
const HEAP_X = [0.03, -0.07, 0.06, -0.05, 0.05, -0.03];
const HEAP_R = [-3, 2.5, -3.5, 3, -1.5, 2];
const H = HEAP_X.length;
// Each folder further back shows at least this share of its height (less
// on phones, whose docked folders are tall for their width). Short folders
// get more, so every label clears the folder in front (see placeHeap).
const HEAP_STEP = 0.34;
const HEAP_STEP_SMALL = 0.3;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t); // on screen
const easeIn = (t: number) => t * t; // exits
const easeOut = (t: number) => 1 - (1 - t) ** 3; // landings
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (v: number, a: number, len: number) => clamp((v - a) / len);

// A point turned about the origin, as CSS rotate() turns it (y down).
const turn = (x: number, y: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) };
};

// "#rrggbb" to [r, g, b], or the fallback.
const rgbOf = (hex: string, fallback: number[]) => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  return m ? [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16)) : fallback;
};
const mixRgb = (a: number[], b: number[], t: number) => a.map((v, k) => Math.round(lerp(v, b[k], t)));

const transformOf = (p: Pose) =>
  `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.r.toFixed(2)}deg) scale(${p.s.toFixed(4)})`;

export default function CabinetMotion({ steps }: { steps: number[] }) {
  useEffect(() => {
    const cabinet = document.querySelector<HTMLElement>("[data-cabinet]");
    const stage = cabinet?.querySelector<HTMLElement>("[data-stage]");
    const desk = stage?.querySelector<HTMLElement>("[data-desk]");
    if (!cabinet || !stage || !desk) return;
    const pileBox = desk.querySelector<HTMLElement>("[data-pile]")!;
    const slips = [...desk.querySelectorAll<HTMLElement>(".slip")];
    const pc = desk.querySelector<HTMLElement>(".pc");
    const title = desk.querySelector<HTMLElement>(".desk-head");

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)");
    // Phones on their side: a sheet cannot fit, so they get the plain layout.
    const short = matchMedia("(max-height: 480px)");
    const params = new URLSearchParams(location.search);
    const verify = params.has("sc-verify");
    // ?static: the plain layout, every sheet on one page, as under reduced motion.
    const plain = params.has("static");
    let files: File[] = [];
    let stageH = 0;
    let stageW = 0;
    let peek = 14;
    let deskStart = 0;
    // When the last folder has been filed, in stage heights after the hold.
    let deskEnd = 0;
    let deskMark: HTMLElement | undefined;
    let raf = 0;
    let live = false;
    let paper = [244, 246, 250];

    const n = () => files.length;

    const collect = (): File[] =>
      [...stage.querySelectorAll<HTMLElement>("[data-file]")].map((section, i) => {
        const cards = [...section.querySelectorAll<HTMLElement>("[data-card]")];
        return {
          section,
          cards,
          n: cards.length,
          stepVh: steps[i] ?? 0.5,
          enterStart: 0,
          enterEnd: 0,
          outStart: 0,
          outEnd: 0,
          shuffleStart: 0,
          stepPx: 1,
          returnStart: Infinity,
          returnEnd: Infinity,
          W: 1,
          H: 1,
          x0: 0,
          y0: 0,
          front: { l: 0, t: 0, r: 0, b: 0 },
          folder: { l: 0, t: 0, r: 0, b: 0 },
          inFolder: [],
          mess: [],
          // A fixed, slightly different lean for every sheet.
          tilt: cards.map((_, k) => (((k * 37) % 7) - 3) * 0.28),
          pile: { x: 0, y: 0, s: 1, r: 0 },
          heap: { w: 1, h: 1, ox: 0, oy: 0, label: { l: 0, t: 0, r: 0, b: 0 }, tab: { l: 0, t: 0, r: 0, b: 0 }, edge: 0 },
          crop: 0,
          bottom: 0,
          drop: 0,
          lit: [...desk.querySelectorAll<HTMLElement>(`[data-lit="${section.id}"]`)],
          tint: [244, 246, 250],
          index: [...section.querySelectorAll<HTMLElement>("[data-goto]")],
        };
      });

    const rel = (el: Element, base: DOMRect): Rect => {
      const r = el.getBoundingClientRect();
      return { l: r.left - base.left, t: r.top - base.top, r: r.right - base.left, b: r.bottom - base.top };
    };

    // The heap: the first folder on top and lowest, each one further back
    // higher, turned and off to one side. The gap between folders starts as a
    // share of the folder's height and grows until each biro label clears the
    // tab and top edge of the folder in front of it, turns included.
    const placeHeap = (box: Rect, small: boolean) => {
      const { w: fw, h: fh } = files[0].heap;
      const bw = box.r - box.l;
      const bh = box.b - box.t;
      const scaleFor = (gap: number) => 0.92 * Math.min((0.8 * bw) / fw, bh / (fh + (n() - 1) * gap));
      const least = (small ? HEAP_STEP_SMALL : HEAP_STEP) * fh;
      let gap = least;
      // The sideways offsets are a share of the pile, so in folder units they
      // depend on the scale, which depends on the gap: settle it in two passes.
      for (let pass = 0; pass < 2; pass++) {
        const ps = scaleFor(gap);
        let need = least;
        for (let i = 1; i < n(); i++) {
          const back = files[i].heap;
          const front = files[i - 1].heap;
          const dx = ((HEAP_X[(i - 1) % H] - HEAP_X[i % H]) * bw) / ps;
          // Room for descenders and a little air.
          const air = 0.15 * (back.label.b - back.label.t) + 4;
          for (let k = 0; k <= 8; k++) {
            const p = turn(lerp(back.label.l, back.label.r, k / 8), back.label.b, HEAP_R[i % H]);
            const x = p.x - dx; // across the folder in front, from its centre
            if (Math.abs(x) > front.w / 2) continue;
            let top = turn(x, front.edge, HEAP_R[(i - 1) % H]).y;
            if (x >= front.tab.l && x <= front.tab.r) top = Math.min(top, turn(x, front.tab.t, HEAP_R[(i - 1) % H]).y);
            need = Math.max(need, p.y + air - top);
          }
        }
        gap = Math.min(need, 0.8 * fh);
      }
      const ps = scaleFor(gap);
      files.forEach((f, i) => {
        const cx = box.l + bw / 2 + HEAP_X[i % H] * bw;
        const cy = box.b - (fh * ps) / 2 - i * gap * ps;
        f.pile = { x: cx - f.heap.ox, y: cy - f.heap.oy, s: ps, r: HEAP_R[i % H] };
      });
    };

    const measure = () => {
      // Measure everything untransformed; update() puts the poses back.
      stage.style.transform = "";
      for (const f of files) f.section.style.transform = "";

      stageH = stage.offsetHeight;
      stageW = stage.offsetWidth;
      const small = narrow.matches;
      const top = cabinet.getBoundingClientRect().top + scrollY;
      peek = parseFloat(getComputedStyle(files[0].section).getPropertyValue("--peek")) || 14;
      paper = rgbOf(getComputedStyle(stage).getPropertyValue("--paper"), paper);
      for (const f of files) f.tint = rgbOf(getComputedStyle(f.section).getPropertyValue("--f-front"), paper);
      const stageRect = stage.getBoundingClientRect();
      const box = rel(pileBox, stageRect);

      files.forEach((f) => {
        const base = f.section.getBoundingClientRect();
        const deck = rel(f.section.querySelector("[data-deck]")!, base);
        const front = rel(f.section.querySelector("[data-front]")!, base);
        const folder = rel(f.section.querySelector("[data-folder]")!, base);
        const backTop = rel(f.section.querySelector("[data-back]")!, base).t;
        f.W = deck.r - deck.l;
        f.H = deck.b - deck.t;
        f.x0 = deck.l;
        f.y0 = deck.t;
        f.front = front;
        f.folder = folder;
        f.drop = stageH - folder.t + 40;

        for (const c of f.cards) {
          c.style.left = `${deck.l}px`;
          c.style.top = `${deck.t}px`;
          c.style.width = `${f.W}px`;
          c.style.height = `${f.H}px`;
        }

        // Sheets stand inside the folder with their top edges showing above
        // the front panel, staggered like real paper, straight below where
        // they will come out.
        const lip = front.t - backTop;
        const s = Math.min(1, (front.b - front.t - 6) / f.H);
        f.inFolder = f.cards.map((_, k) => {
          const show = Math.min(Math.max(6, lip), 8 + ((k * 5) % 6) * 3);
          return {
            x: ((f.W * (1 - s)) / 2) + ((k * 3) % 5) * 1.5,
            y: front.t - show - f.y0,
            s,
            r: f.tilt[k] * 0.6,
          };
        });
        // On the desk the same sheets are stuffed in anyhow.
        const fh = front.b - front.t;
        f.mess = f.inFolder.map((p, k) => ({
          x: p.x + (0.02 - 0.05 * ((k * 2) % 3)) * f.W,
          y: p.y + (((k * 3) % 4) - 1.6) * 0.022 * fh,
          s: p.s,
          r: p.r + (((k * 5) % 5) - 2) * 1.3,
        }));

        // What the heap is laid out from, relative to the folder's centre.
        const fw = folder.r - folder.l;
        const fhAll = Math.min(folder.b - folder.t, fw / 1.4);
        f.crop = folder.b - folder.t - fhAll;
        f.bottom = stageH - folder.b;
        const ox = folder.l + fw / 2;
        const oy = folder.t + fhAll / 2;
        const local = (r: Rect): Rect => ({ l: r.l - ox, t: r.t - oy, r: r.r - ox, b: r.b - oy });
        f.heap = {
          w: fw,
          h: fhAll,
          ox,
          oy,
          label: local(rel(f.section.querySelector(".folder-scrawl")!, base)),
          tab: local(rel(f.section.querySelector(".folder-tab")!, base)),
          edge: backTop - oy,
        };
        f.section.style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
      });
      placeHeap(box, small);

      // Timeline.
      deskEnd = FLY_START + (n() - 1) * FLY_GAP + FLY;
      deskStart = top + HOLD * stageH;
      let y = top + (HOLD + deskEnd) * stageH;
      files.forEach((f, i) => {
        if (i > 0) {
          const prev = files[i - 1];
          prev.returnStart = y;
          prev.returnEnd = y + RETURN * (prev.n > 1 ? 1 : SINGLE) * stageH;
          f.enterStart = prev.returnEnd - 0.05 * stageH;
          f.enterEnd = f.enterStart + ENTER * stageH;
          y = f.enterEnd - EARLY * stageH;
        } else {
          f.enterStart = top;
          f.enterEnd = y;
        }
        f.outStart = y;
        f.outEnd = y + OUT * (f.n > 1 ? 1 : SINGLE) * stageH;
        f.stepPx = f.stepVh * stageH;
        f.shuffleStart = f.outEnd;
        y = f.shuffleStart + (f.n - 1 + TAIL) * f.stepPx;
      });

      const last = files[n() - 1];
      last.returnStart = y;
      last.returnEnd = y + RETURN_LAST * stageH;
      y = last.returnEnd + 0.1 * stageH;
      const height = `${Math.round(y - top + stageH)}px`;
      if (cabinet.style.height !== height) cabinet.style.height = height;

      if (verify) {
        const u = (v: number) => +((v - top) / stageH).toFixed(3);
        cabinet.dataset.scTimeline = JSON.stringify({
          desk: [0, u(top + (HOLD + deskEnd) * stageH)],
          files: files.map((f) => ({ out: u(f.outStart), shuffle: u(f.shuffleStart), step: +f.stepVh.toFixed(3), n: f.n })),
        });
        const deskOut = files[0].outStart;
        if (deskMark) {
          deskMark.style.top = "0px";
          deskMark.style.height = `${deskOut - top + stageH}px`;
        }
        files.forEach((f, i) => {
          if (!f.mark) return;
          const start = i === 0 ? deskOut : f.enterStart;
          const end = i < n() - 1 ? files[i + 1].enterStart : y;
          f.mark.style.top = `${start - top}px`;
          f.mark.style.height = `${end - start + stageH}px`;
        });
      }
    };

    // Deck pose for a depth: deeper sheets shrink a little and fan out to the right.
    const deckPose = (f: File, d: number, k: number): Pose => {
      const small = narrow.matches;
      const dc = Math.min(d, small ? 2 : 3);
      const s = 1 - 0.045 * dc;
      return {
        x: f.W * (1 - s) + dc * (small ? 8 : 16),
        y: (f.H * (1 - s)) / 2,
        s,
        r: f.tilt[k] * Math.min(dc, 1),
      };
    };

    // The folder's index marks the sheet in front.
    const markCurrent = (f: File, k: number) => {
      f.index.forEach((b, j) => {
        const on = j === k;
        if (on !== b.hasAttribute("aria-current")) b.toggleAttribute("aria-current", on);
      });
    };

    const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
      x: lerp(a.x, b.x, t),
      y: lerp(a.y, b.y, t),
      s: lerp(a.s, b.s, t),
      r: lerp(a.r, b.r, t),
    });

    // cut: how much of the sheet's bottom is still behind the front panel,
    // in px on screen. Negative insets keep the shadow on the other sides.
    const place = (f: File, c: HTMLElement, p: Pose, z: number, front: boolean, cut = 0) => {
      c.style.transform = transformOf(p);
      c.style.zIndex = String(z);
      c.toggleAttribute("data-front", front);
      c.style.clipPath = cut > 0.5 ? `inset(-80px -80px ${(cut / p.s).toFixed(1)}px -80px)` : "";
    };

    // A sheet between its place in the folder and its place on the front. It
    // rises behind the front panel until its top reaches the top of the
    // screen, then comes down over the panel's lip: the part below the lip
    // is uncovered as it comes, so it never jumps in front.
    const overLip = (f: File, c: HTMLElement, inside: Pose, laid: Pose, t: number, k: number, d: number) => {
      const apex: Pose = {
        x: lerp(inside.x, laid.x, 0.4),
        y: Math.max(-0.03 * stageH, f.front.t - 0.6 * f.H) - f.y0,
        s: inside.s,
        r: inside.r - 0.8,
      };
      if (t < RISE) {
        place(f, c, mixPose(inside, apex, easeOut(t / RISE)), 5 + f.n - k, false);
        return;
      }
      const q = smooth((t - RISE) / (1 - RISE));
      const p = mixPose(apex, laid, q);
      const bottom = f.y0 + p.y + f.H * p.s;
      place(f, c, p, 30 + f.n - d, false, (bottom - f.front.t) * (1 - easeOut(q)));
    };

    // Which folder is in front, and how far through a change of front.
    const frontAt = (y: number) => {
      for (let i = n() - 1; i > 0; i--) {
        const f = files[i];
        if (y >= f.enterEnd) return { a: i, e: 0 };
        if (y > f.enterStart) return { a: i - 1, e: (y - f.enterStart) / (f.enterEnd - f.enterStart) };
      }
      return { a: 0, e: 0 };
    };

    const update = () => {
      raf = 0;
      if (!live) return;
      const y = scrollY;
      const small = narrow.matches;
      const state: string[] = [];
      const N = n();
      // Desk clock, in stage heights after the hold.
      const D = (y - deskStart) / stageH;
      const onDesk = D < deskEnd;
      const { a, e } = frontAt(y);

      // Loose slips fall off first (exit: accelerate, turning as they go).
      slips.forEach((el, k) => {
        const t = span(D, SLIPS[k] ?? 0, SLIP_FALL);
        const g = easeIn(t);
        el.style.transform = t ? `translate3d(${(k ? -1 : 1) * g * 40}px, ${(g * 0.75 * stageH).toFixed(1)}px, 0) rotate(${((k ? -1 : 1) * g * 28).toFixed(1)}deg)` : "";
        el.style.opacity = t ? String(1 - clamp((t - 0.6) / 0.4)) : "";
      });
      // The heading and the computer leave as the filing starts. The
      // computer drifts away from the folders (right, or up on phones).
      const ex = easeIn(span(D, EXIT[0], EXIT[1] - EXIT[0]));
      const tx = easeIn(span(D, TITLE_EXIT[0], TITLE_EXIT[1]));
      if (title) {
        title.style.transform = tx ? `translate3d(0, ${(-tx * 0.06 * stageH).toFixed(1)}px, 0)` : "";
        title.style.opacity = tx ? String(1 - tx) : "";
        // Gone, so its link leaves the tab order and takes no clicks.
        title.style.visibility = tx >= 1 ? "hidden" : "";
      }
      if (pc) {
        pc.style.transform = ex
          ? small
            ? `translate3d(0, ${(-ex * 0.18 * stageH).toFixed(1)}px, 0) scale(${(1 - 0.06 * ex).toFixed(3)})`
            : `translate3d(${(ex * 0.16 * stageW).toFixed(1)}px, 0, 0) scale(${(1 - 0.06 * ex).toFixed(3)})`
          : "";
        pc.style.opacity = ex ? String(1 - ex) : "";
      }
      if (verify && D > 0 && onDesk) state.push(`desk:${D.toFixed(2)}`);

      // Each record lights up on the computer once its label is struck out.
      files.forEach((f, i) => {
        const at = STRIKE_START + (N - 1 - i) * STRIKE_GAP + 0.75 * STRIKE;
        const v = D >= deskEnd ? 1 : smooth(span(D, at, LIGHT));
        for (const el of f.lit) el.style.setProperty("--lit", v.toFixed(3));
      });

      // The page takes a little of the front folder's colour: the first
      // folder's as the filing lands, then each next one as it comes forward.
      let tint = files[0].tint;
      let amount = 1;
      if (onDesk) amount = smooth(span(D, FLY_START + (N - 2) * FLY_GAP, FLY + FLY_GAP));
      else if (e > 0) tint = mixRgb(files[a].tint, files[(a + 1) % N].tint, smooth(clamp((e - 0.22) / 0.53)));
      else tint = files[a].tint;
      // Over white rather than the cool page, so the tint reads warm, not grey.
      const base = mixRgb(paper, [255, 255, 255], amount * 0.6);
      stage.style.backgroundColor = `rgb(${mixRgb(base, tint, amount * TINT).join(" ")})`;

      files.forEach((f, i) => {
        // ----- Where the folder sits -----
        let pose: Pose;
        let z: number;
        let shade: number;
        let strike = 1;
        let scrawl = 0;
        let printed = 1;
        let mess = 0;
        let crop = 0;

        if (onDesk) {
          // Filed back first, so the first folder lands last, on top.
          const o = N - 1 - i;
          strike = smooth(span(D, STRIKE_START + o * STRIKE_GAP, STRIKE));
          const t = span(D, FLY_START + o * FLY_GAP, FLY);
          const m = smooth(t);
          crop = f.crop * (1 - m);
          const cab: Pose = { x: 0, y: -i * peek, s: 1, r: 0 };
          // Picked up off the heap: it arcs up and comes a little closer
          // on the way, then settles onto the stack with a small give.
          const settle = Math.sin(Math.PI * clamp((t - 0.82) / 0.18)) * 0.012 * stageH;
          pose = {
            x: lerp(f.pile.x, cab.x, m),
            y: lerp(f.pile.y, cab.y, m) - Math.sin(Math.PI * t) * 0.05 * stageH + settle,
            s: lerp(f.pile.s, 1, easeOut(t)) * (1 + 0.035 * Math.sin(Math.PI * t)),
            r: lerp(f.pile.r, 0, m),
          };
          // The struck-out label goes before the printed title comes, and
          // the title prints only once the folder has landed, so no title
          // is ever seen mid-flight or half-covered.
          scrawl = 1 - smooth(clamp((t - 0.1) / 0.3));
          printed = smooth(clamp((t - 0.85) / 0.15));
          mess = 1 - smooth(span(D, FLY_START + o * FLY_GAP - 0.2, 0.35));
          z = 10 + (N - i);
          shade = lerp(0.25 * (i / (N - 1)), clamp(i), m);
          if (verify && t > 0 && t < 1) state.push(`${i}:file:${t.toFixed(2)}`);
        } else {
          const depth = (j: number, at: number) => (j - at + N) % N;
          if (e > 0 && i === a) {
            // The front folder goes to the back: a small lift as it is
            // gripped, a drop out of sight (accelerating), then up behind
            // the stack into the last place (decelerating).
            const grip = 0.012 * stageH;
            let yy: number;
            if (e < 0.12) yy = -grip * Math.sin((Math.PI / 2) * (e / 0.12));
            else if (e < 0.5) yy = lerp(-grip, f.drop, easeIn((e - 0.12) / 0.38));
            else yy = lerp(f.drop, -(N - 1) * peek, easeOut((e - 0.5) / 0.5));
            pose = { x: 0, y: yy, s: 1, r: 0 };
            z = e < 0.5 ? 40 : 5;
            shade = e < 0.5 ? 0 : clamp((e - 0.5) / 0.5);
            state.push(`${i}:back:${e.toFixed(2)}`);
          } else {
            // The rest move forward one place, a beat behind.
            const d = depth(i, a) - (e > 0 ? smooth(clamp((e - 0.22) / 0.53)) : 0);
            pose = { x: 0, y: -d * peek, s: 1, r: 0 };
            z = 10 + Math.round((N - d) * 2);
            shade = clamp(d);
          }
        }

        f.section.style.transform = transformOf(pose);
        f.section.style.clipPath = crop > 0.5 ? `inset(-100vh 0 ${(f.bottom + crop).toFixed(1)}px 0 round 0 0 18px 18px)` : "";
        f.section.style.zIndex = String(z);
        f.section.style.setProperty("--shade", shade.toFixed(3));
        f.section.style.setProperty("--strike", strike.toFixed(3));
        f.section.style.setProperty("--scrawl", scrawl.toFixed(3));
        f.section.style.setProperty("--printed", printed.toFixed(3));

        // ----- Its sheets -----
        const out = clamp((y - f.outStart) / (f.outEnd - f.outStart));
        const back = clamp((y - f.returnStart) / (f.returnEnd - f.returnStart));
        const g = f.n > 1 ? Math.min(0.12, 0.5 / (f.n - 1)) : 0;
        const spread = 1 - (f.n - 1) * g;

        if (back > 0) {
          // Back into the folder, deepest sheet first.
          markCurrent(f, f.n - 1);
          f.cards.forEach((c, k) => {
            const d = (k + 1) % f.n;
            const t = clamp((back - (f.n - 1 - d) * g) / spread);
            overLip(f, c, f.inFolder[k], deckPose(f, d, k), 1 - t, k, d);
          });
          if (back < 1) state.push(`${i}:return:${back.toFixed(2)}`);
          return;
        }

        if (out < 1) markCurrent(f, 0);
        if (out <= 0) {
          // In the folder: stuffed in anyhow on the desk, squared up once filed.
          f.cards.forEach((c, k) => {
            const p = mess > 0 ? mixPose(f.inFolder[k], f.mess[k], mess) : f.inFolder[k];
            place(f, c, p, 5 + f.n - k, false);
          });
          return;
        }

        if (out < 1) {
          // Out of the folder together, front sheet leading.
          f.cards.forEach((c, k) => {
            overLip(f, c, f.inFolder[k], deckPose(f, k, k), clamp((out - k * g) / spread), k, k);
          });
          state.push(`${i}:out:${out.toFixed(2)}`);
          return;
        }

        // Shuffle: hold, then send the front sheet round to the back.
        const u = Math.max(0, (y - f.shuffleStart) / f.stepPx);
        const step = Math.min(f.n - 1, Math.floor(u));
        const frac = step >= f.n - 1 ? 0 : u - step;
        const t = smooth(clamp((frac - (1 - TRANSIT)) / TRANSIT));
        markCurrent(f, t < 0.5 ? step : (step + 1) % f.n);
        f.cards.forEach((c, k) => {
          if (k === step && t > 0) {
            const a0 = deckPose(f, 0, k);
            const b0 = deckPose(f, f.n - 1, k);
            // Out to the right, the side the deck fans to, clear of the title.
            const swing = Math.sin(Math.PI * t);
            const p = mixPose(a0, b0, t);
            p.x += (small ? 0.86 : 0.6) * f.W * swing;
            p.y -= 0.03 * f.H * swing;
            p.r += 5 * swing;
            place(f, c, p, t < 0.5 ? 60 : 25, t < 0.5);
          } else {
            const d = ((k - step + f.n) % f.n) - t;
            place(f, c, deckPose(f, d, k), 30 + f.n - Math.round(d), d < 0.5);
          }
        });
        state.push(`${i}:shuffle:${(step + t).toFixed(2)}`);
      });

      if (verify) {
        // The stage's own top too: it unpins and scrolls away at the end.
        state.push(`stage:${Math.round(stage.getBoundingClientRect().top)}`);
        cabinet.setAttribute("data-sc-verify-state", state.join("|"));
      }
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    // Once a frame at most: measure() forces layout.
    let resizeRaf = 0;
    const onResize = () => {
      if (!live || resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        if (!live) return;
        measure();
        update();
      });
    };

    // The scroll position at which a card is at the front of its deck and holding.
    const targetFor = (f: File, card: number) => f.shuffleStart + (card + 0.05) * f.stepPx;

    // Tabs and the header jump straight there: a smooth scroll would play
    // the whole cabinet in fast-forward on the way.
    const onClick = (e: MouseEvent) => {
      if (!live) return;
      const target = e.target as HTMLElement;
      const goto = target.closest<HTMLElement>("[data-goto]");
      if (goto) {
        const f = files.find((x) => x.section.contains(goto));
        if (f) scrollTo({ top: targetFor(f, Number(goto.dataset.goto)), behavior: "instant" });
        return;
      }
      const link = target.closest<HTMLAnchorElement>("a[href^='#']");
      const f = link && files.find((x) => `#${x.section.id}` === link.getAttribute("href"));
      if (!f) return;
      e.preventDefault();
      history.pushState(null, "", `#${f.section.id}`);
      scrollTo({ top: targetFor(f, 0), behavior: "instant" });
    };

    // Tabbing into a folder brings it to the front; tabbing into a sheet
    // brings that sheet to the front. Positions update before the browser
    // checks whether the focused element is on screen.
    const onFocus = (e: FocusEvent) => {
      if (!live) return;
      const target = e.target as HTMLElement;
      const f = files.find((x) => x.section.contains(target));
      if (!f) return;
      const card = target.closest<HTMLElement>("[data-card]");
      const y = scrollY;
      if (card) {
        const k = f.cards.indexOf(card);
        const showing = y >= f.shuffleStart && y < f.returnStart;
        if (showing && card.hasAttribute("data-front")) return;
        scrollTo({ top: targetFor(f, k), behavior: "instant" });
      } else {
        if (y >= f.enterEnd && y < f.returnStart) return;
        scrollTo({ top: targetFor(f, 0), behavior: "instant" });
      }
      update();
    };

    const onHash = () => {
      if (!live) return;
      const f = files.find((x) => `#${x.section.id}` === location.hash);
      if (f) scrollTo({ top: targetFor(f, 0), behavior: "instant" });
    };

    const enable = () => {
      if (live) return;
      live = true;
      files = collect();
      cabinet.classList.add("is-live");
      if (verify) {
        const markAt = () => {
          const m = document.createElement("div");
          m.className = "sc-mark";
          m.setAttribute("data-sc-act", "pin");
          m.setAttribute("aria-hidden", "true");
          cabinet.appendChild(m);
          return m;
        };
        deskMark = markAt();
        for (const f of files) f.mark = markAt();
      }
      measure();
      update();
      const f = files.find((x) => `#${x.section.id}` === location.hash);
      if (f) scrollTo({ top: targetFor(f, 0), behavior: "instant" });
    };

    const disable = () => {
      if (!live) return;
      live = false;
      cabinet.classList.remove("is-live");
      cabinet.style.removeProperty("height");
      stage.style.removeProperty("transform");
      cabinet.querySelectorAll(".sc-mark").forEach((m) => m.remove());
      deskMark = undefined;
      for (const el of [...slips, pc, title]) el?.removeAttribute("style");
      stage.style.removeProperty("background-color");
      for (const f of files) {
        for (const el of f.lit) el.removeAttribute("style");
        f.section.removeAttribute("style");
        f.section.style.setProperty("--i", String(files.indexOf(f)));
        f.section.style.setProperty("--tab", String(files.indexOf(f)));
        for (const c of f.cards) {
          c.removeAttribute("style");
          c.removeAttribute("data-front");
        }
      }
    };

    // The way back from the one-page view, pointed at whichever folder is in view.
    // Not offered under reduced motion, where the cabinet would not move anyway.
    const back = cabinet.querySelector<HTMLAnchorElement>("[data-plain-back]");
    const inView = plain
      ? new IntersectionObserver(
          (entries) => {
            for (const e of entries) if (e.isIntersecting && back) back.href = `?#${e.target.id}`;
          },
          { rootMargin: "-45% 0px -45% 0px" },
        )
      : null;
    if (inView) for (const s of stage.querySelectorAll("[data-file]")) inView.observe(s);
    const sync = () => {
      cabinet.classList.toggle("is-plain", plain && !reduce.matches);
      return reduce.matches || short.matches || plain ? disable() : enable();
    };
    sync();
    // Arriving on the plain page from the desk's link: go to the folder asked for.
    if (plain && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    // Headless captures do not always run a frame between a jump and the
    // read, so under ?sc-verify the state also follows scrollY on a timer.
    let lastY = -1;
    const poll = verify
      ? setInterval(() => {
          if (scrollY !== lastY) {
            lastY = scrollY;
            update();
          }
        }, 30)
      : 0;
    if (verify) document.documentElement.classList.add("sc-ready");

    // Fonts and images change heights after first paint.
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);

    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", onResize);
    reduce.addEventListener("change", sync);
    short.addEventListener("change", sync);
    document.addEventListener("click", onClick);
    cabinet.addEventListener("focusin", onFocus);
    addEventListener("hashchange", onHash);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      inView?.disconnect();
      clearInterval(poll);
      ro.disconnect();
      removeEventListener("scroll", request);
      removeEventListener("resize", onResize);
      reduce.removeEventListener("change", sync);
      short.removeEventListener("change", sync);
      document.removeEventListener("click", onClick);
      cabinet.removeEventListener("focusin", onFocus);
      removeEventListener("hashchange", onHash);
      disable();
    };
  }, [steps]);

  return null;
}
