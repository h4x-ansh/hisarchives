"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { Pause, Play, SkipForward } from "lucide-react";
import { baloo, rozha, shrikhand } from "@/components/home-fonts";
import { useHomeMotion } from "@/components/home-motion";
import { TopStrip } from "@/components/top-strip";
import s from "./identity-page.module.css";

// ─── Data ─────────────────────────────────────────────────────────────────────

const email = "anuneet.og@gmail.com";
const github = "https://github.com/h4x-ansh";

const figures = [
  { src: "/home/ansh-thumbs-up.webp", alt: "Ansh in a black shirt, smiling with a thumbs up", w: 691, h: 1100, cls: s.figThumb, sky: s.skyDusk, time: s.dusk },
  { src: "/home/sasuke.webp", alt: "Sasuke looking back over his shoulder, sword drawn", w: 705, h: 1300, cls: s.figSasuke, sky: s.skyNight, time: s.night },
  { src: "/home/ansh-mirror.webp", alt: "Ansh taking a mirror photo in a Michigan sweatshirt", w: 677, h: 900, cls: s.figMirror, sky: s.skyDawn, time: s.dawn },
];

const stats = [
  { value: "2+", label: "Years Building" },
  { value: "7+", label: "Projects Completed" },
  { value: "1", label: "Archive Live" },
  { value: "∞", label: "Curiosity Level" },
];

const skillCategories = [
  {
    label: "Development",
    skills: ["HTML / CSS", "TypeScript", "Java", "Next.js", "Supabase", "GitHub", "Vercel", "Frontend Dev", "Python"],
  },
  { label: "AI Automation", skills: ["Prompt Engineering", "ChatGPT", "Claude", "Automation Systems"] },
  { label: "Photography", skills: ["Mobile Photography", "Photo Editing", "Colour Grading", "Composition"] },
  { label: "Video Editing", skills: ["CapCut", "Premiere Pro", "Motion Graphics", "Reels Editing", "Shorts Editing"] },
];

const discordBotUrl =
  "https://discord.com/oauth2/authorize?client_id=1494645067552526408&scope=bot+applications.commands&permissions=1100337244374";

const experience = [
  {
    period: "2025 – Present",
    title: "Founder & Chief Archivist, HisArchives",
    desc: "Designed, built and still running a living archive where every decision gets recorded.",
  },
  {
    period: "2026 – Present",
    title: "Security Architect, whAlien V2",
    desc: "Leading a Discord security bot through a full rebuild: around 17,000 lines of Python, 26 modules, 56 services.",
  },
  {
    period: "2026 – Present",
    title: "Creator of Jarvis",
    desc: "Building a Windows assistant that hears its name, understands the order, does the job and talks back.",
  },
  {
    period: "2026",
    title: "Product Engineer, Notesify",
    desc: "Turned a five-step study ritual into one command, then made its PDFs render 61% faster.",
  },
  {
    period: "2026",
    title: "Boss Designer, Ascend",
    desc: "Gave the JEE syllabus health bars. Around 50 chapters, 230 topics, and every chapter is a boss fight.",
  },
  { period: "2025 – Present", title: "Freelancer", desc: "Open to frontend development and video editing work." },
  { period: "2024 – 2025", title: "Freelance Video Editor", desc: "Edited reels, shorts, and long-form content for clients." },
  { period: "2024 – 2026", title: "Discord Moderator", desc: "Moderated and managed communities across multiple servers." },
];

// Words are wrapped one by one so they can light up while scrolling.
function Lit({ children }: { children: string }) {
  return children.split(" ").map((word, i) => (
    <span key={i} data-word>
      {i > 0 ? " " : ""}
      {word}
    </span>
  ));
}

// ─── Landscape ───────────────────────────────────────────────────────────────

const poles = [170, 525, 915, 1290];
const wires = [
  { arm: -30, y: 138 },
  { arm: 30, y: 138 },
  { arm: -22, y: 162 },
  { arm: 22, y: 162 },
];

