import type { Channel, Kind, Presence } from "./presence";

// Everything drawn on the monitor and in the song frame.

const W = 1024;
const H = 576;
const cream = "#fff2dd";

export const tint: Record<Kind, string> = {
  spotify: "#2fae62", youtube: "#d8433f", chess: "#7fa650", instagram: "#d8527c", game: "#6f8fd8", watch: "#e08a4a", app: "#4f9aa0",
};

const images = new Map<string, HTMLImageElement | null>();

/** Loads a picture once. Returns it when it is ready, null until then or if it can't be used. */
export function picture(src: string | null, onReady: () => void) {
  if (!src) return null;
  const known = images.get(src);
  if (known !== undefined) return known;
  images.set(src, null);
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    images.set(src, img);
    onReady();
  };
  img.onerror = () => window.setTimeout(() => images.delete(src), 10000); // a bad moment on the phone's network: try again later
  img.src = src;
  return null;
}

type Ctx = CanvasRenderingContext2D;
type Fonts = { big: string; text: string };

/** PreMiD sends wide thumbnails inside a square with see-through bars. Returns the height of one bar. */
const bars = new Map<HTMLImageElement, number>();
function barOf(img: HTMLImageElement) {
  let bar = bars.get(img);
  if (bar === undefined) {
    const one = document.createElement("canvas");
    one.width = one.height = 1;
    const o = one.getContext("2d")!;
    o.drawImage(img, img.width / 2, 2, 1, 1, 0, 0, 1, 1);
    const wide = img.width === img.height && o.getImageData(0, 0, 1, 1).data[3] < 10;
    bar = wide ? (img.height - (img.width * 9) / 16) / 2 + 1 : 0;
    bars.set(img, bar);
  }
  return bar;
}

function cover(c: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number, bar = 0) {
  const tall = img.height - bar * 2;
  const s = Math.max(w / img.width, h / tall);
  const sw = w / s;
  const sh = h / s;
  c.drawImage(img, (img.width - sw) / 2, bar + (tall - sh) * 0.3, sw, sh, x, y, w, h);
}

/** Breaks text into lines, with … when it doesn't fit. */
function lines(c: Ctx, text: string, width: number, max: number) {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (c.measureText(test).width <= width || !line) line = test;
    else {
      out.push(line);
      line = word;
    }
  }
  out.push(line);
  const cut = out.slice(0, max);
  const trim = (t: string) => {
    while (t.length > 1 && c.measureText(`${t}…`).width > width) t = t.slice(0, -1);
    return `${t.trimEnd()}…`;
  };
  return cut.map((l, i) => ((i === max - 1 && out.length > max) || c.measureText(l).width > width ? trim(l) : l));
}

