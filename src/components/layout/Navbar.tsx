"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";
import { useProgress } from "@/lib/progress/useProgress";
import { currentStreak } from "@/lib/progress/selectors";
import { useToday } from "@/lib/progress/useToday";

const LINKS = [
  { href: "/puzzles/daily", label: "Daily Puzzle" },
  { href: "/puzzles", label: "Puzzles" },
  { href: "/openings", label: "Openings" },
  { href: "/learn", label: "Learn" },
  { href: "/board", label: "Board" },
  { href: "/dashboard", label: "Dashboard" },
];

function isActive(pathname: string, href: string) {
  if (href === "/puzzles") return pathname === "/puzzles";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { progress, hydrated } = useProgress();
  const today = useToday();
  const streak = hydrated && today ? currentStreak(progress, today) : 0;
  const rating = hydrated ? progress.puzzleRating : null;

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-900/75 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(pathname, l.href) ? "bg-azure-500/15 text-azure-200" : "text-fog-300 hover:bg-white/5 hover:text-fog-50"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden items-center gap-3 rounded-xl bg-ink-700/60 px-3 py-1.5 text-xs ring-1 ring-white/10 transition hover:ring-azure-300/30 sm:flex"
            aria-label="Your streak and rating"
          >
            <span className="flex items-center gap-1 text-gold" data-testid="nav-streak">
              <FlameIcon /> <span className="tabular-nums font-semibold">{streak}</span>
            </span>
            <span className="h-4 w-px bg-white/10" />
            <span className="text-fog-300">
              Rating <span className="tabular-nums font-semibold text-fog-50">{rating ?? "—"}</span>
            </span>
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-fog-200 hover:bg-white/5 lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>
      {open && (
        <div className="border-t border-white/5 px-4 pb-4 lg:hidden animate-fade-up">
          <ul className="grid gap-1 pt-2">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive(pathname, l.href) ? "bg-azure-500/15 text-azure-200" : "text-fog-200 hover:bg-white/5"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

export function FlameIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2c1 3.5-1.5 5.2-1.5 8 0 1.3.8 2.3 2 2.3 1.4 0 2.1-1.2 1.8-3.1 2.4 1.6 3.7 4 3.7 6.3A6 6 0 0 1 6 15.5C6 10.7 10.6 8 12 2Z" />
    </svg>
  );
}