function PowerLines() {
  const stops = [-190, ...poles, 1650];
  return (
    <svg className={s.lines} viewBox="0 0 1440 500" preserveAspectRatio="xMidYMax slice" aria-hidden>
      {poles.map((x) => (
        <path key={x} d={`M${x} 118V460M${x - 34} 140h68M${x - 26} 164h52`} strokeWidth="5" />
      ))}
      {wires.map((w) => (
        <path
          key={`${w.arm}-${w.y}`}
          strokeWidth="1.6"
          d={stops
            .slice(1)
            .map((x, i) => `M${stops[i] + w.arm} ${w.y}Q${(stops[i] + x) / 2 + w.arm} ${w.y + 58} ${x + w.arm} ${w.y}`)
            .join("")}
        />
      ))}
      {/* Birds resting on the top wire */}
      <g className={s.birds}>
        {[
          [322, 163],
          [344, 166],
          [382, 166],
          [1086, 166],
          [1118, 166],
        ].map(([x, y]) => (
          <path key={x} d={`M${x} ${y}c-5-2-6-10 0-12 1-4 7-4 8 0l3 1-3 2c0 6-3 9-8 9l-4 6z`} />
        ))}
      </g>
    </svg>
  );
}

function Clouds() {
  return (
    <svg className={s.clouds} viewBox="0 0 1440 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <g className={s.cloudA}>
        <rect x="190" y="176" width="300" height="11" rx="5.5" />
        <rect x="270" y="161" width="170" height="11" rx="5.5" />
        <rect x="150" y="193" width="150" height="7" rx="3.5" />
      </g>
      <g className={s.cloudB}>
        <rect x="860" y="108" width="280" height="11" rx="5.5" />
        <rect x="960" y="93" width="230" height="11" rx="5.5" />
        <rect x="1020" y="125" width="130" height="7" rx="3.5" />
      </g>
      <g className={s.cloudB}>
        <rect x="440" y="232" width="210" height="9" rx="4.5" />
        <rect x="500" y="246" width="110" height="7" rx="3.5" />
        <rect x="980" y="214" width="250" height="9" rx="4.5" />
      </g>
    </svg>
  );
}

function Hills() {
  return (
    <svg className={s.hills} viewBox="0 0 1440 500" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <path className={s.hillFar} d="M0 300 90 262 170 284 300 206 372 246 450 218 560 282 690 246 780 274 900 210 985 256 1090 190 1180 246 1270 218 1440 290V500H0Z" />
      <path className={s.hillMid} d="M0 352C130 306 260 312 390 348S650 372 800 340 1090 300 1220 330 1380 352 1440 338V500H0Z" />
    </svg>
  );
}

// ─── Opening scene ────────────────────────────────────────────────────────────

const HOLD_MS = 6500;

function Hoarding() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const sceneRef = useRef<HTMLElement>(null);

  const next = useCallback(() => setIndex((i) => (i + 1) % figures.length), []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  // Restarts on every change, so pressing Next always gives a full hold.
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(next, HOLD_MS);
    return () => window.clearTimeout(t);
  }, [playing, index, next]);

  // The layers shift slightly with the mouse, so the scene has depth.
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = sceneRef.current;
    el?.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
    el?.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
  };

  return (
    <div data-intro className={s.introTrack}>
    <section ref={sceneRef} className={`${s.scene} ${figures[index].time}`} aria-label="Ansh" onPointerMove={onPointerMove}>
      <div aria-hidden className={s.backdrop}>
        {figures.map((f, i) => (
          <div key={f.src} className={`${s.sky} ${f.sky} ${i === index ? s.on : ""}`} />
        ))}
        <div className={s.brush} />
        <div className={s.sunTrack}>
          <div className={s.sun} />
        </div>
        <Clouds />
        <Hills />
        <PowerLines />
        <div className={s.nightfall} />
      </div>

      <div className={s.cast}>
        {figures.map((f, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={f.src}
            src={f.src}
            alt={f.alt}
            aria-hidden={i !== index}
            width={f.w}
            height={f.h}
            fetchPriority={i === 0 ? "high" : "auto"}
            className={`${s.figure} ${f.cls} ${i === index ? s.on : ""}`}
          />
        ))}
      </div>

      <svg className={s.ground} viewBox="0 0 1440 500" preserveAspectRatio="none" aria-hidden>
        <path d="M0 96C200 40 420 26 640 62S1080 120 1440 34V500H0Z" />
      </svg>

      <div className={s.title}>
        <h1>
          <span>Ansh</span>
        </h1>
        <p className={s.roles}>Designer. Developer. Builder.</p>
        <p className={s.tagline}>I build digital systems that last. Archive-first, mission-driven, and always shipping.</p>
        <Link href="/archives" className={s.cta}>
          View Archives
        </Link>
      </div>

      <p className={s.facts}>
        <span>Based in India</span>
        <span>Focused on JEE 2027</span>
      </p>
      <div className={s.controls}>
        <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause pictures" : "Play pictures"}>
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        </button>
        <button type="button" onClick={next} aria-label="Next picture">
          <SkipForward aria-hidden />
        </button>
      </div>
    </section>
    </div>
  );
}

