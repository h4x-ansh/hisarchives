"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { baloo, rozha, shrikhand } from "@/components/home-fonts";
import { useBookMotion } from "@/components/journal-motion";
import { TopStrip } from "@/components/top-strip";
import type { JournalEntry } from "@/lib/journal/types";
import home from "./identity-page.module.css";
import s from "./journal-page.module.css";

const kalam = localFont({
  src: [
    { path: "../app/fonts/kalam-400-latin.woff2", weight: "400" },
    { path: "../app/fonts/kalam-700-latin.woff2", weight: "700" },
  ],
  variable: "--font-hand",
  display: "swap",
});

const STRIPS = 8; // a turning page is cut into this many strips so it can bend

// ─── Pictures ─────────────────────────────────────────────────────────────────

// Entries without a photo get a small painting that matches their mood.
function MoodPainting({ mood }: { mood: string }) {
  if (mood === "Focused")
    return (
      <svg viewBox="0 0 300 260" aria-hidden>
        <path fill="#143a42" d="M0 0h300v260H0z" />
        <path fill="#f2c46d" opacity=".42" d="M128 92 40 206h210L188 80z" />
        <path fill="#6b2a2f" d="M0 204h300v56H0z" />
        <path fill="none" stroke="#e9dcc0" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" d="M250 202V122l-50-62" />
        <path fill="#d9573a" d="m120 94 26-44c18-14 48-4 54 16l-6 14z" />
        <path fill="#e9dcc0" d="M222 198h56v9h-56z" />
        <path fill="#fff2dd" d="M62 206c24-12 50-10 72 0 22-10 48-12 72 0l6 14c-26-8-52-8-78 0-26-8-52-8-78 0z" />
        <path stroke="#b99f77" strokeWidth="2" d="M134 206v14" />
      </svg>
    );
  if (mood === "Calm")
    return (
      <svg viewBox="0 0 300 260" aria-hidden>
        <path fill="#9cc3ab" d="M0 0h300v260H0z" />
        <circle cx="196" cy="104" r="52" fill="#fbe6b4" />
        <path fill="#5f9583" d="M0 160 60 120l50 34 66-56 60 52 64-26v136H0z" />
        <path fill="#2f6657" d="M0 196c70-34 130-20 190-4s90 0 110-10v78H0z" />
        <path fill="#17443c" d="M66 214c-20-34-14-66 0-92 14 26 20 58 0 92zM60 212h12v30H60zM100 222c-14-22-10-46 0-64 10 18 14 42 0 64zM95 220h10v24H95z" />
      </svg>
    );
  if (mood === "Grateful")
    return (
      <svg viewBox="0 0 300 260" aria-hidden>
        <path fill="#eea07a" d="M0 0h300v260H0z" />
        <circle cx="150" cy="138" r="66" fill="#ffe6ae" />
        <path fill="#a4524c" d="M0 190 70 146l54 40 70-54 106 62v66H0z" />
        <path fill="#4b1d2c" d="M0 226c60-6 90-40 150-40s90 34 150 40v34H0z" />
        <path stroke="#4b1d2c" strokeWidth="6" d="M150 192V84" />
        <path fill="#c8452f" d="M152 86c22-12 38 10 62-2v40c-24 12-40-10-62 2z" />
      </svg>
    );
  return (
    <svg viewBox="0 0 300 260" aria-hidden>
      <path fill="#5b2435" d="M0 0h300v260H0z" />
      <path fill="#143a4a" d="M66 26h168v178H66z" />
      <circle cx="186" cy="82" r="30" fill="#fff2dd" />
      <path fill="#0c2732" d="M66 170c40-26 70-10 100-22s46-18 68-8v64H66z" />
      <path fill="none" stroke="#e8b98b" strokeWidth="9" d="M66 26h168v178H66zM150 26v178M66 112h168" />
      <path fill="#e8b98b" d="M52 202h196v14H52z" />
      <path fill="#d9923f" d="M84 176h30l-4 26H88z" />
      <path fill="#7fae8c" d="M98 178c-22-8-24-28-18-38 14 6 20 20 18 38zm2 0c-4-24 6-38 20-42 4 18-2 34-20 42z" />
    </svg>
  );
}

function Pencil() {
  return (
    <svg className={s.pencil} viewBox="0 0 40 420" aria-hidden>
      <path fill="#c8452f" d="M8 18C8 4 32 4 32 18v18H8z" />
      <path fill="#cfc6b4" d="M8 36h24v22H8z" />
      <path fill="#e2a33c" d="M8 58h8v292H8z" />
      <path fill="#f0b94f" d="M16 58h8v292h-8z" />
      <path fill="#b97c22" d="M24 58h8v292h-8z" />
      <path fill="#f3dcb5" d="M8 350h24l-12 52z" />
      <path fill="#2a2524" d="m16 385 4 17 4-17z" />
    </svg>
  );
}

