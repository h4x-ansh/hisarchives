"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// The song behind every page except /live, which has its own player. To change it, replace public/music/site.mp3.
const SONG = "/music/site.mp3";
const VOLUME = 0.6;
const QUIETER = 0.7; // each time round it plays at 70% of the time before...
const LOWEST = 0.1; // ...but never below this
const FADE = 1.2; // seconds: coming in, going out, and where the song starts over

/** Starts on the first click, tap or key (on the home page that is "Click to enter"): browsers don't allow sound before one. Rests while the tab is hidden. */
export function SiteSong() {
  const quiet = usePathname() === "/live";
  const wanted = useRef(!quiet);
  const update = useRef(() => {});

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    audio.src = SONG;
    audio.volume = 0;
    let allowed = false;
    let fade = 0; // 0 silent, 1 fully in
    let last = 0;
    let volume = VOLUME;
    let was = 0; // where the song was a moment ago
    let timer = 0;

    const step = () => {
      const now = performance.now();
      const by = (now - last) / 1000 / FADE;
      last = now;
      fade = Math.max(0, Math.min(1, fade + (wanted.current ? by : -by)));
      if (audio.currentTime < was - 1) volume = Math.max(LOWEST, volume * QUIETER); // it started over
      was = audio.currentTime;
      const left = (audio.duration || Infinity) - audio.currentTime;
      audio.volume = volume * Math.max(0, Math.min(fade, audio.currentTime / FADE, left / FADE));
      if (!fade && !wanted.current) rest();
    };
    const rest = () => {
      window.clearInterval(timer);
      timer = 0;
      audio.pause();
    };
    update.current = () => {
      if (document.hidden) return rest();
      if (!allowed || !wanted.current || timer) return;
      last = performance.now();
      timer = window.setInterval(step, 30);
      audio.play().catch(rest);
    };

    const gestures = ["pointerup", "click", "keydown"] as const;
    const first = () => {
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; // Escape and scrolling don't count
      allowed = true;
      gestures.forEach((g) => window.removeEventListener(g, first, true));
      update.current();
    };
    const seen = () => update.current();
    gestures.forEach((g) => window.addEventListener(g, first, true));
    document.addEventListener("visibilitychange", seen);
    if (navigator.userActivation?.hasBeenActive) first(); // clicked before the page was ready
    return () => {
      gestures.forEach((g) => window.removeEventListener(g, first, true));
      document.removeEventListener("visibilitychange", seen);
      update.current = () => {};
      rest();
      audio.removeAttribute("src");
    };
  }, []);

  useEffect(() => {
    wanted.current = !quiet;
    update.current();
  }, [quiet]);

  return null;
}
