"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import localFont from "next/font/local";
import Link from "next/link";
import { baloo, rozha, shrikhand } from "@/components/home-fonts";
import { useStoryMotion } from "@/components/story-motion";
import { TopStrip } from "@/components/top-strip";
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
              <time dateTime="2024-10-26">26 Oct 2024</time> The idea of this project.
            </Narrator>
          </Panel>
          <Panel className={s.veniHands} desk="43.2 0, 100 0, 100 44, 39.2 57" phone="0 49, 100 42, 100 70, 0 66" at={0.42} from="60% -30%">
            <img src="/story/veni-hands.webp" alt="Two hands on the grips of two swords" width={1160} height={1080} loading="lazy" />
            <Narrator className={s.veniBuild}>
              <time dateTime="2025-04-03">3 Apr 2025</time> Started building this website.
            </Narrator>
          </Panel>
          <Sound className={s.shakin} at={0.47}>
            シャキーッ
          </Sound>
          <Panel className={s.veniLaunch} desk="39 60, 100 47, 100 100, 36.2 100" phone="0 68, 100 72, 100 100, 0 100" at={0.64} from="40% 60%">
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
            <p className={s.deployed}>HisArchives V3 deployed.</p>
            <Narrator className={s.vidiDate}>
              <time dateTime="2026-06-13">13 Jun 2026</time> Nothing is forgotten.
            </Narrator>
          </Panel>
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

export function StoryPage() {
  const root = useRef<HTMLElement>(null);
  useStoryMotion(root);
  return (
    <main ref={root} className={`${home.page} ${s.root} ${dela.variable} ${shrikhand.variable} ${rozha.variable} ${baloo.variable}`}>
      <TopStrip current="/me" />
      <ChapterOne />
      <ChapterTwo />
      <Carried />
      <ChapterThree />
    </main>
  );
}