// ─── Work posters ─────────────────────────────────────────────────────────────

// The size lets lazy loading see the picture before it has loaded.
function PosterArt({ src, w, h, cls }: { src: string; w: number; h: number; cls: string }) {
  return (
    <>
      <span aria-hidden className={s.posterSun} />
      <Hills />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={w} height={h} loading="lazy" className={`${s.posterArt} ${cls}`} />
    </>
  );
}

// Only this button is a link. The rest of the poster is not clickable.
function PosterGo({ href, project, children }: { href: string; project: string; children: string }) {
  const label = `${children}: ${project}`;
  if (href.startsWith("/")) {
    return (
      <Link href={href} aria-label={label} className={s.posterGo}>
        {children}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      aria-label={label}
      className={s.posterGo}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

function PosterCaption({ title, sub, year }: { title: string; sub: string; year: string }) {
  return (
    <span className={s.posterCaption}>
      <span className={s.posterTitle}>{title}</span>
      <span>{sub}</span>
      <span>{year}</span>
    </span>
  );
}

const projectNames = ["HisArchives", "Notesify", "Ascend", "Discord Bot", "OWO Tool"];

// ─── Page ─────────────────────────────────────────────────────────────────────

export function IdentityPage() {
  const root = useRef<HTMLDivElement>(null);
  const jumpTo = useHomeMotion(root);

  return (
    <div ref={root} className={`${s.page} ${shrikhand.variable} ${rozha.variable} ${baloo.variable}`}>
      <TopStrip />
      <main>
        <Hoarding />

        <section aria-label="In numbers" className={s.stats}>
          <dl>
            {stats.map((st) => (
              <div key={st.label}>
                <dt>{st.label}</dt>
                <dd>{st.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={s.about} aria-labelledby="about-title">
          <div data-rise className={s.portrait}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/home/ansh-childhood.webp" alt="Ansh as a kid, grinning and holding a white bird" width={820} height={800} loading="lazy" />
          </div>
          <div data-lit className={s.aboutText}>
            <h2 id="about-title">
              <Lit>{"I'm a student building digital infrastructure."}</Lit>
            </h2>
            <p>
              <Lit>
                {
                  "Started with curiosity. Ended up building HisArchives — a living archive of work, discipline, and unfinished ambition. I believe in clarity, precision, and craftsmanship in everything I build."
                }
              </Lit>
            </p>
            <p>
              <Lit>Every project gets documented. Every decision gets recorded. The archive stays active.</Lit>
            </p>
            <a href="#skills" className={s.textLink}>
              More about me
            </a>
          </div>
        </section>

        <section id="skills" className={s.skills} aria-labelledby="skills-title">
          <h2 id="skills-title">Skills</h2>
          <div className={s.signboard}>
            {skillCategories.map((cat) => (
              <div key={cat.label} data-lit className={s.signRow}>
                <h3>{cat.label}</h3>
                <ul>
                  {cat.skills.map((skill) => (
                    <li key={skill} data-word>
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section data-stage className={s.work} aria-labelledby="work-title">
          <div className={s.stage}>
          <div className={s.workHead}>
            <h2 id="work-title">Featured Work</h2>
            <Link href="/archives" className={s.textLink}>
              View Archives
            </Link>
          </div>
          <div className={s.wall}>
            <div data-poster className={`${s.poster} ${s.posterArchive}`}>
              <PosterArt src="/home/batman.webp" w={940} h={300} cls={s.artBat} />
              <PosterCaption title="HisArchives" sub="Sasta Portfolio" year="2024" />
              <PosterGo href="/me" project="HisArchives">Read the story</PosterGo>
            </div>
            <div data-poster className={`${s.poster} ${s.posterNotes}`}>
              <PosterArt src="/home/notesify.webp" w={1400} h={788} cls={s.artNotes} />
              <PosterCaption title="Notesify" sub="YouTube lectures into handwritten notes" year="2026" />
              <PosterGo href={`${github}/notesify`} project="Notesify">See the code</PosterGo>
            </div>
            <div data-poster className={`${s.poster} ${s.posterAscend}`}>
              <PosterArt src="/home/ascend.webp" w={1344} h={756} cls={s.artAscend} />
              <PosterCaption title="Ascend" sub="JEE planner where chapters are bosses" year="2026" />
              <PosterGo href={`${github}/jeeplanner`} project="Ascend">See the code</PosterGo>
            </div>
            <div data-poster className={`${s.poster} ${s.posterBot}`}>
              <PosterArt src="/home/mod-bot.svg" w={720} h={800} cls={s.artBot} />
              <PosterCaption title="Discord Bot" sub="Multipurpose Moderation Bot" year="2025" />
              <PosterGo href={discordBotUrl} project="Discord Bot">Add to Discord</PosterGo>
            </div>
            <div data-poster className={`${s.poster} ${s.posterOwo}`}>
              <PosterArt src="/home/owo.webp" w={1408} h={704} cls={s.artOwo} />
              <PosterCaption title="OWO Tool" sub="Reverse Engineered Auto Farmer" year="2026" />
              <PosterGo href="/me" project="OWO Tool">Get early access</PosterGo>
            </div>
          </div>
          <div className={s.bars}>
            {projectNames.map((name, i) => (
              <button key={name} type="button" data-bar onClick={() => jumpTo(i)}>
                {name}
              </button>
            ))}
          </div>
          </div>
        </section>

        <section className={s.record} aria-labelledby="experience-title">
          <h2 id="experience-title">Experience</h2>
          <ol data-lit>
            {experience.map((r) => (
              <li key={r.title} data-word>
                <span className={s.period}>{r.period}</span>
                <h3>{r.title}</h3>
                <p>{r.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="contact" data-ending className={s.contact} aria-labelledby="contact-title">
          <div aria-hidden className={s.nightScene}>
            <div className={s.stars} />
            <div className={s.moon} />
            <Clouds />
            <Hills />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/home/silhouette.webp" alt="" width={305} height={900} loading="lazy" className={s.watcher} />
            <svg className={s.ledge} viewBox="0 0 1440 200" preserveAspectRatio="none">
              <path d="M0 150C300 150 520 128 760 74S1100 20 1220 26 1400 60 1440 70V200H0Z" />
            </svg>
          </div>
          <div className={s.contactText}>
            <h2 id="contact-title">Have a project in mind?</h2>
            <p>I&apos;m currently building. Reach out if it matters.</p>
            <Link href="/live" className={s.cta}>
              Get in touch
            </Link>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div>
          <p className={s.brand}>hisarchives.xyz</p>
          <p>Building digital experiences that matter.</p>
          <p>A living archive. Established 2025.</p>
        </div>
        <p className={s.footLinks}>
          <a href={github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={`mailto:${email}`}>Email</a>
        </p>
      </footer>
    </div>
  );
}
