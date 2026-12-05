import { Logo } from "./Logo";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5 bg-ink-950/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-fog-400">
            Structured chess training: tactical puzzles, opening courses and learning paths that build real
            understanding — one move at a time.
          </p>
        </div>
        <div className="md:col-span-2" data-testid="footer-analysis">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-fog-400">Analysis board</h3>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-fog-400">
            Paste a PGN or pull in your Chess.com or Lichess games. Stockfish labels every move — brilliant, best,
            book, mistake, blunder — and shows your accuracy.
          </p>
          <LinkButton href="/board" size="md" className="mt-5">
            <Icon name="chart" className="h-5 w-5" /> Analyse your game
          </LinkButton>
        </div>
      </div>
      <div className="border-t border-white/5 py-6 text-center text-xs text-fog-500">
        © 64 Squares Chess Academy. Library puzzles from the <a className="hover:text-azure-300" href="https://database.lichess.org/#puzzles">Lichess database</a> (CC0); engine: <a className="hover:text-azure-300" href="https://stockfishchess.org/">Stockfish</a> (GPLv3).
      </div>
    </footer>
  );
}
