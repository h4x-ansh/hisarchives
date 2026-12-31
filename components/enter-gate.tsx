"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./identity-page.module.css";

/** "Click to enter" over the home page. That click is also what lets the browser play the song (site-song.tsx). */
export function EnterGate() {
  const gate = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<"shut" | "opening" | "gone">("shut");

  // Not for someone who has already clicked around the site, or who came for one part of the page.
  useLayoutEffect(() => {
    if (navigator.userActivation?.hasBeenActive || location.hash) setState("gone");
  }, []);

  // Until then the page behind can't be scrolled or reached with the keyboard.
  useEffect(() => {
    const el = gate.current;
    if (state !== "shut" || !el) return;
    const behind = [...el.parentElement!.children].filter((c): c is HTMLElement => c instanceof HTMLElement && c !== el);
    behind.forEach((c) => (c.inert = true));
    el.focus({ preventScroll: true });
    const hold = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const keys = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key)) e.preventDefault();
      if (navigator.userActivation?.hasBeenActive) setState("opening"); // the song starts on any key, so open with it
    };
    el.addEventListener("wheel", hold, { passive: false });
    el.addEventListener("touchmove", hold, { passive: false });
    window.addEventListener("keydown", keys);
    return () => {
      behind.forEach((c) => (c.inert = false));
      el.removeEventListener("wheel", hold);
      el.removeEventListener("touchmove", hold);
      window.removeEventListener("keydown", keys);
    };
  }, [state]);

  useEffect(() => {
    if (state !== "opening") return;
    const id = window.setTimeout(() => setState("gone"), 900); // as long as the fade in the stylesheet
    return () => window.clearTimeout(id);
  }, [state]);

  if (state === "gone") return null;
  return (
    <button ref={gate} type="button" className={s.gate} data-opening={state === "opening" || undefined} onPointerUp={() => setState("opening")} onClick={() => setState("opening")}>
      <span>Click to enter</span>
    </button>
  );
}
