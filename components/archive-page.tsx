"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import type { ArchiveCard } from "@/lib/archive/types";

const currentYear = String(new Date().getFullYear());

const fallbackArchivedWork: ArchiveCard[] = [
  {
    id: "001",
    rawId: "001",
    title: "Discord Automation",
    description: "Utility tooling and workflow automation preserved as an active line of work.",
    status: "Active",
    year: currentYear,
    archiveDate: "2026-06-04",
    accent: "#3b82f6",
    word: "DISCORD",
    href: "/archives/discord-automation",
    shelfLabel: "Coding / Systems",
  },
  {
    id: "002",
    rawId: "002",
    title: "Tournament Platform",
    description: "A structured competitive system archived after its first complete pass.",
    status: "Archived",
    year: currentYear,
    archiveDate: "2026-06-04",
    accent: "#eab308",
    word: "TOURNAMENT",
    href: "/archives/tournament-platform",
    shelfLabel: "Cricket / Competition",
  },
  {
    id: "003",
    rawId: "003",
    title: "HisArchives",
    description: "The record itself, evolving in public while staying personal.",
    status: "Building",
    year: currentYear,
    archiveDate: "2026-06-04",
    accent: "#6d28d9",
    word: "HISARCHIVES",
    href: "/archives/hisarchives",
    shelfLabel: "Projects / Archive",
  },
  {
    id: "004",
    rawId: "004",
    title: "JEE 2027",
    description: "A long-running objective tracked as a live archive record.",
    status: "Active",
    year: currentYear,
    archiveDate: "2026-06-04",
    accent: "#38bdf8",
    word: "JEE 2027",
    href: "/now",
    shelfLabel: "Study / Mission",
  },
  {
    id: "005",
    rawId: "005",
    title: "Fitness",
    description: "Conditioning, consistency, and body discipline stored as a living log.",
    status: "Active",
    year: currentYear,
    archiveDate: "2026-06-04",
    accent: "#10b981",
    word: "FITNESS",
    href: "/me",
    shelfLabel: "Health / Routine",
  },
  {
    id: "006",
    rawId: "006",
    title: "Memories",
    description: "Personal fragments, moments, and reminders kept inside the archive.",
    status: "Active",
    year: currentYear,
    archiveDate: "2026-06-04",
    accent: "#fb7185",
    word: "MEMORIES",
    href: "/timeline",
    shelfLabel: "Moments / Notes",
  },
  {
    id: "007",
    rawId: "007",
    title: "Notes",
    description: "Quick records, references, and ideas that remain available later.",
    status: "Open",
    year: currentYear,
    archiveDate: "2026-06-04",
    accent: "#f59e0b",
    word: "NOTES",
    href: "/activity",
    shelfLabel: "Reference / Drafts",
  },
];


