"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Keep in step with the matching @media block in story-page.module.css.
const MOTION_QUERY = "(prefers-reduced-motion: no-preference) and (min-height: 480px)";

const SHAKE = [
  { transform: "none" },
  { transform: "translate(-9px, 7px) rotate(-0.4deg)" },
  { transform: "translate(8px, -5px) rotate(0.3deg)" },
  { transform: "translate(-4px, 3px)" },
  { transform: "none" },
];

/**
 * Scroll animations for the story page. Each [data-track] holds the screen while you scroll.
 * This writes --p (0 to 1) on its stage, and marks every [data-at="0.4"] inside with data-in
 * once the scroll passes that point. The stylesheet decides what moves. [data-slam] parts
 * also shake the page when they land.
 */
export function useStoryMotion(root: RefObject<HTMLElement | null>) {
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

      const timers: number[] = [];
      el.querySelectorAll<HTMLElement>("[data-track]").forEach((track) => {
        const stage = track.firstElementChild as HTMLElement;
        const beats = [...track.querySelectorAll<HTMLElement>("[data-at]")].map((node) => ({ node, at: Number(node.dataset.at) }));
        let ready = false; // no shaking for parts that are already in place on load

        const draw = ({ progress }: { progress: number }) => {
          stage.style.setProperty("--p", progress.toFixed(4));
          for (const { node, at } of beats) {
            const on = progress >= at;
            if (on === node.hasAttribute("data-in")) continue;
            node.toggleAttribute("data-in", on);
            if (on && ready && node.hasAttribute("data-slam")) {
              timers.push(window.setTimeout(() => stage.animate(SHAKE, { duration: 260, easing: "ease-out" }), 170));
            }
          }
        };
        const trigger = ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", onUpdate: draw, onRefresh: draw });
        draw(trigger);
        ready = true;
      });

      let alive = true;
      document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());
      return () => {
        alive = false;
        timers.forEach(clearTimeout);
        gsap.ticker.remove(tick);
        lenis.destroy();
        el.querySelectorAll("[data-in]").forEach((node) => node.removeAttribute("data-in"));
      };
    });

    return () => mm.revert();
  }, [root]);
}