const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return m >= 60 ? `${Math.floor(m / 60)}:${pad(m % 60)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
};

// A knight on a board, for chess without a picture
const knight = "M34 92h48c2-22-2-36-10-47 8-2 9-9 3-16-6-8-15-12-22-13l-5-9-6 9c-13 5-21 18-24 32-2 7 3 12 9 10 7-2 11-6 18-6-2 12-13 18-11 40Z";

function emblem(c: Ctx, kind: Kind, app: string, fonts: Fonts) {
  c.fillStyle = tint[kind];
  c.fillRect(0, 0, W, H);
  if (kind === "chess") {
    for (let i = 0; i < 70; i++) {
      c.fillStyle = ((i % 10) + Math.floor(i / 10)) % 2 ? "#6f9543" : "#eeeed2";
      c.fillRect((i % 10) * 104 - 8, Math.floor(i / 10) * 104, 104, 104);
    }
    c.save();
    c.translate(352, 10);
    c.scale(3.4, 3.4);
    c.fillStyle = "#1f1a17";
    c.fill(new Path2D(knight));
    c.restore();
    return;
  }
  c.save();
  c.translate(W / 2, 200);
  c.scale(0.8, 0.8);
  c.fillStyle = c.strokeStyle = cream;
  if (kind === "youtube") {
    c.beginPath();
    c.moveTo(-70, -95);
    c.lineTo(105, 0);
    c.lineTo(-70, 95);
    c.fill();
  } else if (kind === "instagram") {
    c.lineWidth = 24;
    c.beginPath();
    c.roundRect(-120, -120, 240, 240, 66);
    c.stroke();
    c.beginPath();
    c.arc(0, 0, 56, 0, 7);
    c.stroke();
    c.beginPath();
    c.arc(68, -68, 16, 0, 7);
    c.fill();
  } else {
    c.font = `400 250px ${fonts.big}`;
    c.textAlign = "center";
    c.fillText(app.slice(0, 1).toUpperCase(), 0, 90);
  }
  c.restore();
}

function status(c: Ctx, p: Presence, fonts: Fonts, redraw: () => void) {
  const off = p.status === "offline";
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, off ? "#0a1a26" : "#123f4b");
  g.addColorStop(1, off ? "#1b1030" : "#e6a19a");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.textAlign = "center";
  c.fillStyle = cream;
  if (off) {
    c.font = `400 120px ${fonts.big}`;
    const t = (performance.now() / 1000) % 3;
    ["z", "z", "Z"].forEach((z, i) => {
      c.globalAlpha = t > i ? 1 : 0.2;
      c.fillText(z, 400 + i * 100, 270 - i * 50);
    });
    c.globalAlpha = 1;
  } else {
    const me = picture(p.avatar, redraw);
    c.save();
    c.beginPath();
    c.arc(W / 2, 190, 115, 0, 7);
    c.fill();
    c.clip();
    if (me) cover(c, me, W / 2 - 115, 75, 230, 230);
    c.restore();
    c.fillStyle = { online: "#4fbf73", idle: "#f0b541", dnd: "#d8433f", offline: "#888" }[p.status];
    c.beginPath();
    c.arc(W / 2 + 84, 272, 25, 0, 7);
    c.fill();
  }
  c.fillStyle = cream;
  c.font = `400 76px ${fonts.big}`;
  c.fillText({ online: "Online", idle: "Away", dnd: "Busy", offline: "Gone to sleep" }[p.status], W / 2, 400);
  c.font = `700 40px ${fonts.text}`;
  c.fillText(lines(c, p.mood || (off ? "Nothing on right now" : p.channels.some((x) => x.kind === "spotify") ? "Listening to music" : "Doing nothing much"), 820, 1)[0], W / 2, 464);
}

/** Draws what is on the monitor. */
export function paintScreen(canvas: HTMLCanvasElement, p: Presence, ch: Channel | undefined, fonts: Fonts, redraw: () => void) {
  const c = canvas.getContext("2d")!;
  if (p.state !== "ready") {
    c.fillStyle = "#1b1030";
    c.fillRect(0, 0, W, H);
    c.fillStyle = cream;
    c.textAlign = "center";
    c.font = `400 70px ${fonts.big}`;
    c.fillText(p.state === "waiting" ? "Connecting…" : "No signal", W / 2, H / 2 + 20);
    return;
  }
  if (!ch) return status(c, p, fonts, redraw);

  const art = picture(ch.image, redraw);
  if (art) {
    c.fillStyle = tint[ch.kind];
    c.fillRect(0, 0, W, H);
    cover(c, art, 0, 0, W, H, ch.kind === "youtube" ? barOf(art) : 0);
  } else emblem(c, ch.kind, ch.app, fonts);

  const g = c.createLinearGradient(0, 200, 0, H);
  g.addColorStop(0, "#12060c00");
  g.addColorStop(0.42, "#12060ce0");
  g.addColorStop(1, "#12060cff");
  c.fillStyle = g;
  c.fillRect(0, 200, W, H - 200);

  c.textAlign = "left";
  c.fillStyle = cream;
  c.font = `400 60px ${fonts.big}`;
  const title = lines(c, ch.title, 880, 2);
  title.forEach((l, i) => c.fillText(l, 56, 470 - (title.length - 1 - i) * 66));
  c.font = `700 36px ${fonts.text}`;
  c.fillText(lines(c, ch.by, 600, 1)[0], 58, 518);

  const now = Date.now();
  if (ch.start) {
    c.textAlign = "right";
    const gone = now - ch.start;
    c.fillText(ch.end ? `${clock(Math.min(gone, ch.end - ch.start))} / ${clock(ch.end - ch.start)}` : clock(gone), 968, 518);
    if (ch.end) {
      c.fillStyle = "#fff2dd44";
      c.fillRect(56, 540, 912, 9);
      c.fillStyle = "#ffe08a";
      c.fillRect(56, 540, 912 * Math.min(1, Math.max(0, gone / (ch.end - ch.start))), 9);
    }
  }
  // which app it is
  c.font = `700 32px ${fonts.text}`;
  const wide = c.measureText(ch.app).width + 44;
  c.fillStyle = "#12060ce0";
  c.beginPath();
  c.roundRect(W - 32 - wide, 28, wide, 54, 27);
  c.fill();
  c.fillStyle = "#ffe08a";
  c.textAlign = "center";
  c.fillText(ch.app, W - 32 - wide / 2, 66);
}

function spotifyMark(c: Ctx, x: number, y: number, r: number) {
  c.fillStyle = "#1ed760";
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
  c.strokeStyle = "#12060c";
  c.lineCap = "round";
  [[0.62, 0.17, -0.05], [0.5, 0.14, 0.24], [0.4, 0.11, 0.5]].forEach(([w, thick, down]) => {
    c.lineWidth = r * thick;
    c.beginPath();
    c.moveTo(x - r * w, y + r * (down - 0.2));
    c.quadraticCurveTo(x + r * 0.1, y + r * (down - 0.42), x + r * w, y + r * (down - 0.06));
    c.stroke();
  });
}

/** The frame beside the record player: the Spotify song, or a quiet picture. The bars are for show. */
export function paintSong(canvas: HTMLCanvasElement, song: Channel | undefined, t: number, fonts: Fonts, redraw: () => void) {
  const c = canvas.getContext("2d")!;
  const [W, A] = [512, 420];
  c.fillStyle = "#1b0a14";
  c.fillRect(0, 0, W, 640);
  const art = song?.image ? picture(song.image, redraw) : null;
  if (art) cover(c, art, 0, 0, W, A);
  else {
    c.fillStyle = "#e8737c";
    c.fillRect(0, 0, W, A);
    c.fillStyle = "#ffe08a";
    c.beginPath();
    c.arc(W / 2, 250, 130, 0, 7);
    c.fill();
    c.fillStyle = "#1f5a5a";
    c.fillRect(0, 262, W, A - 262);
  }
  c.textAlign = "left";
  c.fillStyle = cream;
  c.font = `400 46px ${fonts.big}`;
  c.fillText(lines(c, song?.title ?? "Nothing playing", W - 56, 1)[0] ?? "", 28, 486);
  c.fillStyle = "#f8cfb2";
  c.font = `700 30px ${fonts.text}`;
  c.fillText(lines(c, song?.by ?? "Spotify is quiet right now", W - 56, 1)[0] ?? "", 28, 528);
  spotifyMark(c, 54, 586, 27);
  c.fillStyle = song ? "#1ed760" : "#7d5f6c";
  for (let x = 100, i = 0; x < W - 34; x += 16, i++) {
    const beat = 0.5 + 0.3 * Math.sin(t * 6.1 + i * 0.9) + 0.2 * Math.sin(t * 9.7 + i * 2.3);
    const h = song ? 8 + 46 * Math.abs(beat) : 6;
    c.beginPath();
    c.roundRect(x, 586 - h / 2, 9, h, 4.5);
    c.fill();
  }
}