function ThorfinnFigure() {
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="relative select-none cursor-pointer"
      style={{ width: 340 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ zIndex: 0 }}>
        <div style={{
          width: 320, height: 420,
          background: "radial-gradient(ellipse at 50% 60%, rgba(80,40,180,0.22), transparent 68%)",
          filter: "blur(40px)",
          opacity: hovered ? 1 : 0.5,
          transition: "opacity 0.6s ease",
        }} />
      </div>

      {/* Norse runic targeting circle — SVG */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ zIndex: 1 }}>
        <svg viewBox="0 0 340 480" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <defs>
            <filter id="arc-glow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>

          {/* Outer rotating dashed ring — around head */}
          <circle cx={166} cy={120} r={100}
            fill="none" stroke="rgba(139,92,246,0.38)" strokeWidth={1.2} strokeDasharray="4 8"
            style={{ transformOrigin: "166px 120px", animation: reduceMotion ? undefined : "runic-rot 24s linear infinite" }}
          />

          {/* Mid arc — appears on hover */}
          <circle cx={166} cy={120} r={76}
            fill="none"
            stroke="rgba(139,92,246,0.7)" strokeWidth={1.5}
            strokeDasharray={hovered ? "240 50" : "0 500"}
            strokeDashoffset={-10}
            filter="url(#arc-glow)"
            style={{
              transformOrigin: "166px 120px",
              transition: reduceMotion ? undefined : "stroke-dasharray 0.7s ease",
              animation: reduceMotion ? undefined : "runic-rot-rev 16s linear infinite",
            }}
          />

          {/* Inner tight arc */}
          <circle cx={166} cy={120} r={56}
            fill="none"
            stroke="rgba(180,140,255,0.65)" strokeWidth={1.2}
            strokeDasharray={hovered ? "160 60" : "0 500"}
            filter="url(#arc-glow)"
            style={{
              transformOrigin: "166px 120px",
              transition: reduceMotion ? undefined : "stroke-dasharray 0.5s ease 0.1s",
              animation: reduceMotion ? undefined : "runic-rot 10s linear infinite",
            }}
          />

          {/* 4 crosshair brackets around head */}
          {[[166-76, 120], [166+76, 120], [166, 120-76], [166, 120+76]].map(([x, y], i) => (
            <g key={i} style={{ opacity: hovered ? 1 : 0, transition: "opacity 0.4s ease" }} filter="url(#arc-glow)">
              <line x1={x as number - 7} y1={y as number} x2={x as number + 7} y2={y as number} stroke="rgba(180,140,255,0.7)" strokeWidth={1.5} />
              <line x1={x as number} y1={y as number - 7} x2={x as number} y2={y as number + 7} stroke="rgba(180,140,255,0.7)" strokeWidth={1.5} />
            </g>
          ))}

          {/* Ground ellipse */}
          <ellipse cx={170} cy={430} rx={80} ry={12}
            fill="none" stroke="rgba(139,92,246,0.3)" strokeWidth={1}
            style={{ opacity: hovered ? 1 : 0.3, transition: "opacity 0.5s ease" }}
          />
        </svg>
      </div>

      {/* Main image */}
      <div style={{
        position: "relative", zIndex: 2,
        animation: reduceMotion ? undefined : "thorfin-float 5s ease-in-out infinite",
        transform: hovered ? "scale(1.03)" : "scale(1)",
        transition: "transform 0.5s ease",
      }}>
        <img
          src="/thorfin-cutout.jpg"
          alt=""
          draggable={false}
          style={{
            width: "100%", height: "auto", display: "block",
            filter: hovered
              ? "brightness(1.08) contrast(1.05) drop-shadow(0 0 20px rgba(120,80,255,0.5))"
              : "brightness(0.94) contrast(1.03)",
            transition: "filter 0.5s ease",
          }}
        />
      </div>

      {/* Bottom fade */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24" style={{
        zIndex: 4,
        background: "linear-gradient(to top, #050508 20%, transparent 100%)",
      }} />
      {/* Left fade */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10" style={{
        zIndex: 4,
        background: "linear-gradient(to right, #050508 0%, transparent 100%)",
      }} />

      <style>{`
        @keyframes thorfin-float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-10px); }
        }
        @keyframes runic-rot     { from { transform: rotate(0deg); }   to { transform: rotate(360deg); } }
        @keyframes runic-rot-rev { from { transform: rotate(0deg); }   to { transform: rotate(-360deg); } }
      `}</style>
    </div>
  );
}

function Section({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-white/5 py-14 sm:py-28">
      <div className="space-y-6">
        <p className="text-[0.72rem] uppercase tracking-[0.45em] text-muted">{eyebrow}</p>
        <div className="space-y-3">
          <h2 className="text-balance text-3xl font-light sm:text-5xl">{title}</h2>
          {subtitle ? <p className="max-w-2xl text-sm leading-7 text-muted">{subtitle}</p> : null}
        </div>
        {children}
      </div>
    </section>
  );
}

