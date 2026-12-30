"use client";

import { useCallback, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useArchiveMotion } from "@/components/archive-motion";
import { baloo, rozha, shrikhand } from "@/components/home-fonts";
import { TopStrip } from "@/components/top-strip";
import type { ArchiveCard } from "@/lib/archive/types";
import home from "./identity-page.module.css";
import s from "./archive-page.module.css";

// ─── Sea scene ────────────────────────────────────────────────────────────────

function Longship({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 240 150" aria-hidden>
      <path className={s.sail} d="M70 26H170C178 50 177 72 168 92 140 83 100 83 72 92 63 72 62 50 70 26Z" />
      <path className={s.sailStripe} d="M84 26h15c-3 20-3 40 0 60l-15 2c-4-20-4-42 0-62zM113 26h14v58h-14zM141 26h15c4 20 4 42 0 62l-15-2c3-20 3-40 0-60z" />
      <path
        className={s.hull}
        d="M118 12h4v92h-4zM64 21h112v5H64zM20 108C13 92 13 74 23 60c5-7 14-4 13 3 0 5-6 6-9 3-1 18 8 34 26 42h134c18-8 27-24 26-42-3 3-9 2-9-3-1-7 8-10 13-3 10 14 10 32 3 48-10 26-40 34-100 34S30 134 20 108Z"
      />
      {[66, 88, 110, 132, 154, 176].map((x) => (
        <circle key={x} className={s.shield} cx={x} cy="111" r="8.5" />
      ))}
    </svg>
  );
}

// Light on the water: x, y, width. The first set stays clear of the title and Thorfinn.
const sunGlints = [[-340, 28, 140], [-352, 78, 84], [400, 40, 44], [815, 26, 150], [900, 58, 190], [850, 90, 90]];
const moonGlints = [[500, 24, 200], [550, 48, 110], [460, 76, 260], [560, 104, 130]];

function Glints({ className, lines }: { className: string; lines: number[][] }) {
  return (
    <svg className={className} viewBox="0 0 1200 260" preserveAspectRatio="xMidYMin slice" aria-hidden>
      {lines.map(([x, y, w], i) => (
        <rect key={y} x={x} y={y} width={w} height="5" rx="2.5" style={{ animationDelay: `${i * -0.9}s` }} />
      ))}
    </svg>
  );
}

// Stalks along the shore in front of Thorfinn: x, height, lean.
const stalks = [
  [30, 120, -6], [66, 150, 4], [98, 104, -3], [140, 168, 7], [176, 128, -5], [560, 118, -8], [598, 160, 3], [640, 138, 8], [676, 176, -4], [716, 126, 6], [752, 150, -2],
];

