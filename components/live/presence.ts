"use client";

import { useEffect, useState } from "react";

// Your Discord user ID. It is public, like your username.
export const DISCORD_ID = "760729575789166652";

type Activity = {
  id?: string;
  name: string;
  type: number;
  details?: string;
  state?: string;
  application_id?: string;
  timestamps?: { start?: number; end?: number };
  assets?: { large_image?: string; large_text?: string; small_image?: string };
};

type Lanyard = {
  discord_status: "online" | "idle" | "dnd" | "offline";
  discord_user: {
    id: string;
    username: string;
    avatar: string | null;
    display_name?: string | null;
    primary_guild?: null | { tag: string | null; badge: string | null; identity_guild_id: string | null; identity_enabled: boolean | null };
  };
  listening_to_spotify: boolean;
  spotify: null | { track_id: string | null; song: string; artist: string; album: string; album_art_url: string | null; timestamps: { start: number; end: number } };
  activities: Activity[];
  kv: Record<string, string>;
};

export type Kind = "spotify" | "youtube" | "chess" | "instagram" | "game" | "watch" | "app";

/** One thing you are doing right now: shown on the monitor. */
export type Channel = {
  key: string;
  kind: Kind;
  app: string;
  title: string;
  by: string;
  image: string | null;
  start?: number;
  end?: number;
  link?: string;
  onPhone?: boolean;
};

export type Presence = {
  /** waiting: not loaded yet. unset: Lanyard does not follow this account yet. */
  state: "waiting" | "unset" | "ready";
  status: Lanyard["discord_status"];
  username: string;
  name: string;
  /** The server tag next to your name, with its little picture. */
  tag: string;
  badge: string | null;
  avatar: string | null;
  mood: string;
  channels: Channel[];
};

export const emptyPresence: Presence = { state: "waiting", status: "offline", username: "", name: "", tag: "", badge: null, avatar: null, mood: "", channels: [] };

function kindOf(name: string, type: number): Kind {
  const n = name.toLowerCase();
  if (n.includes("youtube")) return "youtube";
  if (n.includes("chess")) return "chess";
  if (n.includes("instagram")) return "instagram";
  if (/visual studio|vs ?code|cursor|intellij|pycharm|webstorm/.test(n)) return "app"; // Discord calls code editors games
  if (type === 0) return "game";
  return type === 3 ? "watch" : "app";
}

function pictureOf(a: Activity) {
  const id = a.assets?.large_image ?? a.assets?.small_image;
  if (!id) return null;
  if (id.startsWith("mp:")) return `/_next/image?url=${encodeURIComponent(`https://media.discordapp.net/${id.slice(3)}`)}&w=640&q=75`;
  if (id.startsWith("spotify:")) return `https://i.scdn.co/image/${id.slice(8)}`;
  return a.application_id && /^\d+$/.test(id) ? `https://cdn.discordapp.com/app-assets/${a.application_id}/${id}.png?size=512` : null;
}

