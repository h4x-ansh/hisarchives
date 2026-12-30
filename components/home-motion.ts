"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Keep in step with the matching @media block in identity-page.module.css.
export const MOTION_QUERY = "(prefers-reduced-motion: no-preference) and (min-height: 480px)";

const HOLD = 0.7; // how long a poster stays before the next one opens
const OPEN = 1; // how long the circle takes to open

/**
 * Scroll animations for the home page. GSAP only writes CSS variables
 * (--p, --in, --fill), and the stylesheet decides what they move.
 */
export function useHomeMotion(root: RefObject<HTMLElement | null>) {
  const jump = useRef<(index: number) => void>(() => {});

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const mm = gsap.matchMedia();
    mm.add(MOTION_QUERY, () => {
      const find = <T extends HTMLElement>(q: string) => gsap.utils.toArray<T>(q, el);

      const lenis = new Lenis({ lerp: 0.11, anchors: true });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // 1. The camera moves into the opening scene while night falls.
      const intro = find("[data-intro]")[0];
      if (intro) {
        gsap.fromTo(
          intro.firstElementChild,
          { "--p": 0 },
          { "--p": 1, ease: "none", scrollTrigger: { trigger: intro, start: "top top", end: "bottom bottom", scrub: true } }
        );
      }

      // 2. Words light up as you read down the page.
      find("[data-lit]").forEach((block) => {
        gsap.fromTo(
          block.querySelectorAll("[data-word]"),
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            duration: 0.4,
            scrollTrigger: { trigger: block, start: "top 88%", end: "bottom 58%", scrub: 0.3 },
          }
        );
      });
      find("[data-rise]").forEach((item) => {
        gsap.fromTo(
          item,
          { "--p": 0 },
          { "--p": 1, ease: "none", scrollTrigger: { trigger: item, start: "top bottom", end: "center 55%", scrub: 0.3 } }
        );
      });

      // 3. The screen holds while each poster opens out of its own sun.
      const track = find("[data-stage]")[0];
      const posters = find("[data-poster]");
      const bars = find("[data-bar]");
      const stops = posters.map((_, i) => i * (OPEN + HOLD) + HOLD / 2);
      const setActive = (now: number) => {
        // A poster takes over once its circle is mostly open.
        const active = posters.reduce((last, _, i) => (now >= i * (OPEN + HOLD) - OPEN * 0.4 ? i : last), 0);
        posters.forEach((p, i) => p.toggleAttribute("data-active", i === active));
        bars.forEach((b, i) => (i === active ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
      };
      if (track) {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: true },
          onUpdate: () => setActive(tl.time()),
        });
        posters.forEach((poster, i) => {
          const start = i * (OPEN + HOLD);
          if (i > 0) tl.fromTo(poster, { "--in": 0 }, { "--in": 1, duration: OPEN, ease: "power2.inOut" }, start - OPEN);
          tl.fromTo(bars[i], { "--fill": 0 }, { "--fill": 1, duration: HOLD + (i < posters.length - 1 ? OPEN * 0.6 : 0) }, start);
        });
        setActive(0);

        const total = tl.duration();
        jump.current = (i) => {
          const st = tl.scrollTrigger;
          if (st) lenis.scrollTo(st.start + (stops[i] / total) * (st.end - st.start), { duration: 1.4 });
        };
      }
      // Keyboard users: bring a covered poster forward when it gets focus.
      const onFocus = (e: FocusEvent) => {
        const target = e.target as HTMLElement;
        const i = posters.findIndex((p) => p.contains(target));
        if (i >= 0 && target.matches(":focus-visible") && !posters[i].hasAttribute("data-active")) jump.current(i);
      };
      el.addEventListener("focusin", onFocus);

      // 4. The moon rises behind the man on the hill.
      find("[data-ending]").forEach((ending) => {
        gsap.fromTo(
          ending,
          { "--p": 0 },
          { "--p": 1, ease: "none", scrollTrigger: { trigger: ending, start: "top 85%", end: "bottom bottom", scrub: 0.4 } }
        );
      });

      let alive = true;
      document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());

      return () => {
        alive = false;
        el.removeEventListener("focusin", onFocus);
        gsap.ticker.remove(tick);
        lenis.destroy();
        posters.forEach((p) => p.removeAttribute("data-active"));
        jump.current = () => {};
      };
    });

    return () => mm.revert();
  }, [root]);

  return useCallback((index: number) => jump.current(index), []);
}