function ShelfSpine({
  id,
  displayIndex,
  title,
  description,
  status,
  year,
  href,
  accent,
  word,
  shelfLabel,
  isActive,
  isNeighbor,
  onActivate,
}: {
  id: string;
  displayIndex: number;
  title: string;
  description: string;
  status: string;
  year: string;
  href: string;
  accent: string;
  word: string;
  shelfLabel: string;
  isActive: boolean;
  isNeighbor: boolean;
  onActivate: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const archiveNumber = id.padStart(4, "0");
  const spineTitleGroups = getSpineTitleGroups(title);
  const width = isActive
    ? "clamp(22rem, 60vw, 40rem)"
    : isNeighbor
      ? "clamp(3.55rem, 4.5vw, 4.35rem)"
      : "clamp(3.35rem, 4.2vw, 4.1rem)";

  return (
    <motion.div
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      animate={{ width, opacity: isActive ? 1 : 0.72 }}
      whileHover={reduceMotion || isActive ? undefined : { y: -4, scale: 1.02 }}
      whileFocus={reduceMotion || isActive ? undefined : { y: -4, scale: 1.02 }}
      className="relative mt-2 h-[26.5rem] flex-shrink-0 overflow-hidden rounded-[1.75rem] border border-white/8 bg-[linear-gradient(180deg,rgba(13,13,13,0.95),rgba(13,13,13,0.82))]"
      style={{
        boxShadow: isActive
          ? `0 0 0 1px ${accent}20, 0 18px 60px rgba(0,0,0,0.22)`
          : "0 12px 36px rgba(0,0,0,0.14)",
      }}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      onClick={onActivate}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: isActive ? 1 : 0.35,
          backgroundImage: `radial-gradient(circle at 50% 20%, ${accent}12, transparent 34%), radial-gradient(circle at 50% 100%, ${accent}05, transparent 44%)`,
        }}
      />

      <div className="relative flex h-full flex-col p-4 sm:p-5">
        <div
          className="relative flex h-full flex-1 flex-col justify-between px-3 py-4"
          style={{
            background: isActive
              ? "linear-gradient(180deg, rgba(13,13,13,0.92), rgba(13,13,13,0.66))"
              : "linear-gradient(180deg, rgba(13,13,13,0.86), rgba(13,13,13,0.54))",
          }}
        >
          <motion.p
            aria-hidden
            animate={reduceMotion ? undefined : { opacity: isActive ? 0.025 : 0 }}
            transition={reduceMotion ? undefined : { duration: 0.3 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center select-none text-center text-[clamp(14rem,55vw,34rem)] font-light tracking-[-0.08em] text-white translate-y-[0.35rem] -translate-x-[0.35rem]"
          >
            {archiveNumber}
          </motion.p>

          <motion.p
            aria-hidden
            animate={reduceMotion ? undefined : { opacity: isActive ? 0.02 : 0 }}
            transition={reduceMotion ? undefined : { duration: 0.28 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center select-none text-center text-[clamp(7rem,20vw,18rem)] font-light leading-none tracking-[-0.1em] text-white"
          >
            {itemWordFromTitle(title)}
          </motion.p>
          <div className="relative z-10 flex h-full flex-col justify-between gap-3">
            {isActive ? (
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-[0.62rem] uppercase tracking-[0.45em] text-muted">{id}</p>
                  <p className="max-w-[7rem] text-[0.62rem] uppercase tracking-[0.35em] text-muted/80">{shelfLabel}</p>
                </div>
                <p className="text-[0.6rem] uppercase tracking-[0.4em] text-text/85">
                  <span
                    className="mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle"
                    style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}80` }}
                  />
                  {status.toUpperCase()}
                </p>
              </div>
            ) : (
              <div className="flex w-full justify-center">
                <p className="text-[0.82rem] font-semibold tabular-nums tracking-widest text-muted/70">
                  {String(displayIndex).padStart(2, "0")}
                </p>
              </div>
            )}

            <motion.div
              animate={reduceMotion ? undefined : { x: isActive ? [0, 6, 0] : 0, y: isActive ? [0, -2, 0] : 0 }}
              transition={reduceMotion ? undefined : { duration: 9, repeat: isActive ? Infinity : 0, ease: "easeInOut" }}
              className="space-y-2"
            >
              {isActive ? (
                <>
            <motion.h3
                    animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[2.15rem] font-light tracking-wide text-text sm:text-[2.65rem]"
                  >
                    {title}
                  </motion.h3>
                  <motion.p
                    animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="max-w-md text-sm leading-7 text-muted"
                  >
                    {description}
                  </motion.p>
                </>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <div className="flex select-none flex-col items-center justify-center gap-[0.82em] text-center font-medium uppercase tracking-[0.4em] text-text/90">
                    {getSpineTitleGroups(title).map((group, groupIndex) => (
                      <div key={`${group}-${groupIndex}`} className="flex flex-col items-center justify-center gap-[0.48em]">
                        {group.split("").map((character, characterIndex) => (
                          <span
                            key={`${group}-${character}-${characterIndex}`}
                            className="block text-[0.72rem] leading-none sm:text-[0.76rem]"
                          >
                            {character === " " ? " " : character}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            <motion.div
              animate={reduceMotion ? undefined : { opacity: isActive ? 1 : 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-3 pt-1"
            >
              <div className="grid grid-cols-2 gap-4 text-[0.62rem] uppercase tracking-[0.35em] text-muted">
                <div>
                  <p>Status</p>
                  <p className="mt-1 inline-flex items-center gap-2 text-sm tracking-[0.2em] text-text">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }} />
                    {status.toUpperCase()}
                  </p>
                </div>
                <div>
                  <p>Year</p>
                  <p className="mt-1 text-sm tracking-[0.2em] text-text">{year}</p>
                </div>
              </div>
              <div className="grid gap-2 text-[0.62rem] uppercase tracking-[0.35em] text-muted">
                <div>
                  <p>Archive number</p>
                  <p className="mt-1 text-sm tracking-[0.3em] text-text">{id}</p>
                </div>
                <div>
                  <p>Source</p>
                  <Link
                    href={href}
                    className="group mt-1 inline-flex items-center gap-2 text-sm tracking-[0.25em] underline decoration-transparent decoration-1 underline-offset-4 transition hover:decoration-current hover:brightness-125"
                    style={{ color: accent, textShadow: `0 0 10px ${accent}35` }}
                  >
                    <span>Learn more</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function itemWordFromTitle(title: string) {
  if (title === "Discord Automation") return "DISCORD";
  if (title === "Tournament Platform") return "TOURNAMENT";
  if (title === "HisArchives") return "HISARCHIVES";
  if (title === "JEE 2027") return "JEE 2027";
  if (title === "Fitness") return "FITNESS";
  if (title === "Memories") return "MEMORIES";
  return "NOTES";
}

function getSpineTitleGroups(title: string) {
  if (title === "Tournament Platform") {
    return ["TOURNAMENT"];
  }

  return title.split(" ").map((word) => word.toUpperCase());
}



export function ArchivePage({ initialItems = [] }: { initialItems?: ArchiveCard[] }) {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showLoader, setShowLoader] = useState(false);
  const [loaderStep, setLoaderStep] = useState(0);
  const archivedWork = initialItems.length ? initialItems : fallbackArchivedWork;
  const activeItem = activeIndex === null ? null : archivedWork[activeIndex];

  useEffect(() => {
    const seen = window.sessionStorage.getItem("hisarchives-archives-visited");

    if (!seen) {
      window.sessionStorage.setItem("hisarchives-archives-visited", "1");
      setShowLoader(true);
      setLoaderStep(0);

      const stepTimer = window.setInterval(() => {
        setLoaderStep((current) => Math.min(current + 1, 3));
      }, 280);

      const doneTimer = window.setTimeout(() => {
        setShowLoader(false);
        window.clearInterval(stepTimer);
      }, 1320);

      return () => {
        window.clearInterval(stepTimer);
        window.clearTimeout(doneTimer);
      };
    }

    setShowLoader(false);
  }, []);

  return (
    <main className="relative isolate overflow-hidden bg-bg text-text">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-archive-grid bg-[length:100%_100%,112px_112px] opacity-[0.08]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.18),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.05),transparent_25%)]" />

      <AnimatePresence>
        {showLoader ? (
          <motion.div
            key="archive-loader"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-bg/96 px-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md space-y-4 text-center"
            >
              {[
                "ACCESSING ARCHIVE...",
                "LOADING RECORDS...",
                "VERIFYING INDEX...",
                `${archivedWork.length} ${archivedWork.length === 1 ? "RECORD" : "RECORDS"} FOUND`,
              ].map((line, index) => (
                <motion.p
                  key={line}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: loaderStep >= index ? 1 : 0.12, y: 0 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  className="text-sm uppercase tracking-[0.45em] text-text"
                >
                  {line}
                </motion.p>
              ))}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="relative mx-auto flex w-full max-w-7xl flex-col px-5 pb-24 pt-5 sm:px-8 lg:px-12">
        <SiteHeader activePath="/archives" />

        <section className="relative flex min-h-[20vh] items-end overflow-hidden py-6 sm:min-h-[52vh] sm:py-24">
          {/* Mobile: faded ghost background */}
          <img
            src="/thorfin-cutout.jpg"
            alt=""
            className="pointer-events-none lg:hidden"
            style={{
              position: "absolute", bottom: 0, right: "-8%",
              height: "105%", width: "auto",
              opacity: 0.18,
              filter: "brightness(0.85)",
              zIndex: 0,
            }}
          />

          <motion.div
            initial={false}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-w-4xl space-y-6"
          >
            <p className="pt-10 text-[0.72rem] uppercase tracking-[0.5em] text-muted sm:pt-0">Beauty Saves</p>
            <h1 className="text-balance text-[clamp(3rem,12vw,4.5rem)] font-light tracking-[0.15em] sm:text-8xl lg:text-[8rem]">
              ARCHIVES
            </h1>
            <p className="max-w-2xl text-base leading-8 text-muted sm:text-lg">
              Kahin pahunchne ke liye, kahin se nikalna bahut zaroori hota hai.
            </p>
          </motion.div>

          {/* Desktop only — full figure */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: 40 }}
            animate={reduceMotion ? undefined : { opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="pointer-events-auto absolute bottom-0 right-0 hidden lg:block"
          >
            <ThorfinnFigure />
          </motion.div>
        </section>

        <section className="relative border-t border-white/5 py-14 sm:py-28">
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-[0.72rem] uppercase tracking-[0.45em] text-muted">Archived Work</p>
              <p className="text-[0.62rem] uppercase tracking-[0.4em] text-muted/70">
                {archivedWork.length} records | last entry: {archivedWork[0]?.archiveDate
                  ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(archivedWork[0].archiveDate + "T00:00:00Z"))
                  : "—"}
              </p>
            </div>
            <div className="space-y-4" onMouseLeave={() => setActiveIndex(null)}>
              <div className="relative overflow-hidden rounded-[2rem] border border-white/8 bg-surface/60 px-4 py-5 sm:px-6">
                <AnimatePresence mode="wait">
                  {activeItem ? (
                    <motion.div
                      key={activeItem.word}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.05 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      aria-hidden
                      className="pointer-events-none absolute inset-0 flex items-center justify-center text-center text-[clamp(6rem,22vw,18rem)] font-light tracking-[-0.08em] text-white"
                    >
                      {activeItem.word}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="archive-shelf"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.03 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      aria-hidden
                      className="pointer-events-none absolute inset-0 flex items-center justify-center text-center text-[clamp(4rem,16vw,14rem)] font-light tracking-[-0.08em] text-white"
                    >
                      ARCHIVE SHELF
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="relative flex gap-3 overflow-x-auto pb-2 pl-1 pr-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden lg:gap-4">
                      {archivedWork.map((item, index) => {
                    const isActive = activeIndex === index;
                    const isNeighbor = activeIndex === null ? false : Math.abs(activeIndex - index) === 1;

                    return (
                      <ShelfSpine
                        key={item.id}
                        id={item.id}
                        displayIndex={index + 1}
                        title={item.title}
                        description={item.description}
                        status={item.status}
                        year={item.year}
                        href={item.href}
                        accent={item.accent}
                        word={item.word}
                        shelfLabel={item.shelfLabel}
                        isActive={isActive}
                        isNeighbor={isNeighbor}
                        onActivate={() => setActiveIndex(index)}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>


      </div>
    </main>
  );
}
