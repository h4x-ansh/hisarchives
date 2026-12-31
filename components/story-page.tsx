"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import localFont from "next/font/local";
import Link from "next/link";
import { baloo, rozha, shrikhand } from "@/components/home-fonts";
import { useStoryMotion } from "@/components/story-motion";
import { TopStrip } from "@/components/top-strip";
import type { Person } from "@/lib/discord-people";
import home from "./identity-page.module.css";
import s from "./story-page.module.css";

// Dela Gothic One, cut down to English letters and the few Japanese ones used on this page.
// A new Japanese character needs a new font file, or it falls back to another font.
const dela = localFont({ src: "../app/fonts/dela-gothic-subset.woff2", variable: "--font-manga", display: "swap" });

type Vars = CSSProperties & Record<`--${string}`, string>;

// ─── Drawing helpers ─────────────────────────────────────────────────────────

/** Manga focus lines: thin wedges pointing at the middle. Always the same for the same seed. */
function rays(seed: number, count: number, inner: number, spread: number) {
  let n = seed;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = ((i + rnd() * 0.8) / count) * Math.PI * 2;
    const w = 0.004 + rnd() * 0.016;
    const r = inner + rnd() * spread;
    const pt = (angle: number, radius: number) => `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
    d += `M${pt(a - w, 1000)}L${pt(a, r)}L${pt(a + w, 1000)}Z`;
  }
  return d;
}
const coverRays = rays(7, 150, 250, 190);
const burstRays = rays(23, 110, 150, 120);
const eyeRays = rays(41, 90, 330, 160);

function Rays({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg className={`${s.rays} ${className}`} viewBox="-1000 -1000 2000 2000" aria-hidden>
      <path d={d} />
    </svg>
  );
}

type PanelProps = {
  desk: string; // corners on wide screens, in percent of the page: "0 0, 42 0, 35 100, 0 100"
  phone: string; // the same for phones
  at: number; // when it lands, as part of the scroll
  from: string; // where it comes from
  className?: string;
  children: ReactNode;
};

/** A panel with slanted edges and an ink border. */
function Panel({ desk, phone, at, from, className = "", children }: PanelProps) {
  const clip = (pts: string) => `polygon(${pts.split(",").map((p) => p.trim().split(" ").map((n) => `${n}%`).join(" ")).join(",")})`;
  return (
    <div className={`${s.panel} ${className}`} style={{ "--desk": clip(desk), "--phone": clip(phone), "--from": from } as Vars} data-at={at} data-slam="">
      {children}
      <svg className={s.border} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <polygon className={s.onDesk} points={desk} />
        <polygon className={s.onPhone} points={phone} />
      </svg>
    </div>
  );
}

function Sound({ children, className, at }: { children: string; className: string; at: number }) {
  return (
    <span className={`${s.sound} ${className}`} data-at={at} aria-hidden lang="ja">
      {children}
    </span>
  );
}

function Narrator({ children, className }: { children: ReactNode; className: string }) {
  return <p className={`${s.narrator} ${className}`}>{children}</p>;
}

// ─── Cover and chapter one ───────────────────────────────────────────────────

function CoverArt({ copy = false }: { copy?: boolean }) {
  const Title = copy ? "p" : "h1";
  return (
    <>
      <Rays d={coverRays} className={s.coverRays} />
      <img className={s.coverMe} src="/story/cover.webp" alt={copy ? "" : "Ansh taking a mirror photo"} width={677} height={900} />
      <p className={s.coverKana} aria-hidden lang="ja">
        来た見た勝った
      </p>
      <div className={s.coverTitle}>
        <Title className={s.logo}>
          The <span>Archives</span>
        </Title>
        <p>A living archive. Projects. Thoughts. Progress. Memories.</p>
      </div>
      <Narrator className={s.coverNote}>Every life leaves traces.</Narrator>
    </>
  );
}

function ChapterOne() {
  return (
    <section data-track className={s.track} style={{ "--len": "2.9" } as Vars} aria-label="Cover and chapter one">
      <div className={s.stage}>
        <div className={`${s.scene} ${s.veni}`}>
          <Panel className={s.veniChild} desk="0 0, 42 0, 35 100, 0 100" phone="0 0, 100 0, 100 40, 0 47" at={0.2} from="-60% 0">
            <Rays d={burstRays} className={s.childRays} />
            <img src="/story/veni-child.webp" alt="Ansh as a child, smiling" width={820} height={800} />
            <h2 className={s.big}>Veni.</h2>
            <Narrator className={s.veniIdea}>
              <time dateTime="2019">2019</time> Class 8. Normal kid.
            </Narrator>
          </Panel>
          <Panel className={`${s.veniHands} ${s.robot}`} desk="43.2 0, 100 0, 100 44, 39.2 57" phone="0 49, 100 42, 100 70, 0 66" at={0.42} from="60% -30%">
            <img src="/story/robot-mask.webp" alt="The smiling fsociety mask from Mr. Robot" width={1100} height={1125} loading="lazy" />
            <Narrator className={s.veniBuild}>Then I watched Mr. Robot.</Narrator>
          </Panel>
          <Panel className={s.veniLaunch} desk="39 60, 100 47, 100 100, 36.2 100" phone="0 68, 100 72, 100 100, 0 100" at={0.64} from="40% 60%">
            <Rays d={burstRays} />
            <p className={s.launch}>
              <span>I want to</span> do that.
            </p>
            <Narrator className={s.veniLaunched}>One series. No plan.</Narrator>
          </Panel>
          <Sound className={s.don} at={0.7}>
            ドン
          </Sound>
        </div>

        {/* The cover is cut in two, so it is drawn twice. */}
        <div className={`${s.scene} ${s.cover}`} data-at={0.2}>
          <div className={`${s.half} ${s.halfTop}`}>
            <CoverArt />
          </div>
          <div className={`${s.half} ${s.halfBottom}`} aria-hidden>
            <CoverArt copy />
          </div>
          <span className={s.slash} aria-hidden />
        </div>
      </div>
    </section>
  );
}

// ─── First code, then Delhi ──────────────────────────────────────────────────

const terminal = [
  ["learn java", "done"],
  ["learn html", "done"],
  ["learn everything else", "running"],
  ["school", "process stopped"],
];

function Smartboard() {
  return (
    <svg className={s.board} viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A classroom smartboard that says: homework cancelled">
      <path fill="#cf8f8c" d="M0 0h640v420H0z" />
      <path fill="#1d0a13" d="M92 34h456v248H92z" />
      <path fill="#fff2dd" d="M106 48h428v206H106z" />
      <path fill="#1d0a13" d="M106 48h428v26H106z" />
      <circle cx="122" cy="61" r="5" fill="#f3b9b3" />
      <circle cx="138" cy="61" r="5" fill="#f3b9b3" />
      <g fill="#1d0a13" textAnchor="middle" className={s.boardText}>
        <text x="320" y="150">HOMEWORK</text>
        <text x="320" y="196">CANCELLED</text>
      </g>
      <path fill="#1d0a13" stroke="#fff2dd" strokeWidth="3" d="m436 196 0 40 10-9 7 16 9-4-7-15 13-1z" />
      <g fill="#1d0a13">
        {[40, 150, 262, 380, 492, 600].map((x, i) => (
          <path key={x} d={`M${x - 58} 420c0-44 22-58 42-60-14-10-20-24-18-40 2-22 18-32 34-32s32 10 34 32c2 16-4 30-18 40 20 2 42 16 42 60z`} transform={`translate(0 ${(i % 3) * 9})`} />
        ))}
      </g>
    </svg>
  );
}

function PrimeArc() {
  return (
    <section data-track className={s.track} style={{ "--len": "2.7" } as Vars} aria-label="First code, then Delhi">
      <div className={s.stage}>
        <div className={`${s.scene} ${s.hood}`}>
          <img src="/story/robot-hood.webp" alt="A figure in a dark hood, face hidden" width={1600} height={630} loading="lazy" />
          <ul className={s.terminal}>
            {terminal.map(([command, result], i) => (
              <li key={command} data-at={0.05 + i * 0.075}>
                <span>{command}</span> <b>{result}</b>
              </li>
            ))}
          </ul>
          <p className={s.hoodSay} data-at={0.32}>
            Got good at the basics. Then school needed me to study, so I quit all of it.
          </p>
        </div>

        <div className={`${s.scene} ${s.delhi} ${s.enter}`} data-at={0.44}>
          <Panel className={s.delhiCity} desk="0 0, 58 0, 50 100, 0 100" phone="0 0, 100 0, 100 34, 0 40" at={0.44} from="0 0">
            <img src="/story/delhi.webp" alt="Railway tracks running into a city" width={1600} height={1000} loading="lazy" />
            <Narrator className={s.delhiDate}>
              <time dateTime="2024">2024</time> Delhi. One bag, one exam: JEE.
            </Narrator>
          </Panel>
          <Panel className={s.prime} desk="59.3 0, 100 0, 100 42, 55.5 50" phone="0 42, 100 36, 100 64, 0 68" at={0.6} from="60% -40%">
            <Rays d={eyeRays} />
            <h2 className={s.primeTitle}>Prime arc.</h2>
            <p className={s.primeList}>
              Top of the lobby. <br /> Best coder in the room. <br /> Friends had problems, I had a laptop.
            </p>
          </Panel>
          <Panel className={s.class} desk="55.2 53, 100 45, 100 100, 51.3 100" phone="0 70, 100 66, 100 100, 0 100" at={0.76} from="50% 50%">
            <Smartboard />
            <Narrator className={s.classNote}>The coaching smartboard had a mind of its own that day. Nobody knows why.</Narrator>
          </Panel>
          <Sound className={s.donPrime} at={0.66}>
            ドン
          </Sound>
        </div>
      </div>
    </section>
  );
}

// ─── The quiet part, then the gym ────────────────────────────────────────────

function QuietPart() {
  return (
    <section data-track className={s.track} style={{ "--len": "1.7" } as Vars} aria-label="The quiet part and the gym">
      <div className={s.stage}>
        <div className={`${s.scene} ${s.quiet}`}>
          <img src="/story/quiet.webp" alt="A small figure sitting alone on a chair at the horizon" width={1920} height={1080} loading="lazy" />
          <p className={s.quietSay}>Then came a chapter I&apos;m not drawing.</p>
          <p className={s.quietNote} data-at={0.22}>
            It ended. Moving on.
          </p>
        </div>
        <div className={`${s.scene} ${s.gym} ${s.drop}`} data-at={0.5} data-slam="">
          <Rays d={burstRays} className={s.gymRays} />
          <img src="/story/gym.webp" alt="Baki in the middle of a high kick" width={900} height={1407} loading="lazy" />
          <div className={s.gymText}>
            <h2>So I went to the gym.</h2>
            <p>Anime before the workout. Anime after the workout.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── The mask and chapter two ────────────────────────────────────────────────

function ChapterTwo() {
  return (
    <section data-track className={s.track} style={{ "--len": "2.9" } as Vars} aria-label="The mask and chapter two">
      <div className={s.stage}>
        <div className={`${s.scene} ${s.mask}`}>
          <img src="/story/mask.webp" alt="Batman in the dark, only his eyes and the edge of his cape showing" width={1920} height={1080} loading="lazy" />
          <blockquote className={s.quote}>
            <p>The mask is not to hide who I am,</p>
            <p data-at={0.1}>but to create what I am.</p>
          </blockquote>
        </div>

        {/* You enter this chapter through his eye. */}
        <div className={`${s.scene} ${s.vidi}`}>
          <Panel className={s.vidiEye} desk="0 0, 100 0, 100 50, 0 62" phone="0 0, 100 0, 100 38, 0 44" at={0.42} from="0 0">
            <img src="/story/vidi-eye.webp" alt="Gojo looking through his fingers, one eye wide open" width={1900} height={1064} loading="lazy" />
            <Rays d={eyeRays} className={s.eyeLines} />
            <h2 className={s.big}>Vidi.</h2>
            <span className={s.lids} aria-hidden />
          </Panel>
          <Panel className={s.vidiMe} desk="0 65, 46 59.6, 40 100, 0 100" phone="0 46, 100 40, 100 74, 0 70" at={0.58} from="-60% 20%">
            <img src="/story/vidi-ansh.webp" alt="Ansh giving a thumbs up" width={691} height={1100} loading="lazy" />
            <div className={s.profile}>
              <p className={s.name}>Ansh</p>
              <p>Recorded in India</p>
              <p>Current phase: Vidi (I saw)</p>
            </div>
          </Panel>
          <Panel className={s.vidiNow} desk="47.3 59.4, 100 53, 100 100, 41.3 100" phone="0 72, 100 76, 100 100, 0 100" at={0.74} from="50% 40%">
            <p className={s.deployed}>Back to code. Back on Discord.</p>
            <Narrator className={s.vidiDate}>
              <time dateTime="2025">2025</time> This time for something bigger.
            </Narrator>
          </Panel>
        </div>
      </div>
    </section>
  );
}

// ─── The crew, the bots and this website ─────────────────────────────────────

// Just above each head in crew.webp, in percent of the picture: from the left, from the bottom.
// The last one is Ansh, in the middle, above them all.
const HEADS = ["13.6 55", "26.5 41", "43.6 52", "59.5 51", "74.6 48", "89.8 50", "50 77.5"];

function Crew({ crew, owner }: CrewProps) {
  return (
    <section data-track className={s.track} style={{ "--len": "3.2" } as Vars} aria-label="The crew, the bots and this website">
      <div className={s.stage}>
        <div className={`${s.scene} ${s.crew}`}>
          <img src="/story/crew.webp" alt="The Straw Hat crew from behind, left arms raised with the X mark" width={1920} height={1080} loading="lazy" />
          <ul className={s.friends}>
            {[...crew, owner].map((friend, i) => {
              if (!friend) return null;
              const [x, y] = HEADS[i].split(" ");
              return (
                <li key={friend.id} className={friend === owner ? s.me : undefined} style={{ "--x": `${x}%`, "--y": `${y}%` } as Vars} data-at={0.01 + i * 0.015}>
                  <img src={friend.avatar} alt="" width={256} height={256} loading="lazy" />
                  <span>{friend.name}</span>
                </li>
              );
            })}
          </ul>
          <h2 className={s.crewSay}>Found my people in a Discord server.</h2>
        </div>

        <div className={`${s.scene} ${s.made} ${s.enter}`} data-at={0.26}>
          <Panel className={s.madeBots} desk="0 0, 42 0, 35 100, 0 100" phone="0 0, 100 0, 100 34, 0 40" at={0.26} from="0 0">
            <img src="/home/mod-bot.svg" alt="A robot holding a ban hammer" width={300} height={340} loading="lazy" />
            <Narrator className={s.madeBotsNote}>Made them bots. Then websites. Then more bots.</Narrator>
          </Panel>
          <Panel className={s.veniHands} desk="43.2 0, 100 0, 100 44, 39.2 57" phone="0 42, 100 36, 100 66, 0 62" at={0.44} from="60% -30%">
            <img src="/story/veni-hands.webp" alt="Two hands on the grips of two swords" width={1160} height={1080} loading="lazy" />
            <Narrator className={s.veniBuild}>
              <time dateTime="2025-04-03">3 Apr 2025</time> Started building this website.
            </Narrator>
          </Panel>
          <Sound className={s.shakin} at={0.49}>
            シャキーッ
          </Sound>
          <Panel className={s.veniLaunch} desk="39 60, 100 47, 100 100, 36.2 100" phone="0 64, 100 68, 100 100, 0 100" at={0.64} from="40% 60%">
            <Rays d={burstRays} />
            <p className={s.launch}>
              <span>hisarchives.xyz</span> launched
            </p>
            <Narrator className={s.veniLaunched}>
              <time dateTime="2025-10-22">22 Oct 2025</time> The archive begins here.
            </Narrator>
          </Panel>
          <Sound className={s.don} at={0.7}>
            ドン
          </Sound>
        </div>
      </div>
    </section>
  );
}

// ─── The fall and RAW Studio ─────────────────────────────────────────────────

function Fall() {
  return (
    <section data-track className={s.track} style={{ "--len": "2.1" } as Vars} aria-label="The fall and RAW Studio">
      <div className={s.stage}>
        <div className={`${s.scene} ${s.fall}`}>
          <img src="/story/chair.webp" alt="Shinji sitting on a folding chair with his head down" width={1600} height={1340} loading="lazy" />
          <div className={s.fallText}>
            <h2>Then I tried animation.</h2>
            <p data-at={0.1}>Nights of work. Posted it on Instagram.</p>
            <p className={s.views} data-at={0.2}>
              1.4k <span>views</span>
            </p>
            <p data-at={0.32}>I stopped showing people things for a while.</p>
          </div>
        </div>
        <div className={`${s.scene} ${s.raw} ${s.drop}`} data-at={0.52} data-slam="">
          <img src="/story/stage.webp" alt="A packed concert crowd holding up light sticks" width={1900} height={1129} loading="lazy" />
          <div className={s.rawText}>
            <h2>Then I joined RAW Studio.</h2>
            <p>Managing the server. Hosting games. Running events. Writing code again.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── The four things being carried ───────────────────────────────────────────

const petals = [
  [8, 0, 11], [19, 4, 14], [31, 8, 12], [44, 2, 15], [58, 6, 13], [69, 10, 11], [80, 3, 16], [92, 7, 12],
];

function Meadow({ className }: { className: string }) {
  return (
    <div className={`${s.meadow} ${className}`}>
      <span className={s.beautySun} />
      <svg className={s.field} viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path fill="#e59a62" d="M0 150C240 70 480 190 760 120S1230 60 1440 130V420H0Z" />
        <path fill="#c9693f" d="M0 230C300 160 520 270 820 210S1260 170 1440 220V420H0Z" />
        <path fill="#5b7a4a" d="M0 320C260 270 600 350 900 300S1290 280 1440 310V420H0Z" />
        {Array.from({ length: 46 }, (_, i) => {
          const x = (i * 197) % 1440;
          const y = 318 + ((i * 53) % 92);
          const r = 7 + (i % 4) * 2.5;
          return (
            <g key={i} transform={`translate(${x} ${y})`} fill={["#fff2dd", "#eaa3a4", "#ffe08a", "#d8433f"][i % 4]}>
              <path d={`M0 4V${26 + (i % 3) * 9}`} stroke="#35502f" strokeWidth="3" />
              <circle cx={-r * 0.8} r={r * 0.72} />
              <circle cx={r * 0.8} r={r * 0.72} />
              <circle cy={-r * 0.8} r={r * 0.72} />
              <circle cy={r * 0.8} r={r * 0.72} />
              <circle r={r * 0.5} fill="#7d3b24" />
            </g>
          );
        })}
      </svg>
      <img src="/home/arnheid.webp" alt="" width={732} height={960} loading="lazy" />
    </div>
  );
}

function Carried() {
  return (
    <section data-track className={s.track} style={{ "--len": "4.1" } as Vars} aria-labelledby="carried">
      <div className={s.stage}>
        <div className={`${s.scene} ${s.nindo}`}>
          <img src="/story/nindo.webp" alt="Itachi lifting the edge of his straw hat" width={1000} height={1415} loading="lazy" />
          <div className={s.goal}>
            <h2 id="carried" className={s.carried}>
              What is being carried forward.
            </h2>
            <p className={s.gone}>Once I&apos;m done — I&apos;ll be gone.</p>
            <h3>The Nindo</h3>
            <p>My way of the ninja. The path I chose.</p>
          </div>
          <span className={s.kanji} aria-hidden lang="ja">
            忍道
          </span>
        </div>

        <div className={`${s.scene} ${s.domain}`}>
          <img src="/story/domain.webp" alt="Gojo making the hand sign for his domain" width={1918} height={1080} loading="lazy" />
          <div className={s.goal} data-at={0.32}>
            <h3>Domain Expansion</h3>
            <p>The body and mind locked in. No escape.</p>
          </div>
          <span className={s.kanji} data-at={0.32} aria-hidden lang="ja">
            領域展開
          </span>
        </div>

        <div className={`${s.scene} ${s.pressure}`} data-at={0.5} data-slam="">
          <img src="/story/pressure.webp" alt="Guts resting against a broken tree, his huge sword beside him" width={1800} height={1013} loading="lazy" />
          <div className={s.goal}>
            <h3>Pressure Is A Privilege</h3>
            <p>Earned, not given. Carry it anyway.</p>
          </div>
        </div>

        {/* The only colour page in the book. */}
        <div className={`${s.scene} ${s.beauty}`} data-at={0.7}>
          <Meadow className={s.grey} />
          <Meadow className={s.colour} />
          <div className={s.petals} aria-hidden>
            {petals.map(([left, delay, time]) => (
              <span key={left} style={{ left: `${left}%`, animationDelay: `-${delay}s`, animationDuration: `${time}s` }} />
            ))}
          </div>
          <div className={s.goal}>
            <h3>Beauty Saves</h3>
            <p>Beauty will save the world. Or at least — it saved me.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── The dates, and now ──────────────────────────────────────────────────────

const log = [
  ["2019", "2019", "Watched Mr. Robot"],
  ["2020", "2020", "Java and HTML"],
  ["2021", "2021", "Quit. School won"],
  ["2024-04", "Apr 2024", "Delhi, for JEE"],
  ["2024-10-26", "26 Oct 2024", "The idea of this project"],
  ["2025-01", "Jan 2025", "First day at the gym"],
  ["2025-04-03", "3 Apr 2025", "First line of this website"],
  ["2025-06", "Jun 2025", "Back on Discord, first bot"],
  ["2025-10-22", "22 Oct 2025", "hisarchives.xyz launched"],
  ["2026-02", "Feb 2026", "Animation. 1.4k views"],
  ["2026-04", "Apr 2026", "Joined RAW Studio"],
  ["2026-06-13", "13 Jun 2026", "HisArchives V3 deployed"],
  ["2026-12-31", "31 Dec 2026", "V4, and its own app"],
  ["2027", "2027", "Not written yet"],
];

function Now() {
  return (
    <section data-track className={s.track} style={{ "--len": "2" } as Vars} aria-label="The dates, and now">
      <div className={s.stage}>
        <div className={`${s.scene} ${s.log}`}>
          <h2>Nothing is forgotten.</h2>
          <ol>
            {log.map(([date, shown, text], i) => (
              <li key={date} data-at={(i * 0.024).toFixed(3)}>
                <time dateTime={date}>{shown}</time> {text}
              </li>
            ))}
          </ol>
        </div>
        <div className={`${s.scene} ${s.climb} ${s.enter}`} data-at={0.55}>
          <img src="/story/climb.webp" alt="A climber with a heavy pack going up a snow slope" width={1600} height={1158} loading="lazy" />
          <div className={s.climbText}>
            <h2>Now: a good college.</h2>
            <p>I want to be in rooms where I&apos;m not the best coder.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Chapter three, still being drawn ────────────────────────────────────────

function ChapterThree() {
  return (
    <section data-track className={s.track} style={{ "--len": "1.3" } as Vars} aria-label="Chapter three, unfinished">
      <div className={s.stage}>
        <div className={`${s.scene} ${s.vici}`}>
          <svg className={`${s.sketch} ${s.onDesk}`} viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden>
            <path pathLength={1} d="M430 40L972 40L972 625L404 690Z" />
            <path pathLength={1} d="M402 722L972 657L972 962L390 962Z" />
            <path pathLength={1} d="M415 370L985 366M700 25L692 700M440 60L960 610M960 60L420 668" className={s.guide} />
          </svg>
          <svg className={`${s.sketch} ${s.onPhone}`} viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden>
            <path pathLength={1} d="M50 345L950 325L950 700L50 725Z" />
            <path pathLength={1} d="M50 748L950 723L950 965L50 965Z" />
            <path pathLength={1} d="M30 530L970 520M500 310L500 740" className={s.guide} />
          </svg>
          <div className={s.man}>
            <img src="/story/vici-pencil.webp" alt="A man seen from behind, half pencil and half ink" loading="lazy" />
            <img className={s.inked} src="/story/vici-ink.webp" alt="" loading="lazy" />
          </div>
          <div className={s.viciText}>
            <h2 className={s.viciTitle}>Vici.</h2>
            <p className={s.year}>2027</p>
            <p>Vincam. I will conquer.</p>
            <p>Keep building. Keep becoming.</p>
          </div>
          <div className={s.next}>
            <p className={s.toBe}>To be continued</p>
            <span className={s.tsuzuku} aria-hidden lang="ja">
              つづく
            </span>
            <p>Records continue to accumulate. The archive remains active.</p>
            <div className={s.buttons}>
              <Link href="/archives" className={s.button}>
                Enter the archives
              </Link>
              <Link href="/journal" className={s.button}>
                Read the journal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type CrewProps = { crew: (Person | null)[]; owner: Person | null };

export function StoryPage({ crew, owner }: CrewProps) {
  const root = useRef<HTMLElement>(null);
  useStoryMotion(root);
  return (
    <main ref={root} className={`${home.page} ${s.root} ${dela.variable} ${shrikhand.variable} ${rozha.variable} ${baloo.variable}`}>
      <TopStrip current="/me" />
      <ChapterOne />
      <PrimeArc />
      <QuietPart />
      <ChapterTwo />
      <Crew crew={crew} owner={owner} />
      <Fall />
      <Carried />
      <Now />
      <ChapterThree />
    </main>
  );
}