function Chai() {
  return (
    <div className={s.chai} aria-hidden>
      <svg viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="92" fill="#e9dcc0" />
        <circle cx="100" cy="100" r="80" fill="#cdbb95" />
        <circle cx="100" cy="100" r="58" fill="#fff2dd" />
        <path fill="none" stroke="#fff2dd" strokeWidth="13" d="M150 66c36-16 50 24 14 42" />
        <circle cx="100" cy="100" r="49" fill="#a8632f" />
        <path fill="none" stroke="#c98a4f" strokeWidth="5" strokeLinecap="round" d="M70 88c10-18 34-24 50-14M82 122c14 10 32 8 42-4" />
      </svg>
      <span className={s.steam} />
      <span className={s.steam} />
    </div>
  );
}

// ─── Pages ────────────────────────────────────────────────────────────────────

function CoverFront() {
  /* eslint-disable @next/next/no-img-element */
  return (
    <div className={s.coverFront}>
      <div className={s.label}>
        <p className={s.coverTitle}>Journal</p>
        <p>Personal notebook</p>
      </div>
      <img src="/home/sasuke.webp" alt="" className={s.stickerSasuke} />
      <img src="/home/batman.webp" alt="" className={s.stickerBat} />
      <span className={s.elastic} />
    </div>
  );
  /* eslint-enable @next/next/no-img-element */
}

// The first page, on the right when the notebook opens.
function NamePage() {
  return (
    <div className={`${s.endpaper} ${s.namePage}`}>
      <div className={s.bookplate}>
        <p>This notebook belongs to</p>
        <p className={s.owner}>Ansh</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/home/ansh-lift.webp" alt="" className={s.stickerAnsh} />
    </div>
  );
}

function Paper({ side, number, children }: { side: "left" | "right"; number?: number; children: ReactNode }) {
  return (
    <div className={`${s.paper} ${side === "left" ? s.paperLeft : s.paperRight}`}>
      <div className={s.inner}>{children}</div>
      {number ? <span className={s.pageNumber}>{number}</span> : null}
    </div>
  );
}

function PhotoPage({ entry, index }: { entry: JournalEntry; index: number }) {
  return (
    <Paper side="left" number={index * 2 + 2}>
      <p className={s.date}>{entry.date}</p>
      <figure className={s.polaroid} style={{ rotate: `${index % 2 ? 2.2 : -2.6}deg` }}>
        <div>
          {entry.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={entry.photo} alt={entry.caption || entry.title} />
          ) : (
            <MoodPainting mood={entry.mood} />
          )}
        </div>
        {entry.caption ? <figcaption>{entry.caption}</figcaption> : null}
      </figure>
      <p className={s.mood}>
        Feeling{" "}
        <span>
          {entry.mood.toLowerCase()}
          <svg viewBox="0 0 120 46" preserveAspectRatio="none" aria-hidden>
            <path d="M62 4C24 2 4 12 5 25s30 18 60 17 52-9 50-22S84 3 44 7" />
          </svg>
        </span>
      </p>
    </Paper>
  );
}

function TextPage({ entry, index, blank }: { entry: JournalEntry; index: number; blank?: boolean }) {
  let n = 0;
  const long = entry.content.length > 480;
  return (
    <Paper side="right" number={index * 2 + 3}>
      <h2 className={s.entryTitle}>{entry.title}</h2>
      <div className={s.body} data-long={long || undefined} data-blank={blank || undefined} data-lenis-prevent={entry.content.length > 780 || undefined}>
        {entry.content.split("\n\n").map((paragraph, p) => (
          <p key={p}>
            {paragraph.split(/\s+/).map((word, w) => (
              <span key={w} style={{ "--n": Math.min(n++, 160) } as CSSProperties}>
                {word}{" "}
              </span>
            ))}
          </p>
        ))}
      </div>
      <p className={s.tags} data-blank={blank || undefined}>
        {entry.tags.map((t) => (
          <span key={t} style={{ "--n": Math.min(n, 160) } as CSSProperties}>
            #{t}
          </span>
        ))}
      </p>
    </Paper>
  );
}

// ─── Book ─────────────────────────────────────────────────────────────────────

/*
 * Sheet 0 is the cover, sheet 1 has the owner's name, sheet i + 2 has the text of entry i.
 * The back of a sheet is the left page of the next spread. Spread 0 is the closed book,
 * spread 1 the name page, spread i + 2 entry i.
 */
