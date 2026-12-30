"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Keep both in step with the matching @media blocks in archive-page.module.css.
const MOTION_QUERY = "(prefers-reduced-motion: no-preference) and (min-height: 480px)";
const SHELF_QUERY = "(prefers-reduced-motion: no-preference) and (min-width: 761px) and (min-height: 640px)";

/**
 * Scroll animations for the archives page. GSAP only writes --p (0 to 1) and the
 * stylesheet decides what moves. onShelf gets the shelf's progress, or null when
 * the shelf is not holding the screen (phones, reduced motion).
 */
export function useArchiveMotion(root: RefObject<HTMLElement | null>, onShelf: (progress: number | null) => void) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();

    mm.add(MOTION_QUERY, () => {
      const lenis = new Lenis({ lerp: 0.11 });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Night falls and the ship leaves; at the end the moon rises and the ship arrives.
      const run = (track: string, target: string, start: string, scrub: boolean | number) =>
        gsap.fromTo(
          el.querySelector(target),
          { "--p": 0 },
          { "--p": 1, ease: "none", scrollTrigger: { trigger: el.querySelector(track), start, end: "bottom bottom", scrub } }
        );
      run("[data-intro]", "[data-scene]", "top top", true);
      run("[data-ending]", "[data-ending]", "top 80%", 0.4);

      let alive = true;
      document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());
      return () => {
        alive = false;
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });

    // The screen holds on the shelf while the drawers open one after another.
    mm.add(SHELF_QUERY, () => {
      const track = el.querySelector("[data-shelf]");
      if (!track) return;
      ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => onShelf(self.progress),
        onRefresh: (self) => onShelf(self.progress),
      });
      return () => onShelf(null);
    });

    return () => mm.revert();
  }, [root, onShelf]);
}
