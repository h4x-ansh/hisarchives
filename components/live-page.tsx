"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { baloo, rozha, shrikhand } from "@/components/home-fonts";
import { DiscordCard, MusicPlayer } from "@/components/live/hud";
import { sentence, usePresence } from "@/components/live/presence";
import type { Room, Spot } from "@/components/live/room";
import { StillRoom } from "@/components/live/still-room";
import { createPlayer, type Player } from "@/components/live/tapes";
import { TopStrip } from "@/components/top-strip";
import home from "./identity-page.module.css";
import s from "./live-page.module.css";

const links: { name: string; href: string }[] = [
  { name: "Instagram", href: "https://instagram.com/_anuneet1x" },
  { name: "Spotify", href: "https://open.spotify.com/user/312enz66ekox4wfjma53m2lbo2ma" },
  { name: "Discord", href: "https://discord.gg/rawstudio" },
  { name: "Telegram", href: "https://t.me/h4zuo" },
  { name: "Snapchat", href: "https://snapchat.com/add/anuneet1x" },
  { name: "GitHub", href: "https://github.com/h4x-ansh" },
  { name: "Buy me a coffee", href: "https://buymeacoffee.com/_anuneet1x" },
];

const CHANNEL_TIME = 9000; // how long each thing stays on the monitor when there are several

