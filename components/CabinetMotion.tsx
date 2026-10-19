"use client";

import { useEffect } from "react";

/*
  Drives the filing cabinet. The markup is server-rendered and reads on its
  own as folders with their cards beside them; this adds `is-live` and turns
  the cabinet into one sticky stage. Per folder, scroll plays:
  1. the folder slides up over the one before it (earlier tabs stay visible)
  2. all of its cards slide out of the folder together into a deck
  3. each step of scroll sends the front card round to the back of the deck
  4. the deck goes back into the folder as the next folder arrives
  Off under prefers-reduced-motion, where the static layout stays.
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
  // Geometry, relative to the section.
  W: number;
  H: number;
  x0: number;
  y0: number;
  front: Rect;
  rise: number;
  inFolder: Pose[];
  tilt: number[];
  mark?: HTMLElement;
};

const ENTER = 0.85; // viewport heights for a folder to slide up
const OUT = 0.65; // for its cards to come out
const RETURN_LAST = 0.6; // for the last deck to go back in
const TRANSIT = 0.55; // share of each shuffle step spent moving; the rest holds
const TAIL = 0.5; // hold on the last card, as a share of a step
const LIFT = 0.45; // for the stack to rise fully into view at the end (stacked layout)

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function CabinetMotion({ steps }: { steps: number[] }) {
  useEffect(() => {
    const cabinet = document.querySelector<HTMLElement>("[data-cabinet]");
    const stage = cabinet?.querySelector<HTMLElement>("[data-stage]");
    if (!cabinet || !stage) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)");
    const verify = new URLSearchParams(location.search).has("sc-verify");
    let files: File[] = [];
    let stageH = 0;
    // Stacked layout: the docked folders hang below the stage. Before the
    // stage lets go, the stack rises by that much so nothing is cut off.
    let lift = 0;
    let liftStart = Infinity;
    let liftEnd = Infinity;
    let raf = 0;
    let live = false;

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
          rise: 0,
          inFolder: [],
          // A fixed, slightly different lean for every sheet.
          tilt: cards.map((_, k) => (((k * 37) % 7) - 3) * 0.28),
        };
      });

    const rel = (el: Element, base: DOMRect): Rect => {
      const r = el.getBoundingClientRect();
      return { l: r.left - base.left, t: r.top - base.top, r: r.right - base.left, b: r.bottom - base.top };
    };

    const measure = () => {
      stageH = stage.offsetHeight;
      const small = narrow.matches;
      const top = cabinet.getBoundingClientRect().top + scrollY;
      let y = top;

      files.forEach((f, i) => {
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
        // Enough to start just below the stage, wherever the folder docks.
        f.rise = stageH - folder.t + 40;

        for (const c of f.cards) {
          c.style.left = `${deck.l}px`;
          c.style.top = `${deck.t}px`;
          c.style.width = `${f.W}px`;
          c.style.height = `${f.H}px`;
        }

        // Sheets sit inside the folder with their top edges showing above
        // the front panel, staggered like real paper.
        const inset = small ? 12 : 16;
        const lip = front.t - backTop; // room below the back panel's top edge
        // Fit inside the folder both ways, so nothing pokes out below it.
        const s = Math.min(1, (front.r - front.l - inset * 2) / f.W, (front.b - front.t - 6) / f.H);
        f.inFolder = f.cards.map((_, k) => {
          const show = Math.min(Math.max(6, lip), 8 + ((k * 5) % 6) * 3);
          return {
            x: front.l + inset + ((k * 3) % 5) * 1.5 - f.x0,
            y: front.t - show - f.y0,
            s,
            r: f.tilt[k] * 0.6,
          };
        });

        // Timeline.
        if (i > 0) {
          f.enterStart = y;
          f.enterEnd = y + ENTER * stageH;
          const prev = files[i - 1];
          prev.returnStart = y;
          prev.returnEnd = y + ENTER * 0.6 * stageH;
          y = f.enterEnd;
        } else {
          f.enterStart = f.enterEnd = top;
        }
        f.outStart = y;
        f.outEnd = y + OUT * stageH;
        f.stepPx = f.stepVh * stageH;
        f.shuffleStart = f.outEnd;
        y = f.shuffleStart + (f.n - 1 + TAIL) * f.stepPx;
      });

      const last = files[files.length - 1];
      last.returnStart = y;
      last.returnEnd = y + RETURN_LAST * stageH;
      const lastFolder = rel(last.section.querySelector("[data-folder]")!, last.section.getBoundingClientRect());
      const hang = lastFolder.b - stageH;
      lift = hang > 0 ? hang + 32 : 0;
      liftStart = last.returnEnd;
      liftEnd = liftStart + (lift ? LIFT * stageH : 0);
      y = liftEnd + 0.15 * stageH;
      const height = `${Math.round(y - top + stageH)}px`;
      if (cabinet.style.height !== height) cabinet.style.height = height;

      if (verify) {
        const u = (v: number) => +((v - top) / stageH).toFixed(3);
        cabinet.dataset.scTimeline = JSON.stringify(
          files.map((f) => ({ out: u(f.outStart), shuffle: u(f.shuffleStart), step: +f.stepVh.toFixed(3), n: f.n })),
        );
      }

      files.forEach((f, i) => {
        if (!f.mark) return;
        const start = i === 0 ? top : f.enterStart;
        const end = i < files.length - 1 ? files[i + 1].enterStart : y;
        f.mark.style.top = `${start - top}px`;
        f.mark.style.height = `${end - start + stageH}px`;
      });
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

    const between = (a: Pose, b: Pose, t: number, lift: number, spin: number): Pose => {
      const k = Math.sin(Math.PI * t);
      return {
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t) - lift * k,
        s: lerp(a.s, b.s, t),
        r: lerp(a.r, b.r, t) + spin * k,
      };
    };

    const overlapsFront = (f: File, p: Pose) => {
      const l = f.x0 + p.x;
      const t = f.y0 + p.y;
      return l < f.front.r - 1 && l + f.W * p.s > f.front.l && t < f.front.b && t + f.H * p.s > f.front.t + 1;
    };

    const place = (c: HTMLElement, p: Pose, z: number, front: boolean) => {
      c.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.r.toFixed(2)}deg) scale(${p.s.toFixed(4)})`;
      c.style.zIndex = String(z);
      c.toggleAttribute("data-front", front);
    };

    const update = () => {
      raf = 0;
      if (!live) return;
      const y = scrollY;
      const small = narrow.matches;
      const state: string[] = [];
      const entered = files.map((f, i) =>
        i === 0 ? 1 : clamp((y - f.enterStart) / Math.max(1, f.enterEnd - f.enterStart)),
      );

      files.forEach((f, i) => {
        const e = entered[i];
        // Waiting folders sit just below the stage rather than hidden, so
        // their links stay in the tab order.
        f.section.style.transform = e < 1 ? `translate3d(0, ${((1 - easeOut(e)) * f.rise).toFixed(1)}px, 0)` : "";
        let cover = 0;
        for (let j = i + 1; j < files.length; j++) cover += entered[j];
        f.section.style.setProperty("--shade", clamp(cover).toFixed(3));
        if (e > 0 && e < 1) state.push(`${i}:in:${e.toFixed(2)}`);

        const out = clamp((y - f.outStart) / (f.outEnd - f.outStart));
        const back = clamp((y - f.returnStart) / (f.returnEnd - f.returnStart));
        const g = f.n > 1 ? Math.min(0.12, 0.5 / (f.n - 1)) : 0;
        const span = 1 - (f.n - 1) * g;

        if (back > 0) {
          // Back into the folder, deepest sheet first.
          f.cards.forEach((c, k) => {
            const d = (k + 1) % f.n;
            const t = smooth(clamp((back - (f.n - 1 - d) * g) / span));
            const p = between(deckPose(f, d, k), f.inFolder[k], t, small ? 0 : 0.05 * f.H, small ? 0 : -2);
            place(c, p, overlapsFront(f, p) ? 5 + f.n - k : 30 + f.n - d, false);
          });
          state.push(`${i}:back:${back.toFixed(2)}`);
          return;
        }

        if (out < 1) {
          // Out of the folder together, front sheet leading.
          f.cards.forEach((c, k) => {
            const t = smooth(clamp((out - k * g) / span));
            const p = between(f.inFolder[k], deckPose(f, k, k), t, small ? 0 : 0.07 * f.H, small ? 0 : 2);
            place(c, p, overlapsFront(f, p) ? 5 + f.n - k : 30 + f.n - k, false);
          });
          state.push(`${i}:out:${out.toFixed(2)}`);
          return;
        }

        // Shuffle: hold, then send the front sheet round to the back.
        const u = Math.max(0, (y - f.shuffleStart) / f.stepPx);
        const step = Math.min(f.n - 1, Math.floor(u));
        const frac = step >= f.n - 1 ? 0 : u - step;
        const t = smooth(clamp((frac - (1 - TRANSIT)) / TRANSIT));
        f.cards.forEach((c, k) => {
          if (k === step && t > 0) {
            const a = deckPose(f, 0, k);
            const b = deckPose(f, f.n - 1, k);
            const p = between(a, b, t, (small ? 0.03 : 0.06) * f.H, -6);
            p.x -= (small ? 0.78 : 0.56) * f.W * Math.sin(Math.PI * t);
            place(c, p, t < 0.5 ? 60 : 25, t < 0.5);
          } else {
            const d = ((k - step + f.n) % f.n) - t;
            place(c, deckPose(f, d, k), 30 + f.n - Math.round(d), d < 0.5);
          }
        });
        state.push(`${i}:shuffle:${(step + t).toFixed(2)}`);
      });

      const l = lift && y > liftStart ? smooth(clamp((y - liftStart) / (liftEnd - liftStart))) * lift : 0;
      stage.style.transform = l ? `translate3d(0, ${(-l).toFixed(1)}px, 0)` : "";

      if (verify) {
        state.push(`lift:${l.toFixed(0)}`);
        // The stage's own top too: it unpins and scrolls away at the end.
        state.push(`stage:${Math.round(stage.getBoundingClientRect().top)}`);
        cabinet.setAttribute("data-sc-verify-state", state.join("|"));
      }
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const onResize = () => {
      if (!live) return;
      measure();
      request();
    };

    // The scroll position at which a card is at the front of its deck and holding.
    const targetFor = (f: File, card: number) => f.shuffleStart + (card + 0.05) * f.stepPx;

    const onClick = (e: MouseEvent) => {
      if (!live) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#']");
      const f = a && files.find((x) => `#${x.section.id}` === a.getAttribute("href"));
      if (!f) return;
      e.preventDefault();
      history.pushState(null, "", `#${f.section.id}`);
      scrollTo({ top: targetFor(f, 0), behavior: "smooth" });
    };

    // Tabbing into a folder brings it to the top; tabbing into a sheet brings
    // that sheet to the front. Positions update before the browser checks
    // whether the focused element is on screen.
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
        for (const f of files) {
          const m = document.createElement("div");
          m.className = "sc-mark";
          m.setAttribute("data-sc-act", "pin");
          m.setAttribute("aria-hidden", "true");
          cabinet.appendChild(m);
          f.mark = m;
        }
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
      for (const f of files) {
        f.section.style.removeProperty("transform");
        f.section.style.removeProperty("--shade");
        for (const c of f.cards) {
          c.removeAttribute("style");
          c.removeAttribute("data-front");
        }
      }
    };

    const sync = () => (reduce.matches ? disable() : enable());
    sync();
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
    document.addEventListener("click", onClick);
    cabinet.addEventListener("focusin", onFocus);
    addEventListener("hashchange", onHash);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(poll);
      ro.disconnect();
      removeEventListener("scroll", request);
      removeEventListener("resize", onResize);
      reduce.removeEventListener("change", sync);
      document.removeEventListener("click", onClick);
      cabinet.removeEventListener("focusin", onFocus);
      removeEventListener("hashchange", onHash);
      disable();
    };
  }, [steps]);

  return null;
}
