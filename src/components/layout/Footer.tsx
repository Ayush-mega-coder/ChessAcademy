import { Logo } from "./Logo";
import { BuyMeACoffee } from "@/components/support/BuyMeACoffee";
import { BMC_URL } from "@/lib/support";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5 bg-ink-950/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-fog-400">
            Structured chess training: tactical puzzles, opening courses and learning paths that build real
            understanding — one move at a time.
          </p>
        </div>
        {BMC_URL && (
          <div className="max-w-sm rounded-2xl bg-ink-800/60 p-5 ring-1 ring-white/10" data-testid="support-card">
            <p className="font-semibold text-fog-50">Enjoying 64 Squares?</p>
            <p className="mt-1 text-sm leading-relaxed text-fog-400">
              The site is free and ad-free. If it helps your chess, you can support it with a coffee.
            </p>
            <BuyMeACoffee className="mt-4" />
          </div>
        )}
        </div>
      </div>
      <div className="border-t border-white/5 py-6 text-center text-xs text-fog-500">
        © 64 Squares. Library puzzles from the <a className="hover:text-azure-300" href="https://database.lichess.org/#puzzles">Lichess database</a> (CC0); engine: <a className="hover:text-azure-300" href="https://stockfishchess.org/">Stockfish</a> (GPLv3).
      </div>
    </footer>
  );
}