function Wheat() {
  return (
    <svg className={s.wheat} viewBox="0 0 800 200" aria-hidden>
      {stalks.map(([x, h, lean], i) => (
        <g key={x} className={x < 300 ? s.leftStalk : undefined} style={{ animationDelay: `${i * -0.7}s` }}>
          <path d={`M${x} 205Q${x} ${205 - h / 2} ${x + lean * 2} ${205 - h}`} />
          {[0, 1, 2, 3].map((k) => (
            <path
              key={k}
              className={s.grain}
              d={`M${x + lean * 2} ${212 - h + k * 11}q-10-4-9-15 9 3 9 15 0-12 9-15 1 11-9 15z`}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

// The rings behind his head. They sweep on when he is lit.
function Rings() {
  return (
    <svg className={s.rings} viewBox="0 0 360 360" aria-hidden>
      <circle className={s.ringOuter} cx="180" cy="180" r="166" />
      <circle className={s.ringMid} cx="180" cy="180" r="140" pathLength="100" />
      <circle className={s.ringInner} cx="180" cy="180" r="114" pathLength="100" />
      <g className={s.brackets}>
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M180 26v28M166 40h28" transform={`rotate(${a} 180 180)`} />
        ))}
      </g>
    </svg>
  );
}

function SeaScene() {
  const ref = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(false);
  const reduceMotion = useReducedMotion();
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || reduceMotion) return;
    ref.current?.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
  };

  return (
    <div data-intro className={s.introTrack}>
    <section ref={ref} data-scene className={s.scene} data-lit={lit || undefined} onPointerMove={onPointerMove}>
      <div aria-hidden className={s.skyLit} />
      <div aria-hidden className={s.night}>
        <div className={home.stars} />
      </div>
      {/* A memory in the sky, on wide screens only */}
      <div aria-hidden className={s.memory} />
      <div aria-hidden className={s.sun} />
      <div aria-hidden className={s.sea}>
        <Glints className={s.glints} lines={sunGlints} />
      </div>
      <Longship className={s.ship} />

      <div
        className={s.thorfinn}
        onPointerEnter={(e) => e.pointerType === "mouse" && setLit(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setLit(false)}
        onClick={() => window.matchMedia("(hover: none)").matches && setLit((v) => !v)}
      >
        <Rings />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/home/thorfinn.webp" alt="Thorfinn smiling with his arms crossed" width={760} height={1079} draggable={false} />
      </div>

      <Wheat />
      <svg className={s.shore} viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden>
        <path d="M0 214C180 196 330 206 500 176S800 92 1000 70 1300 78 1440 52V300H0Z" />
      </svg>

      <div className={s.title}>
        <h1>Archives</h1>
        <p>Kahin pahunchne ke liye, kahin se nikalna bahut zaroori hota hai.</p>
      </div>
    </section>
    </div>
  );
}

// ─── Record art ───────────────────────────────────────────────────────────────

function CricketArt() {
  return (
    <svg className={s.artDrawn} viewBox="0 0 300 300" aria-hidden>
      <g transform="rotate(32 150 150)">
        <path fill="#1c2b22" d="M141 8h18a5 5 0 0 1 5 5v82h-28V13a5 5 0 0 1 5-5z" />
        <path stroke="#c8452f" strokeWidth="5" d="M136 28h28M136 46h28M136 64h28" />
        <path fill="#e9bf7c" d="M136 92h28c4 14 20 14 20 30v148c0 12-8 18-34 18s-34-6-34-18V122c0-16 16-16 20-30z" />
        <path fill="#c98f4c" d="M150 112l12 160c-4 6-20 6-24 0z" />
      </g>
      <circle cx="226" cy="216" r="34" fill="#b3282d" />
      <path fill="none" stroke="#fff2dd" strokeWidth="3" strokeDasharray="5 4" d="M204 192c18 10 28 28 28 56M212 186c18 10 28 28 28 56" />
    </svg>
  );
}

function NotebookArt() {
  return (
    <svg className={s.artDrawn} viewBox="0 0 300 300" aria-hidden>
      <g transform="rotate(-9 150 150)">
        <rect x="66" y="44" width="164" height="216" rx="8" fill="#5b1c2c" />
        <rect x="78" y="38" width="158" height="212" rx="5" fill="#fff2dd" />
        <path stroke="#7fa3a0" strokeWidth="3" d="M104 92h112M104 118h112M104 144h112M104 170h112M104 196h112" />
        <path stroke="#d9695f" strokeWidth="2.5" d="M98 38v212" />
        <path fill="none" stroke="#23394e" strokeWidth="5" strokeLinecap="round" d="M112 86c12-16 18 10 30-2s16 8 28-2 14 2 24-2M112 112c14-12 20 8 32-2s14 6 24-2M112 138c10-14 20 10 30-2s18 8 34-2" />
      </g>
      <g transform="rotate(38 214 196)">
        <path fill="#e2a33c" d="M204 96h20v124h-20z" />
        <path fill="#fff2dd" d="M204 220h20l-10 28z" />
        <path fill="#23211f" d="M210 237h8l-4 11z" />
        <path fill="#c8452f" d="M204 82h20v16h-20z" />
      </g>
    </svg>
  );
}

type Look = { bg: string; disc: string; art?: { src: string; cls: string } | "cricket" | "notebook" };

const looks: Record<string, Look> = {
  "discord-automation": { bg: "#7a2136", disc: "#ffd9a8", art: { src: "/home/mod-bot.svg", cls: s.artBot } },
  "tournament-platform": { bg: "#2f6048", disc: "#f6dfa6", art: "cricket" },
  hisarchives: { bg: "#174652", disc: "#fff2dd", art: { src: "/home/batman.webp", cls: s.artBat } },
  "jee-2027": { bg: "#3a5570", disc: "#f3b48c", art: { src: "/home/ascend.webp", cls: s.artWide } },
  fitness: { bg: "#3d0e1d", disc: "#e5423f", art: { src: "/home/sasuke.webp", cls: s.artSasuke } },
  memories: { bg: "#a4524c", disc: "#f8cfb2", art: { src: "/home/ansh-childhood.webp", cls: s.artChild } },
  notes: { bg: "#8a5a1f", disc: "#f7e3b4", art: "notebook" },
};
// Records added later take the next colour and show their own cover picture.
const spare: Look[] = [
  { bg: "#205a57", disc: "#f3b48c" },
  { bg: "#7a2136", disc: "#f6dfa6" },
  { bg: "#3a5570", disc: "#fff2dd" },
  { bg: "#8a5a1f", disc: "#f8cfb2" },
];

function RecordArt({ item, look }: { item: ArchiveCard; look: Look }) {
  /* eslint-disable @next/next/no-img-element */
  if (item.coverImageUrl) return <img src={item.coverImageUrl} alt="" className={s.artCover} />;
  if (look.art === "cricket") return <CricketArt />;
  if (look.art === "notebook") return <NotebookArt />;
  if (look.art) return <img src={look.art.src} alt="" className={look.art.cls} />;
  return <img src="/home/silhouette.webp" alt="" className={s.artSasuke} />;
  /* eslint-enable @next/next/no-img-element */
}

// ─── Shelf ────────────────────────────────────────────────────────────────────

function formatDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(parsed);
}

function Drawer({
  item,
  index,
  look,
  open,
  onOpen,
  onToggle,
}: {
  item: ArchiveCard;
  index: number;
  look: Look;
  open: boolean;
  onOpen: () => void;
  onToggle: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const panelId = `record-${item.id}`;

  return (
    <motion.li
      className={s.drawer}
      data-open={open || undefined}
      style={{ "--bg": look.bg, "--disc": look.disc } as CSSProperties}
      initial={reduceMotion ? false : { y: 70, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, delay: Math.min(index, 8) * 0.07, ease: [0.16, 1, 0.3, 1] }}
      // Only a real mouse move opens a drawer. Drawers sliding under a resting mouse do not.
      onPointerMove={(e) => e.pointerType === "mouse" && (e.movementX || e.movementY) && !open && onOpen()}
    >
      <div aria-hidden className={s.plate}>
        <RecordArt item={item} look={look} />
      </div>
      <h3 className={s.spine}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && onOpen()}
          onClick={() => (window.matchMedia("(hover: none)").matches ? onToggle() : onOpen())}
        >
          <span>{item.title}</span>
          <ChevronDown aria-hidden className={s.chevron} />
        </button>
      </h3>
      <div id={panelId} className={s.panel} inert={!open}>
        <p className={s.recordTitle}>{item.title}</p>
        <p>{item.description}</p>
        <p className={s.meta}>
          {item.shelfLabel}
          <br />
          {formatDate(item.archiveDate)}
        </p>
      </div>
    </motion.li>
  );
}

function Shelf({
  items,
  scrollIndex,
  openIds,
  setOpenIds,
}: {
  items: ArchiveCard[];
  scrollIndex: number;
  openIds: string[];
  setOpenIds: (update: (ids: string[]) => string[]) => void;
}) {
  // The hovered drawer wins; otherwise the one the scroll has reached is open.
  const isOpen = (id: string, i: number) => (openIds.length ? openIds.includes(id) : i === scrollIndex);

  return (
    <div data-shelf className={s.shelfTrack} style={{ "--count": Math.min(items.length, 10) } as CSSProperties}>
    <section className={s.shelfSection}>
      <h2>Archived Work</h2>
      {items.length ? (
        <>
          <p className={s.count}>
            {items.length} {items.length === 1 ? "record" : "records"}, last entry {formatDate(items[0].archiveDate)}
          </p>
          <ul className={s.shelf} onPointerLeave={(e) => e.pointerType === "mouse" && setOpenIds(() => [])}>
            {items.map((item, i) => (
              <Drawer
                key={item.rawId}
                item={item}
                index={i}
                look={looks[item.id] ?? spare[i % spare.length]}
                open={isOpen(item.id, i)}
                onOpen={() => setOpenIds(() => [item.id])}
                onToggle={() => setOpenIds((ids) => (ids.includes(item.id) ? ids.filter((id) => id !== item.id) : [...ids, item.id]))}
              />
            ))}
          </ul>
          <div aria-hidden className={s.plank} />
        </>
      ) : (
        <p className={s.count}>The shelf is empty right now. New records will show up here.</p>
      )}
    </section>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function ArchivePage({ initialItems = [] }: { initialItems?: ArchiveCard[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [scrollIndex, setScrollIndex] = useState(-1);
  // Hovering opens one drawer at a time. On touch screens the others stay open, so the page never jumps.
  const [openIds, setOpenIds] = useState<string[]>([]);
  const count = initialItems.length;

  const reached = useRef(-1);
  const onShelf = useCallback(
    (progress: number | null) => {
      const next = !progress ? -1 : Math.min(count - 1, Math.floor(progress * count));
      if (next === reached.current) return;
      reached.current = next;
      setScrollIndex(next);
      // Scrolling takes over from the mouse, but never from someone using the keyboard.
      if (!root.current?.querySelector("li :focus-visible")) setOpenIds(() => []);
    },
    [count],
  );
  useArchiveMotion(root, onShelf);

  return (
    <div ref={root} className={`${home.page} ${s.root} ${shrikhand.variable} ${rozha.variable} ${baloo.variable}`}>
      <TopStrip current="/archives" />
      <main>
        <SeaScene />
        <Shelf items={initialItems} scrollIndex={scrollIndex} openIds={openIds} setOpenIds={setOpenIds} />
        <section data-ending className={s.farSea}>
          <div aria-hidden className={s.farMoon} />
          <div aria-hidden className={s.farWater}>
            <Glints className={s.farGlints} lines={moonGlints} />
          </div>
          <Longship className={s.farShip} />
          <h2>Beauty Saves</h2>
        </section>
      </main>
      <footer className={`${home.footer} ${s.footer}`}>
        <div>
          <p className={home.brand}>hisarchives.xyz</p>
          <p>A living archive. Established 2025.</p>
        </div>
        <p className={home.footLinks}>
          <Link href="/">Home</Link>
          <Link href="/journal">Journal</Link>
        </p>
      </footer>
    </div>
  );
}
