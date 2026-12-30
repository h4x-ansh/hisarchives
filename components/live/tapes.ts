// The cassette player. The first tapes are played live by the browser (no files, nobody's copyright).
// To add your own music: put an mp3 in public/live/ and add { name: "Song", src: "/live/song.mp3" } below.

type Tape = { name: string; /** seconds; an mp3 knows its own */ length?: number; src?: string; bpm?: number; chords?: number[][]; bass?: number[] };

export const tapes: Tape[] = [
  { name: "Late lamp", length: 156, bpm: 74, chords: [[57, 60, 64, 67], [50, 60, 65, 69], [55, 59, 62, 65], [48, 59, 64, 67]], bass: [33, 38, 31, 36] },
  { name: "Long road", length: 174, bpm: 66, chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 58, 62, 65]], bass: [29, 28, 26, 31] },
  { name: "Only rain", length: 180 },
];

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** onNext is called with the new number when a song ends by itself. */
export function createPlayer(onNext: (index: number) => void) {
  let ctx: AudioContext | null = null;
  let out: GainNode;
  let music: GainNode;
  let noise: AudioBuffer;
  let timer = 0;
  let step = 0;
  let at = 0; // seconds into the song
  let last = 0;
  let next = 0;
  let index = 0;
  let playing = false;
  let volume = 0.6;
  let file: HTMLAudioElement | null = null;

  const setup = () => {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0;
    out.connect(ctx.destination);
    // Everything musical goes through a worn tape: no highs, a slow wobble.
    const worn = ctx.createBiquadFilter();
    worn.type = "lowpass";
    worn.frequency.value = 2100;
    const wobble = ctx.createDelay();
    wobble.delayTime.value = 0.012;
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 0.55;
    depth.gain.value = 0.0016;
    lfo.connect(depth).connect(wobble.delayTime);
    lfo.start();
    music = ctx.createGain();
    music.gain.value = 0.9;
    music.connect(wobble).connect(worn).connect(out);

    noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const layer = (type: BiquadFilterType, freq: number, gain: number) => {
      const src = ctx!.createBufferSource();
      const filter = ctx!.createBiquadFilter();
      const g = ctx!.createGain();
      src.buffer = noise;
      src.loop = true;
      filter.type = type;
      filter.frequency.value = freq;
      g.gain.value = gain;
      src.connect(filter).connect(g).connect(out);
      src.start();
    };
    layer("lowpass", 700, 0.1); // rain on the roof
    layer("bandpass", 4200, 0.022); // rain on the glass
  };

  const note = (freq: number, at: number, len: number, gain: number, type: OscillatorType) => {
    const osc = ctx!.createOscillator();
    const g = ctx!.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = Math.random() * 8 - 4;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0004, at + len);
    osc.connect(g).connect(music);
    osc.start(at);
    osc.stop(at + len + 0.05);
  };

  const hit = (at: number, len: number, gain: number, freq: number) => {
    const src = ctx!.createBufferSource();
    const f = ctx!.createBiquadFilter();
    const g = ctx!.createGain();
    src.buffer = noise;
    f.type = "bandpass";
    f.frequency.value = freq;
    g.gain.setValueAtTime(gain, at);
    g.gain.exponentialRampToValueAtTime(0.0004, at + len);
    src.connect(f).connect(g).connect(music);
    src.start(at, Math.random() * 3, len);
  };

  // Eight steps to a bar, one chord a bar, played a little late and never quite the same.
  const play8 = (tape: Tape, s: number, at: number) => {
    const bar = Math.floor(s / 8) % 4;
    const i = s % 8;
    const chord = tape.chords![bar];
    if (i === 0) {
      chord.forEach((n, k) => note(hz(n), at + k * 0.03, 3.1, 0.085, "triangle"));
      note(hz(tape.bass![bar]), at, 1.5, 0.3, "sine");
    }
    if (i === 5) note(hz(tape.bass![bar] + 12), at, 0.5, 0.13, "sine");
    if (i > 1 && Math.random() < 0.34) note(hz(chord[(Math.random() * 4) | 0] + 12), at, 1.3, 0.05, "sine");
    if (Math.floor(s / 8) < 2) return; // the drums come in after two bars
    if (i === 0 || i === 5) {
      const osc = ctx!.createOscillator();
      const g = ctx!.createGain();
      osc.frequency.setValueAtTime(110, at);
      osc.frequency.exponentialRampToValueAtTime(42, at + 0.12);
      g.gain.setValueAtTime(0.42, at);
      g.gain.exponentialRampToValueAtTime(0.0004, at + 0.24);
      osc.connect(g).connect(music);
      osc.start(at);
      osc.stop(at + 0.26);
    }
    if (i === 2 || i === 6) hit(at, 0.17, 0.2, 1500);
    hit(at, 0.04, i % 2 ? 0.035 : 0.06, 7000);
  };

  const schedule = () => {
    const tape = tapes[index];
    if (!ctx || file) return;
    at += ctx.currentTime - last;
    last = ctx.currentTime;
    if (at >= tape.length!) return ended();
    if (!tape.chords) return;
    const len = 30 / tape.bpm!;
    if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + 0.4) {
      play8(tape, step, next + (step % 2 ? len * 0.16 : 0));
      step++;
      next += len;
    }
  };

  const loadFile = () => {
    file?.pause();
    file = null;
    const { src } = tapes[index];
    if (!src) return;
    file = new Audio(src);
    file.onended = () => ended();
    file.volume = volume;
    if (playing) void file.play().catch(() => {});
  };

  const change = (to: number) => {
    index = (to + tapes.length) % tapes.length;
    step = at = 0;
    loadFile();
    return index;
  };
  const ended = () => onNext(change(index + 1));

  const fade = () => ctx && out.gain.setTargetAtTime(playing ? volume : 0, ctx.currentTime, 0.12);

  return {
    /** Must be called from a click: browsers don't allow sound before one. */
    play() {
      if (!ctx) setup();
      void ctx!.resume();
      playing = true;
      last = ctx!.currentTime;
      if (file) void file.play().catch(() => {});
      else loadFile();
      fade();
      window.clearInterval(timer);
      timer = window.setInterval(schedule, 120);
    },
    pause() {
      playing = false;
      file?.pause();
      window.clearInterval(timer);
      fade();
    },
    change,
    position() {
      if (file) return { at: file.currentTime, length: Number.isFinite(file.duration) ? file.duration : 0 };
      return { at, length: tapes[index].length ?? 0 };
    },
    seek(to: number) {
      if (file) {
        file.currentTime = to;
        return;
      }
      at = to;
      const { bpm } = tapes[index];
      if (bpm) step = Math.round(to / (30 / bpm));
    },
    volume(v: number) {
      volume = v;
      if (file) file.volume = v;
      fade();
    },
    close() {
      window.clearInterval(timer);
      file?.pause();
      void ctx?.close();
    },
  };
}
export type Player = ReturnType<typeof createPlayer>;
