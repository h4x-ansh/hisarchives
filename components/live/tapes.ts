// The music player. The first song starts when someone enters the room, and after the last one it begins again.
// To add a song: put an mp3 in public/live/ and add a line below. The length is in seconds, shown until the file has loaded. The art is a small square picture.
export const tapes = [
  { name: "barbaad hu.", length: 33, src: "/live/barbaad.mp3", art: "/live/barbaad.webp" },
  { name: "11:11", length: 45, src: "/live/11-11.mp3", art: "/live/11-11.webp" },
  { name: "her dreams haunt me.", length: 51, src: "/live/her-dreams-haunt-me.mp3", art: "/live/her-dreams-haunt-me.webp" },
  { name: "closure.", length: 59, src: "/live/closure.mp3", art: "/live/closure.webp" },
];

const LEVEL = 0.7; // the songs are loud, so the volume control never goes all the way up
// Fades, in seconds: a song comes in softly, goes out softly at its end, and dips quickly when someone skips.
const FADE_IN = 0.9;
const FADE_OUT = 1.6;
const SKIP = 0.35;

/** onNext is called with the new number when a song ends by itself. */
export function createPlayer(onNext: (index: number) => void) {
  // One element for every song: phones only let the element that was started by a tap go on to the next song.
  const audio = new Audio();
  let index = 0;
  let playing = false;
  let loudness = 0.6;
  let leaving = 0; // when the skipped song began to fade, or 0
  let timer = 0;
  audio.preload = "none";
  audio.src = tapes[0].src;

  const level = () => {
    const at = audio.currentTime;
    const left = (audio.duration || Infinity) - at;
    const skip = leaving ? 1 - (performance.now() - leaving) / 1000 / SKIP : 1;
    audio.volume = loudness * LEVEL * Math.max(0, Math.min(1, at / FADE_IN, left / FADE_OUT, skip));
    if (skip <= 0) swap();
  };
  const start = () => {
    level();
    window.clearInterval(timer);
    timer = window.setInterval(level, 30);
    void audio.play().catch(() => {});
  };
  const swap = () => {
    leaving = 0;
    audio.src = tapes[index].src;
    if (playing) start();
  };
  const change = (to: number) => {
    index = (to + tapes.length) % tapes.length;
    if (!playing || audio.paused) swap();
    else leaving ||= performance.now();
    return index;
  };
  audio.onended = () => {
    if (leaving) swap();
    else onNext(change(index + 1));
  };

  return {
    /** Must be called from a click: browsers don't allow sound before one. */
    play() {
      playing = true;
      start();
    },
    pause() {
      playing = false;
      window.clearInterval(timer);
      audio.pause();
      if (leaving) swap();
    },
    change,
    position() {
      if (leaving) return { at: 0, length: tapes[index].length };
      return { at: audio.currentTime, length: Number.isFinite(audio.duration) ? audio.duration : tapes[index].length };
    },
    seek(to: number) {
      if (leaving) swap();
      audio.currentTime = to;
    },
    volume(v: number) {
      loudness = v;
      level();
    },
    close() {
      window.clearInterval(timer);
      audio.onended = null;
      audio.pause();
      audio.removeAttribute("src");
    },
  };
}
export type Player = ReturnType<typeof createPlayer>;
