"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Keep in step with the matching @media blocks in journal-page.module.css.
const BOOK_QUERY = "(prefers-reduced-motion: no-preference) and (min-height: 480px)";
const ONE_PAGE_QUERY = "(max-width: 760px)"; // phones look at one page at a time

const BEND = 68; // degrees of curl in the middle of a turn
const LEFT_STOP = 0.53; // on phones, where the left page is in view

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const part = (t: number, from: number, to: number) => smooth(clamp((t - from) / (to - from)));

type Callbacks = {
  onActive: (sheet: number) => void;
  onSpread: (spread: number) => void;
  onArrive: (spread: number) => void;
  onEnd: (atEnd: boolean) => void;
};

/**
 * Scrolling turns the pages. The scroll position is the only state: position 2.5 means
 * sheet 2 is half way over. Buttons, arrow keys and swipes just scroll to the next stop.
 */
export function useBookMotion(root: RefObject<HTMLElement | null>, turns: number, { onActive, onSpread, onArrive, onEnd }: Callbacks) {
  const goTo = useRef<(position: number) => void>(() => {});
  const stepBy = useRef<(dir: 1 | -1) => void>(() => {});

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();

    mm.add({ book: BOOK_QUERY, onePage: ONE_PAGE_QUERY }, (ctx) => {
      if (!ctx.conditions?.book) return;
      const onePage = Boolean(ctx.conditions.onePage);
      const book = el.querySelector<HTMLElement>("[data-book]");
      if (!book) return;

      const lenis = new Lenis({ lerp: 0.1 });
      const last = { active: -1, spread: -1, arrived: -1, end: false };
      let position = 0;

      let drawn = "";
      const draw = () => {
        const i = Math.min(Math.floor(position), turns - 1);
        const t = position - i;
        // On phones the camera follows the turning page to the left, rests there, then moves to the right page.
        // The cover only opens onto the right page: there is nothing to read behind it.
        const panning = onePage && i > 0;
        const f = panning ? part(t, 0.06, 0.42) : part(t, 0.14, 0.86);
        // 1 looks at the right page, 0 at the left page
        const pan = panning ? 1 - f + part(t, 0.64, 0.94) : 1;

        // Nothing moved and the same sheets are in the page: skip the work.
        const key = `${position.toFixed(5)}|${last.active}|${book.childElementCount}|${book.querySelector("[data-bend]")?.getAttribute("data-bend")}`;
        if (key === drawn) return;
        drawn = key;

        // React keeps the right sheets in the page. Tell it only when something changes.
        const active = f === 1 ? Math.min(i + 1, turns) : i;
        if (active !== last.active) onActive((last.active = active));
        const spread = f >= 0.5 ? i + 1 : i;
        if (spread !== last.spread) onSpread((last.spread = spread));
        const arrived = f === 0 ? i : f === 1 && (!panning || t > 0.85) ? i + 1 : last.arrived;
        if (arrived !== last.arrived) onArrive((last.arrived = arrived));
        const end = position > turns - 0.2;
        if (end !== last.end) onEnd((last.end = end));

        const open = i === 0 ? f : 1;
        book.style.setProperty("--open", open.toFixed(4));
        book.style.setProperty("--pan", pan.toFixed(4));

        const turning = f > 0 && f < 1;
        const bend = turning ? book.querySelector<HTMLElement>(`[data-bend="${i}"]`) : null;
        book.querySelectorAll<HTMLElement>("[data-sheet]").forEach((sheet) => {
          const j = Number(sheet.dataset.sheet);
          const over = j < i ? 1 : j > i ? 0 : f;
          const z = over === 1 ? 2 - (i - j) * 0.6 : over === 0 ? 2 - (j - i) * 0.6 : 3;
          sheet.style.transform = `translateZ(${z}px) rotateY(${-180 * over}deg)`;
          const covered = j < i - 1 || (j === i - 1 && f === 1) || j > i + 1;
          sheet.style.visibility = covered || (j === i && bend) ? "hidden" : "visible";
        });

        book.querySelectorAll<HTMLElement>("[data-bend]").forEach((b) => (b.style.visibility = b === bend ? "visible" : "hidden"));
        if (bend) {
          const strips = bend.querySelectorAll<HTMLElement>("[data-strip]");
          const curl = BEND * Math.sin(Math.PI * f); // the free edge trails behind the spine
          const each = curl / (strips.length - 1);
          let angle = -180 * f - curl * 0.4;
          strips.forEach((strip, k) => {
            strip.style.transform = `rotateY(${k === 0 ? angle : each}deg)`;
            if (k > 0) angle += each;
            // Paper darkens as it stands up and turns away from the lamp.
            const dark = Math.sin((-angle * Math.PI) / 180);
            const [a, b] = strip.querySelectorAll<HTMLElement>(":scope > div > [data-shade]");
            a.style.opacity = (dark * 0.38).toFixed(3);
            b.style.opacity = (dark * 0.2).toFixed(3);
          });
        }
      };

      const trigger = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => (position = self.progress * turns),
        onRefresh: (self) => (position = self.progress * turns),
      });

      const tick = (time: number) => {
        lenis.raf(time * 1000);
        draw();
      };
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const stops: number[] = [];
      for (let k = 0; k <= turns; k++) {
        if (onePage && k > 1) stops.push(k - 1 + LEFT_STOP);
        stops.push(k);
      }
      let target: number | null = null;
      const scrollToPosition = (to: number) => {
        target = to;
        const far = Math.abs(to - position);
        lenis.scrollTo(trigger.start + (to / turns) * (trigger.end - trigger.start), {
          duration: Math.min(3, 0.75 + far * 0.55),
          easing: (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2),
          onComplete: () => (target = null),
        });
      };
      goTo.current = scrollToPosition;
      stepBy.current = (dir) => {
        const from = target ?? position; // quick presses add up
        const next = dir > 0 ? stops.find((p) => p > from + 0.03) : stops.findLast((p) => p < from - 0.03);
        if (next !== undefined) scrollToPosition(next);
      };

      // Swipe sideways to turn a page
      let start: Touch | null = null;
      const down = (e: TouchEvent) => (start = e.touches.length === 1 ? e.touches[0] : null);
      const up = (e: TouchEvent) => {
        if (!start) return;
        const dx = e.changedTouches[0].clientX - start.clientX;
        const dy = e.changedTouches[0].clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.6) {
          // Lenis stops any scroll when the finger lifts, so start just after that.
          window.setTimeout(() => stepBy.current(dx < 0 ? 1 : -1), 30);
        }
      };
      const cancelTarget = () => (target = null);
      el.addEventListener("touchstart", down, { passive: true });
      el.addEventListener("touchend", up, { passive: true });
      window.addEventListener("wheel", cancelTarget, { passive: true });

      let alive = true;
      document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());

      return () => {
        alive = false;
        el.removeEventListener("touchstart", down);
        el.removeEventListener("touchend", up);
        window.removeEventListener("wheel", cancelTarget);
        gsap.ticker.remove(tick);
        lenis.destroy();
        goTo.current = () => {};
        stepBy.current = () => {};
      };
    });

    return () => mm.revert();
  }, [root, turns, onActive, onSpread, onArrive, onEnd]);

  const go = useCallback((position: number) => goTo.current(position), []);
  const step = useCallback((dir: 1 | -1) => stepBy.current(dir), []);
  return { go, step };
}