function Book({ entries }: { entries: JournalEntry[] }) {
  const root = useRef<HTMLDivElement>(null);
  const turns = entries.length + 1;
  const [active, setActive] = useState(0); // the sheet that turns next
  const [spread, setSpread] = useState(0); // the spread lying open
  const [atEnd, setAtEnd] = useState(false); // the last page is in view
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set()); // spreads already written

  const onArrive = useCallback((k: number) => {
    setSeen((prev) => (prev.has(k) ? prev : new Set(prev).add(k)));
  }, []);
  const { go, step } = useBookMotion(root, turns, { onActive: setActive, onSpread: setSpread, onArrive, onEnd: setAtEnd });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const front = (j: number, copy = false) =>
    j === 0 ? (
      <CoverFront />
    ) : j === 1 ? (
      <NamePage />
    ) : (
      <TextPage entry={entries[j - 2]} index={j - 2} blank={!copy && !seen.has(j)} />
    );
  const back = (j: number) => (j === 0 ? <div className={s.endpaper} /> : <PhotoPage entry={entries[j - 1]} index={j - 1} />);

  // Only the sheets near the open spread are in the page, so a long journal stays light.
  const near = Array.from({ length: turns + 1 }, (_, j) => j).filter((j) => Math.abs(j - active) <= 2);
  const current = spread >= 2 ? entries[spread - 2] : null;

  return (
    <div ref={root} data-track className={s.track} style={{ "--turns": turns } as CSSProperties}>
      <section className={s.stage} aria-label="Notebook">
        <div aria-hidden className={s.desk} />
        <Chai />
        <Pencil />
        <div className={s.camera}>
          <div data-book className={s.book}>
            <div aria-hidden className={s.shadow} />
            <div aria-hidden className={s.backBoard} />
            {active > 0 ? <div aria-hidden className={s.frontBoard} /> : null}
            {active > 2 ? <div aria-hidden className={s.pagesLeft} /> : null}
            <div aria-hidden className={s.pagesRight} />
            <div aria-hidden className={s.ribbon} />
            {near.map((j) => (
              <div key={j} data-sheet={j} className={`${s.sheet} ${j === 0 ? s.cover : ""}`}>
                <div className={s.face} inert={spread !== j}>
                  {front(j)}
                </div>
                {j < turns ? (
                  <div className={`${s.face} ${s.faceBack}`} inert={spread !== j + 1}>
                    {back(j)}
                  </div>
                ) : null}
              </div>
            ))}
            {active > 0 && active < turns ? <BendingSheet key={active} sheet={active} front={front(active, true)} back={back(active)} /> : null}
          </div>
        </div>

        <nav className={s.controls} aria-label="Notebook pages">
          <button type="button" onClick={() => step(-1)} disabled={spread === 0} aria-label="Previous page">
            <ArrowLeft aria-hidden />
          </button>
          <button type="button" onClick={() => (spread === 0 ? step(1) : go(1))} className={s.where} aria-label={spread === 0 ? "Open the notebook" : "Back to the first page"}>
            <BookOpen aria-hidden />
            <span aria-live="polite">{spread === 0 ? "Open the notebook" : current ? current.date : "Ansh's notebook"}</span>
          </button>
          <button type="button" onClick={() => step(1)} disabled={atEnd} aria-label="Next page">
            <ArrowRight aria-hidden />
          </button>
        </nav>
      </section>
    </div>
  );
}

// The same page cut into strips, each hinged on the one before it. Shown only while turning.
function BendingSheet({ sheet, front, back }: { sheet: number; front: ReactNode; back: ReactNode }) {
  let strip: ReactNode = null;
  for (let i = STRIPS - 1; i >= 0; i--) {
    strip = (
      <div data-strip={i} className={i === 0 ? s.stripFirst : s.strip}>
        <div className={s.stripFace}>
          <div className={s.stripPage} style={{ left: `${-i * 100}%` }}>
            {front}
          </div>
          <i data-shade />
        </div>
        <div className={`${s.stripFace} ${s.faceBack}`}>
          <div className={s.stripPage} style={{ left: `${-(STRIPS - 1 - i) * 100}%` }}>
            {back}
          </div>
          <i data-shade />
        </div>
        {strip}
      </div>
    );
  }
  return (
    <div aria-hidden inert data-bend={sheet} className={s.bend}>
      {strip}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function JournalPage({ initialEntries }: { initialEntries: JournalEntry[] }) {
  // Newest first, so friends open on the latest entry.
  const entries = useMemo(
    () =>
      [...initialEntries].sort(
        (l, r) => (Date.parse(r.createdAt) || Date.parse(r.date)) - (Date.parse(l.createdAt) || Date.parse(l.date)),
      ),
    [initialEntries],
  );

  return (
    <div className={`${home.page} ${s.root} ${shrikhand.variable} ${rozha.variable} ${baloo.variable} ${kalam.variable}`}>
      <TopStrip current="/journal" />
      <main>
        <h1 className={s.srOnly}>Journal</h1>
        {entries.length ? (
          <>
            <Book entries={entries} />
            {/* With reduced motion, without JavaScript or on very short screens: the pages, laid out flat. */}
            <div className={s.still}>
              <p className={s.coverTitle}>Journal</p>
              {entries.map((e, i) => (
                <article key={e.id}>
                  <PhotoPage entry={e} index={i} />
                  <TextPage entry={e} index={i} />
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className={s.empty}>
            <p className={s.coverTitle}>Journal</p>
            <p>The pages are still blank. New entries will show up here.</p>
          </div>
        )}
      </main>
      <footer className={home.footer}>
        <div>
          <p className={home.brand}>hisarchives.xyz</p>
          <p>A living archive. Established 2025.</p>
        </div>
        <p className={home.footLinks}>
          <Link href="/">Home</Link>
          <Link href="/archives">Archives</Link>
        </p>
      </footer>
    </div>
  );
}