export function LivePage() {
  const { presence } = usePresence();
  const canvas = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const room = useRef<Room | null>(null);
  const [inside, setInside] = useState(false);
  const [tries, setTries] = useState(0); // 0: the full 3D room, 1: a lighter one, 2: a picture of it
  const flat = tries > 1;
  const [ready, setReady] = useState(false);
  const [turn, setTurn] = useState(0);
  const [hover, setHover] = useState<Spot | null>(null);
  const [close, setClose] = useState(false);
  const [weathered, setWeathered] = useState(false); // the window is big, so its hint goes away once used
  const [player, setPlayer] = useState<Player | null>(null);
  const [playing, setPlaying] = useState(false);
  const [tape, setTape] = useState(0);
  const [views, setViews] = useState<number | null>(null);

  // Songs stay off the monitor: they have the frame beside the record player. The picture has no such frame, so there they take turns.
  const song = presence.channels.find((c) => c.kind === "spotify");
  const onScreen = presence.channels.filter((c) => flat || c.kind !== "spotify");
  const count = onScreen.length;
  const index = count ? turn % count : 0;
  const channel = onScreen[index];
  const now = sentence(presence, channel ?? song);

  const watch = useCallback((v: boolean) => {
    room.current?.focusScreen(v);
    setClose(v);
  }, []);

  const act = useRef<(spot: Spot | null) => void>(() => {});
  act.current = (spot) => {
    if (spot === "screen") {
      if (close && count > 1) setTurn((t) => t + 1);
      else watch(!close);
    } else if (close) watch(false); // a click anywhere else steps back
    else if (spot === "lamp") room.current?.toggleLamp();
    else if (spot === "window") {
      room.current?.nextWeather();
      setWeathered(true);
    } else if (spot === "cat") room.current?.poke();
  };

  // Made on the first click: browsers don't allow sound before one.
  const getPlayer = () => {
    if (player) return player;
    const made = createPlayer(setTape);
    setPlayer(made);
    return made;
  };
  const togglePlay = () => {
    if (playing) getPlayer().pause();
    else getPlayer().play();
    setPlaying(!playing);
  };
  const skip = (by: number) => {
    setTape(getPlayer().change(tape + by));
    if (!playing) togglePlay();
  };
  useEffect(() => () => player?.close(), [player]);

  const wentIn = useRef(false);

  // The room is loaded after the page, so the text and links are there first.
  useEffect(() => {
    if (tries > 1) {
      setReady(true);
      return;
    }
    let gone = false;
    const tryNext = () => {
      if (gone) return;
      setReady(false);
      setClose(false);
      setHover(null);
      setTries(tries + 1);
    };
    const el = canvas.current!;
    const css = getComputedStyle(el);
    const fonts = { big: css.getPropertyValue("--display") || "serif", text: css.getPropertyValue("--font-baloo") || "sans-serif" };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // a font that fails to load is no reason to go without the room
    const font = (name: string) => document.fonts.load(name).catch(() => []);
    Promise.all([import("@/components/live/room"), font(`400 60px ${fonts.big}`), font(`700 40px ${fonts.text}`)])
      .then(([{ createRoom }]) => {
        if (gone) return;
        room.current = createRoom(el, fonts, still, tries > 0, {
          onLost: tryNext,
          onPick: (spot) => act.current(spot),
          onHover: (spot, x, y) => {
            setHover(spot);
            if (tip.current) tip.current.style.translate = `${Math.min(x + 18, innerWidth - 200)}px ${y + 20}px`;
          },
        });
        if (wentIn.current) room.current.enter();
        setReady(true);
      })
      .catch((error) => {
        console.warn("The 3D room did not start:", error);
        tryNext();
      });
    return () => {
      gone = true;
      room.current?.dispose();
      room.current = null;
    };
  }, [tries]);

  useEffect(() => {
    if (ready) room.current?.show(presence, channel);
  }, [ready, presence, channel]);

  useEffect(() => room.current?.playing(playing), [ready, playing]);

  useEffect(() => {
    if (count < 2) return;
    const id = window.setTimeout(() => setTurn((t) => t + 1), CHANNEL_TIME);
    return () => window.clearTimeout(id);
  }, [turn, count]);

  // The browser tab says what is on.
  useEffect(() => {
    document.title = presence.state === "ready" ? `${now} | Ansh, live` : "Ansh, live | hisarchives.xyz";
  }, [now, presence.state]);

  // One view per visit, not one per refresh.
  useEffect(() => {
    const seen = sessionStorage.getItem("live-view");
    fetch("/api/views", { method: seen ? "GET" : "POST" })
      .then((r) => r.json())
      .then((d: { views: number | null }) => {
        setViews(d.views);
        if (d.views !== null) sessionStorage.setItem("live-view", "1");
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!inside) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (e.key === "Escape") watch(false);
      if (e.key === "ArrowLeft") room.current?.nudge(-1);
      if (e.key === "ArrowRight") room.current?.nudge(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inside, watch]);

  const enter = () => {
    setInside(true);
    wentIn.current = true;
    room.current?.enter();
    togglePlay();
  };

  const tips: Partial<Record<Spot, string>> = {
    screen: close ? (count > 1 ? "Next" : "Step back") : "Look closer",
    lamp: "Lamp",
    cat: "Poke the cat",
    window: weathered || close ? undefined : "Change the weather",
  };

  return (
    <main className={`${home.page} ${s.root} ${shrikhand.variable} ${rozha.variable} ${baloo.variable}`} data-inside={inside || undefined} data-room={["full", "lite", "picture"][tries]}>
      {/* a new canvas for each try: one that failed can not be used again */}
      {flat ? <StillRoom presence={presence} channel={channel} /> : <canvas key={tries} ref={canvas} className={s.canvas} aria-hidden />}
      <div className={s.shade} />
      <div className={s.top}>
        <TopStrip current="/live" />
      </div>

      {!inside && (
        <button type="button" className={s.enter} onClick={enter} disabled={!ready} autoFocus>
          <span>{ready ? "Click to enter" : "Finding the light switch…"}</span>
        </button>
      )}

      {/* Hidden from the keyboard and screen readers until the visitor is inside */}
      <div className={s.hud} inert={!inside}>
        <DiscordCard presence={presence} doing={now} />
        <MusicPlayer player={player} tape={tape} playing={playing} onToggle={togglePlay} onSkip={skip} />
      </div>

      <div className={s.panel} inert={!inside}>
        {/* The room shows this as pictures. In words it is for screen readers. */}
        <div className={s.words}>
          <h1>Ansh, live</h1>
          <p aria-live="polite">{now}</p>
          {song && channel && song !== channel && <p>{sentence(presence, song)}</p>}
        </div>

        <nav className={s.links} aria-label="Find me">
          {links.map((l) => (
            <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.name}
            </a>
          ))}
          {views !== null && <span>{views.toLocaleString("en-IN")} {views === 1 ? "view" : "views"}</span>}
        </nav>
      </div>

      {close && (
        <button type="button" className={s.back} onClick={() => watch(false)}>
          <X aria-hidden /> Step back
        </button>
      )}
      <span ref={tip} className={s.tip} data-on={hover && tips[hover] ? "" : undefined} aria-hidden>
        {hover && tips[hover]}
      </span>
    </main>
  );
}
