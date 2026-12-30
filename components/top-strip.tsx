"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import s from "./identity-page.module.css";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/archives", label: "Archives" },
  { href: "/journal", label: "Journal" },
  { href: "/me", label: "Story" },
  { href: "/live", label: "Live" },
];

// The menu on the redesigned pages. It lists every page except the one you are on. On the home page Contact scrolls down; elsewhere it goes there.
export function TopStrip({ current = "/" }: { current?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const close = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close);
    };
  }, [open]);

  return (
    <header className={s.strip}>
      <Link href="/" className={s.brand}>
        HisArchives.xyz
      </Link>
      <button
        type="button"
        className={s.menuButton}
        aria-expanded={open}
        aria-controls="site-links"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
      {/* catches a tap anywhere outside the menu, so it closes without pressing what is behind it */}
      {open && <div className={s.menuShade} aria-hidden onClick={() => setOpen(false)} />}
      <nav id="site-links" aria-label="Site" className={`${s.links} ${open ? s.linksOpen : ""}`}>
        {navLinks.filter((l) => l.href !== current).map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
        <a href={current === "/" ? "#contact" : "/#contact"} onClick={() => setOpen(false)}>
          Contact
        </a>
      </nav>
    </header>
  );
}
