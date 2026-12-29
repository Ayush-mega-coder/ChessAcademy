"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { useElo } from "@/lib/rating/useElo";
import { useIsAdmin } from "@/lib/stats/useIsAdmin";
import { useProgress } from "@/lib/progress/useProgress";
import { currentStreak } from "@/lib/progress/selectors";
import { useToday } from "@/lib/progress/useToday";
import { AccountButton } from "@/components/account/AccountButton";
import { SoundToggle } from "./SoundToggle";
import { useAccount } from "@/lib/account/account";
import { BuyMeACoffee } from "@/components/support/BuyMeACoffee";

const LINKS = [
  { href: "/board", label: "Analyse", match: ["/board", "/report"] },
  { href: "/puzzles/themes", label: "Puzzles", match: ["/puzzles"] },
  { href: "/openings", label: "Openings", match: ["/openings"] },
  { href: "/endgames", label: "Endgames", match: ["/endgames"] },
  { href: "/games", label: "Games", match: ["/games"] },
  { href: "/play", label: "Play", match: ["/play"] },
  { href: "/learn", label: "Learn", match: ["/learn"] },
  { href: "/dashboard", label: "Progress", match: ["/dashboard"] },
];

/** Full menu for small screens, grouped like the site structure. */
const MENU: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Analyse",
    links: [
      { href: "/board", label: "Analyse a game" },
      { href: "/report", label: "Report on my last 20 games" },
    ],
  },
  {
    title: "Puzzles",
    links: [
      { href: "/puzzles/daily", label: "Daily puzzle" },
      { href: "/puzzles/themes", label: "Tactics by theme" },
      { href: "/puzzles/rush", label: "Puzzle Rush" },
      { href: "/puzzles", label: "Classic puzzles" },
    ],
  },
  {
    title: "Learn",
    links: [
      { href: "/learn", label: "Learning paths" },
      { href: "/openings", label: "Openings" },
      { href: "/endgames", label: "Endgames" },
      { href: "/games", label: "Famous games" },
      { href: "/articles", label: "Articles" },
    ],
  },
  {
    title: "Practice",
    links: [
      { href: "/play", label: "Play the computer" },
      { href: "/play/friend", label: "Play a friend online" },
    ],
  },
  { title: "You", links: [{ href: "/dashboard", label: "My progress" }] },
];

function isActive(pathname: string, href: string, match?: string[]) {
  if (match) return match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
  return pathname === href;
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // Any page change closes the menu, including the phone's back button.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  // So does tapping any link (bottom tabs, logo, sign in), even one to the current page, or tapping outside.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      // composedPath, not target.closest: the tapped menu icon may already have been swapped out.
      const path = e.composedPath();
      const header = headerRef.current;
      if ((header && !path.includes(header)) || path.some((n) => n instanceof HTMLAnchorElement)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  const { progress, hydrated } = useProgress();
  const today = useToday();
  const streak = hydrated && today ? currentStreak(progress, today) : 0;
  const { elo } = useElo();
  const account = useAccount();
  const isAdmin = useIsAdmin(account.status === "signed-in" ? account.userId : null);
  const menu =
    account.status === "signed-in" && account.profile
      ? [
          ...MENU,
          {
            title: "Account",
            links: [
              { href: `/u/${account.profile.username}`, label: "My profile" },
              { href: "/leaderboard", label: "Leaderboard" },
              { href: "/feedback", label: "My feedback" },
              { href: "/settings", label: "Settings" },
              ...(isAdmin ? [{ href: "/admin", label: "Admin · site stats" }] : []),
            ],
          },
        ]
      : account.status === "signed-out"
        ? [...MENU, { title: "Account", links: [{ href: "/login", label: "Sign in" }, { href: "/leaderboard", label: "Leaderboard" }, { href: "/settings", label: "Settings" }] }]
        : MENU;

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-white/5 bg-ink-900/75 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`rounded-lg px-2.5 py-2 text-sm font-medium transition-colors xl:px-3 ${
                  isActive(pathname, l.href, l.match) ? "bg-azure-500/15 text-azure-200" : "text-fog-300 hover:bg-white/5 hover:text-fog-50"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden items-center gap-3 rounded-xl bg-ink-700/60 px-3 py-1.5 text-xs ring-1 ring-white/10 transition hover:ring-azure-300/30 sm:flex lg:hidden xl:flex"
            aria-label="Your streak and Elo"
          >
            <span className="flex items-center gap-1 text-gold" data-testid="nav-streak">
              <FlameIcon /> <span className="tabular-nums font-semibold">{streak}</span>
            </span>
            <span className="h-4 w-px bg-white/10" />
            <span className="text-fog-300">
              Elo <span className="tabular-nums font-semibold text-fog-50" data-testid="nav-elo">{elo?.value ?? "—"}</span>
            </span>
          </Link>
          <BuyMeACoffee variant="compact" className="hidden sm:flex" />
          <SoundToggle />
          <AccountButton />
          <button
            type="button"
            className="shrink-0 rounded-lg p-2 text-fog-200 hover:bg-white/5 lg:hidden"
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
        <div className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-white/5 px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:hidden animate-fade-up">
          <div className="grid gap-5 pt-4 sm:grid-cols-2">
            {menu.map((group) => (
              <div key={group.title}>
                <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-fog-500">{group.title}</p>
                <ul className="mt-1 grid gap-0.5">
                  {group.links.map((l) => (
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
            ))}
          </div>
          <BuyMeACoffee variant="link" className="mt-4 ring-1 ring-white/10" onClick={() => setOpen(false)} />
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
