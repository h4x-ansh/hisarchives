"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { Pause, Play, SkipForward } from "lucide-react";
import { baloo, rozha, shrikhand } from "@/components/home-fonts";
import { useHomeMotion } from "@/components/home-motion";
import { EnterGate } from "@/components/enter-gate";
import { TopStrip } from "@/components/top-strip";
import s from "./identity-page.module.css";

// ─── Data ─────────────────────────────────────────────────────────────────────

const email = "anuneet.og@gmail.com";
const github = "https://github.com/h4x-ansh";

const figures = [
  { src: "/home/ansh-thumbs-up-line.webp", alt: "Ansh in a black shirt, smiling with a thumbs up", w: 723, h: 1116, cls: s.figThumb, sky: s.skyDusk, time: s.dusk },
  { src: "/home/sasuke-line.webp", alt: "Sasuke looking back over his shoulder, sword drawn", w: 735, h: 1315, cls: s.figSasuke, sky: s.skyNight, time: s.night },
  { src: "/home/ansh-lift-line.webp", alt: "Ansh in a brown blazer, taking a mirror photo in a lift", w: 807, h: 931, cls: s.figLift, sky: s.skyDawn, time: s.dawn },
];

const stats = [
  { value: "2+", label: "Years Building" },
  { value: "15+", label: "Projects Completed" },
  { value: "1", label: "Archive Live" },
];

const skillCategories = [
  {
    label: "Development",
    skills: ["HTML / CSS", "TypeScript", "Java", "Next.js", "Supabase", "GitHub", "Vercel", "Frontend Dev", "Python", "Prompt Engineering"],
  },
  {
    label: "Behind the Lens",
    skills: ["Mobile Photography", "Composition", "Photo Editing", "Colour Grading", "Premiere Pro", "CapCut", "Motion Graphics", "Reels & Shorts"],
  },
  { label: "Classified", skills: ["Reverse Engineering", "Breaking Things on Purpose", "Disappearing for Weeks", "Coming Back with Something New"] },
];

const discordBotUrl =
  "https://discord.com/oauth2/authorize?client_id=1494645067552526408&scope=bot+applications.commands&permissions=1100337244374";

const experience = [
  {
    period: "2026",
    title: "Founder, Notesify",
    desc: "Turns long YouTube lectures into handwritten notes with one command.",
  },
  {
    period: "2026 – Present",
    title: "Head of Security, whAlien V2",
    desc: "Runs the bot that keeps raids and scams out of Discord servers.",
  },
  {
    period: "2026 – Present",
    title: "Building My Own Jarvis",
    desc: "Watched Iron Man, wanted one. It hears its name and talks back.",
  },
  {
    period: "2026",
    title: "Game Designer, Ascend",
    desc: "Turned the JEE syllabus into a boss fight, one health bar at a time.",
  },
  {
    period: "2026",
    title: "Reverse Engineer, OWO Tool",
    desc: "Took the game apart until it could play itself.",
  },
  {
    period: "2024 – Present",
    title: "Ghost Editor, Cool Clients",
    desc: "Reels, shorts and long-form. The names stay off the record.",
  },
  {
    period: "2024 – Present",
    title: "Server Manager, Discord",
    desc: "Started as a mod on the night shift. Now managing the server.",
  },
  {
    period: "2025 – Present",
    title: "Freelancer",
    desc: "Frontend and video editing. A few projects at a time.",
  },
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

/** The cat from the live room, waiting for mail. */
function CatOnMailbox() {
  return (
    <svg className={s.watcher} viewBox="30 45 190 355">
      <path className={s.post} d="M116 255h20v225h-20z" />
      <path className={s.box} d="M72 183H178a32 32 0 0 1 32 32V262H72Z" />
      <path className={s.door} d="M40 262V215a32 32 0 0 1 64 0V262Z" />
      <path className={s.knob} d="M64 212h16" />
      <path className={s.flag} d="M186 232V166h24v17h-19v49Z" />
      <g className={s.cat}>
        <path className={s.tail} d="M138 178C160 184 160 204 152 218S146 244 160 246" />
        <path d="M118 98C98 98 89 126 81 148C73 171 78 186 91 186H145C158 186 163 171 155 148C147 126 138 98 118 98Z" />
        <path className={s.ear} d="M93 86C91 76 91 66 93 57C101 60 108 64 114 70Z" />
        <path d="M143 86C145 76 145 66 143 57C135 60 128 64 122 70Z" />
        <ellipse cx="118" cy="87" rx="27" ry="22" />
        <path className={s.scarf} d="M97 102C109 111 127 111 139 102L143 112C137 116 134 117 131 118L137 142 124 144 120 120C109 120 100 117 93 112Z" />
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
        <p className={s.roles}>Designer. Developer. Gamer.</p>
        <p className={s.tagline}>I make stuff. Sometimes it even works.</p>
        <Link href="/archives" className={s.cta}>
          View Archives
        </Link>
      </div>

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
      <EnterGate />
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
              <Lit>Just a kid who never stopped making things.</Lit>
            </h2>
            <p>
              <Lit>Student by day. By night I disappear into my room, put my headphones on and build things nobody asked for. I design it, break it, fix it, then lose a few games and call it research.</Lit>
            </p>
            <p>
              <Lit>Most of my best ideas show up after 2am. No cape, no master plan. Just a laptop, a loud playlist and a terrible sleep schedule.</Lit>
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
            <CatOnMailbox />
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
