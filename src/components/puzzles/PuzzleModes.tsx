import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

const MODES = [
  { id: "daily", href: "/puzzles/daily", label: "Daily", sub: "One a day", icon: "star" },
  { id: "themes", href: "/puzzles/themes", label: "Themes", sub: "Tactics Academy", icon: "target" },
  { id: "rush", href: "/puzzles/rush", label: "Rush", sub: "Beat the clock", icon: "bolt" },
  { id: "classic", href: "/puzzles", label: "Classics", sub: "Hand-picked", icon: "puzzle" },
] as const;

export function PuzzleModes({ active }: { active: (typeof MODES)[number]["id"] }) {
  return (
    <nav aria-label="Puzzle modes" className="scroll-thin -mx-4 overflow-x-auto px-4">
      <ul className="flex min-w-max gap-2">
        {MODES.map((m) => {
          const on = m.id === active;
          return (
            <li key={m.id}>
              <Link
                href={m.href}
                aria-current={on ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-2.5 ring-1 transition ${
                  on ? "bg-azure-500/20 text-azure-100 ring-azure-400/40" : "bg-ink-800/60 text-fog-300 ring-white/10 hover:text-fog-50 hover:ring-azure-400/30"
                }`}
              >
                <Icon name={m.icon} className="h-5 w-5" />
                <span className="leading-tight">
                  <span className="block text-sm font-semibold">{m.label}</span>
                  <span className="block text-[11px] text-fog-400">{m.sub}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
