"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";

const TABS = [
  { href: "/", label: "Home", icon: "home", match: (p: string) => p === "/" },
  { href: "/puzzles/themes", label: "Puzzles", icon: "puzzle", match: (p: string) => p.startsWith("/puzzles") },
  { href: "/learn", label: "Learn", icon: "book", match: (p: string) => ["/learn", "/openings", "/endgames", "/games"].some((m) => p.startsWith(m)) },
  { href: "/play", label: "Play", icon: "knight", match: (p: string) => p.startsWith("/play") || p.startsWith("/board") },
  { href: "/dashboard", label: "Progress", icon: "chart", match: (p: string) => p.startsWith("/dashboard") },
  { href: "/leaderboard", label: "Leaderboard", icon: "trophy", match: (p: string) => p.startsWith("/leaderboard") },
];

/** App-style tab bar on phones, so every section is one tap away. */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main sections"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink-900/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-6">
        {TABS.map((t) => {
          const active = t.match(pathname);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 whitespace-nowrap py-2 text-[10px] font-medium tracking-tight sm:text-[11px] transition ${active ? "text-azure-300" : "text-fog-400 hover:text-fog-100"}`}
              >
                <Icon name={t.icon} className="h-5 w-5" />
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
