"use client";

import { useEffect, useRef, useState } from "react";
import type { Channel, Presence } from "./presence";
import { paintScreen } from "./screen";
import s from "../live-page.module.css";

/** For browsers that can't start the 3D room: a picture of it, with the real screen on the monitor. */
export function StillRoom({ presence, channel }: { presence: Presence; channel: Channel | undefined }) {
  const screen = useRef<HTMLCanvasElement>(null);
  const [time] = useState(() => {
    const india = new Date(Date.now() + 5.5 * 3600000);
    const hour = india.getUTCHours() + india.getUTCMinutes() / 60;
    return hour >= 5 && hour < 19.4 ? "dusk" : "night";
  });

  useEffect(() => {
    const el = screen.current!;
    const css = getComputedStyle(el);
    const fonts = { big: css.getPropertyValue("--display") || "serif", text: css.getPropertyValue("--font-baloo") || "sans-serif" };
    const paint = () => paintScreen(el, presence, channel, fonts, paint);
    paint();
    const id = window.setInterval(paint, 1000); // the running time
    return () => window.clearInterval(id);
  }, [presence, channel]);

  return (
    <div className={s.still} aria-hidden>
      <picture>
        <source media="(max-aspect-ratio: 19/20)" srcSet={`/live/room-phone-${time}.webp`} />
        <img src={`/live/room-wide-${time}.webp`} alt="" />
      </picture>
      <canvas ref={screen} width={1024} height={576} />
    </div>
  );
}