/** Turns what Lanyard sends into the short list of channels the room shows. */
export function readPresence(d: Lanyard): Presence {
  const channels: Channel[] = [];
  if (d.listening_to_spotify && d.spotify) {
    channels.push({
      key: "spotify",
      kind: "spotify",
      app: "Spotify",
      title: d.spotify.song,
      by: d.spotify.artist.replaceAll(";", ","),
      image: d.spotify.album_art_url,
      start: d.spotify.timestamps?.start,
      end: d.spotify.timestamps?.end,
      link: d.spotify.track_id ? `https://open.spotify.com/track/${d.spotify.track_id}` : undefined,
    });
  }
  for (const a of d.activities) {
    if (a.type === 4 || (a.name === "Spotify" && d.listening_to_spotify)) continue;
    const app = a.name.trim();
    const kind = kindOf(app, a.type);
    // Instagram's details can name the person whose profile or chat is open, so only the app is shown.
    const hush = kind === "instagram";
    channels.push({
      key: `${app}-${a.id ?? a.application_id ?? ""}`,
      kind,
      app,
      title: (!hush && a.details) || app,
      by: (!hush && a.state) || "",
      image: hush ? null : pictureOf(a),
      start: a.timestamps?.start,
      end: a.timestamps?.end,
    });
  }
  // The phone sends the open app's name to Lanyard's key "phone" (see LIVE.md).
  const phone = d.kv?.phone?.trim().slice(0, 40);
  if (phone && !channels.some((c) => c.app.toLowerCase() === phone.toLowerCase())) {
    channels.push({ key: "phone", kind: kindOf(phone, -1), app: phone, title: phone, by: "On his phone", image: null, onPhone: true });
  }
  const { id, avatar, username, display_name, primary_guild: guild } = d.discord_user;
  const tag = (guild?.identity_enabled && guild.tag) || "";
  return {
    state: "ready",
    status: d.discord_status,
    username,
    name: display_name || username,
    tag,
    badge: tag && guild?.badge ? `https://cdn.discordapp.com/clan-badges/${guild.identity_guild_id}/${guild.badge}.png?size=32` : null,
    avatar: avatar ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.webp?size=256` : null,
    mood: d.activities.find((a) => a.type === 4)?.state ?? "",
    channels,
  };
}

/** One plain sentence, for the text on the page, the tab title and screen readers. */
export function sentence(p: Presence, c?: Channel) {
  if (p.state === "waiting") return "Checking what Ansh is doing…";
  if (p.state === "unset") return "Live status isn't switched on yet.";
  if (c?.kind === "spotify") return `Listening to ${c.title} by ${c.by}`;
  if (c?.onPhone) return `On ${c.app}, on his phone`;
  if (c?.kind === "youtube") return c.title === c.app ? "On YouTube" : `Watching ${c.title} on YouTube`;
  if (c?.kind === "chess") {
    if (c.title === c.app) return "Playing chess";
    // PreMiD's own words: "Playing against a bot", or "Viewing ..." when no game is on
    if (/^playing (against|vs)/i.test(c.title)) return c.title.replace(/^playing/i, "Playing chess");
    if (/^(viewing|browsing|looking|reading)/i.test(c.title)) return `On ${c.app}`;
    return `Playing chess: ${c.title}`;
  }
  if (c?.kind === "instagram") return "Scrolling Instagram";
  if (c?.kind === "game") return `Playing ${c.app}`;
  if (c) return c.title === c.app ? `On ${c.app}` : `${c.app}: ${c.title}`;
  return { online: "Online, doing nothing much", idle: "Away from the keyboard", dnd: "Busy, do not disturb", offline: "Offline right now" }[p.status];
}

// /live?demo=1 shows made-up channels, to see the room before the live status is set up.
function demoPresence(): Presence {
  const now = Date.now();
  return {
    state: "ready",
    status: "online",
    username: "demo",
    name: "Example",
    tag: "",
    badge: null,
    avatar: null,
    mood: "Not live, just a demo",
    channels: [
      { key: "a", kind: "spotify", app: "Spotify", title: "Song name", by: "Artist name", image: "/story/domain.webp", start: now - 71000, end: now + 122000 },
      { key: "b", kind: "youtube", app: "YouTube", title: "The title of the video he is watching", by: "Channel name", image: "/story/pressure.webp", start: now - 402000 },
      { key: "c", kind: "chess", app: "Chess.com", title: "Rapid, 10 minutes", by: "White to move", image: null, start: now - 190000 },
      { key: "d", kind: "instagram", app: "Instagram", title: "Instagram", by: "On his phone", image: null, onPhone: true },
    ],
  };
}

export function usePresence() {
  const [presence, setPresence] = useState<Presence>(emptyPresence);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("demo")) {
      setPresence(demoPresence());
      return;
    }
    let socket: WebSocket | null = null;
    let beat = 0;
    let retry = 0;
    let tries = 0;
    let closed = false;

    const connect = () => {
      socket = new WebSocket("wss://api.lanyard.rest/socket");
      socket.onmessage = (event) => {
        const { op, t, d } = JSON.parse(event.data);
        if (op === 1) {
          socket?.send(JSON.stringify({ op: 2, d: { subscribe_to_id: DISCORD_ID } }));
          window.clearInterval(beat);
          beat = window.setInterval(() => socket?.send(JSON.stringify({ op: 3 })), d.heartbeat_interval);
        } else if (op === 0 && (t === "INIT_STATE" || t === "PRESENCE_UPDATE")) {
          tries = 0;
          setPresence(d?.discord_user ? readPresence(d) : { ...emptyPresence, state: "unset" });
        }
      };
      socket.onclose = () => {
        window.clearInterval(beat);
        if (closed) return;
        if (++tries > 2) setPresence((p) => (p.state === "waiting" ? { ...emptyPresence, state: "unset" } : p));
        retry = window.setTimeout(connect, Math.min(30000, 1500 * 2 ** tries));
      };
    };
    connect();
    return () => {
      closed = true;
      window.clearInterval(beat);
      window.clearTimeout(retry);
      socket?.close();
    };
  }, []);

  return { presence };
}
