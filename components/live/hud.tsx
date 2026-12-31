"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Music, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { DISCORD_ID, type Presence } from "./presence";
import { tapes, type Player } from "./tapes";
import s from "../live-page.module.css";

const statusName = { online: "Online", idle: "Away", dnd: "Do not disturb", offline: "Offline" };

/** Your Discord account: picture, name, server tag, and custom status (or what you are doing). */
export function DiscordCard({ presence, doing }: { presence: Presence; doing: string }) {
  const { avatar, name, username, tag, badge, status, mood } = presence;
  return (
    <a className={s.card} href={`https://discord.com/users/${DISCORD_ID}`} target="_blank" rel="noopener noreferrer">
      <span className={s.face}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {avatar && <img src={avatar} alt="" width={42} height={42} />}
        <span className={s.dot} data-status={status} role="img" aria-label={statusName[status]} />
      </span>
      <span className={s.who}>
        <span className={s.line}>
          <strong>{name || "Ansh"}</strong>
          {tag && (
            <span className={s.tag}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {badge && <img src={badge} alt="" width={14} height={14} />}
              {tag}
            </span>
          )}
          {username && <span className={s.user}>@{username}</span>}
        </span>
        <span className={s.mood}>{mood || doing}</span>
      </span>
    </a>
  );
}

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

type PlayerProps = { player: Player | null; tape: number; playing: boolean; onToggle: () => void; onSkip: (by: number) => void };

/** A name too long for its place slides past, again and again. */
function SongName({ name }: { name: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const [slides, setSlides] = useState(false);

  useEffect(() => {
    // Kept here because the refs are already empty if the size changes just as the song does.
    const place = box.current!;
    const words = text.current!;
    const check = () => setSlides(words.offsetWidth > place.clientWidth);
    const watch = new ResizeObserver(check);
    watch.observe(place);
    watch.observe(words);
    return () => watch.disconnect();
  }, []);

  return (
    <span ref={box} className={s.song} data-slides={slides || undefined}>
      <span className={s.slider}>
        <span ref={text}>{name}</span>
        {slides && <span aria-hidden>{name}</span>}
      </span>
    </span>
  );
}

/** The room's own music. */
export function MusicPlayer({ player, tape, playing, onToggle, onSkip }: PlayerProps) {
  const [at, setAt] = useState(0);
  const [length, setLength] = useState(0);
  const [volume, setVolume] = useState(0.6);

  useEffect(() => {
    const read = () => {
      const now = player?.position();
      setAt(now?.at ?? 0);
      setLength(now?.length ?? tapes[tape].length ?? 0);
    };
    read();
    if (!playing) return;
    const id = window.setInterval(read, 250);
    return () => window.clearInterval(id);
  }, [player, tape, playing]);

  const louder = (v: number) => {
    setVolume(v);
    player?.volume(v);
  };
  const fill = (part: number) => ({ "--fill": `${part * 100}%` }) as CSSProperties;

  return (
    <div className={s.player} role="group" aria-label="Music">
      <span className={s.art}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {tapes[tape].art ? <img src={tapes[tape].art} alt="" width={34} height={34} /> : <Music aria-hidden />}
      </span>
      <div className={s.track}>
        <SongName key={tape} name={tapes[tape].name} />
        <span className={s.time}>
          <span>{clock(at)}</span>
          <input
            type="range"
            min={0}
            max={length || 1}
            step={1}
            value={Math.min(at, length)}
            style={fill(length ? at / length : 0)}
            aria-label="Position in the song"
            aria-valuetext={`${clock(at)} of ${clock(length)}`}
            onChange={(e) => {
              setAt(Number(e.target.value));
              player?.seek(Number(e.target.value));
            }}
          />
          <span>{clock(length)}</span>
        </span>
      </div>
      <div className={s.keys}>
        <button type="button" aria-label="Previous song" onClick={() => onSkip(-1)}>
          <SkipBack aria-hidden />
        </button>
        <button type="button" className={s.main} aria-label={playing ? "Pause" : "Play"} onClick={onToggle}>
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        </button>
        <button type="button" aria-label="Next song" onClick={() => onSkip(1)}>
          <SkipForward aria-hidden />
        </button>
        <span className={s.volume}>
          <button type="button" aria-label={volume ? "Mute" : "Unmute"} onClick={() => louder(volume ? 0 : 0.6)}>
            {volume ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
          </button>
          <input type="range" min={0} max={1} step={0.05} value={volume} style={fill(volume)} aria-label="Volume" onChange={(e) => louder(Number(e.target.value))} />
        </span>
      </div>
    </div>
  );
}
