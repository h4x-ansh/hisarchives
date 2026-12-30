"use client";

import { useEffect, useRef } from "react";

const clickable = 'a[href], button:not(:disabled), summary, [role="button"]';
const GAP = 6; // space between the thing and the corners

/** Four corners that fly from the cursor and lock onto the link or button under it. Mouse only. */
export function AimLock() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = box.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let target: Element | null = null;
    let frame = 0;
    let last = 0;
    let press = 0; // 1 right after a click, then back to 0
    const now = { x: 0, y: 0, w: 0, h: 0 };

    const stop = () => {
      target = null;
      cancelAnimationFrame(frame);
      frame = 0;
      el.removeAttribute("data-on");
    };
    const draw = (t: number) => {
      const r = target?.isConnected ? target.getBoundingClientRect() : null;
      if (!r?.width) return stop();
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      const k = still.matches ? 1 : 1 - Math.exp(-dt * 24);
      press = still.matches ? 0 : press * Math.exp(-dt * 13);
      const gap = GAP - press * 7;
      now.x += (r.left - gap - now.x) * k;
      now.y += (r.top - gap - now.y) * k;
      now.w += (r.width + gap * 2 - now.w) * k;
      now.h += (r.height + gap * 2 - now.h) * k;
      el.style.transform = `translate(${now.x}px, ${now.y}px)`;
      el.style.width = `${now.w}px`;
      el.style.height = `${now.h}px`;
      frame = requestAnimationFrame(draw);
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const found = (e.target as Element).closest?.(clickable) ?? null;
      if (found === target) return;
      const r = found?.getBoundingClientRect();
      // nothing to lock onto, or too big to aim at
      if (!found || !r || r.width > innerWidth * 0.6 || r.height > innerHeight * 0.75) return stop();
      if (!target) Object.assign(now, { x: e.clientX - 34, y: e.clientY - 34, w: 68, h: 68 });
      target = found;
      el.setAttribute("data-on", "");
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    const down = () => (press = 1);
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerdown", down);
    document.documentElement.addEventListener("pointerleave", stop);
    return () => {
      stop();
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerdown", down);
      document.documentElement.removeEventListener("pointerleave", stop);
    };
  }, []);

  return (
    <div ref={box} className="aim-lock" aria-hidden>
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
