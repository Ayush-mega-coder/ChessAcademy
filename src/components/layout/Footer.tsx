import Link from "next/link";
import { Logo } from "./Logo";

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
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-fog-400">Train</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="text-fog-300 hover:text-azure-300" href="/puzzles/daily">Daily puzzle</Link></li>
            <li><Link className="text-fog-300 hover:text-azure-300" href="/puzzles/themes">Tactics by theme</Link></li>
            <li><Link className="text-fog-300 hover:text-azure-300" href="/puzzles/rush">Puzzle Rush</Link></li>
            <li><Link className="text-fog-300 hover:text-azure-300" href="/play">Play the computer</Link></li>
            <li><Link className="text-fog-300 hover:text-azure-300" href="/board">Analysis board</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-fog-400">Learn</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="text-fog-300 hover:text-azure-300" href="/openings">Opening courses</Link></li>
            <li><Link className="text-fog-300 hover:text-azure-300" href="/endgames">Endgame trainer</Link></li>
            <li><Link className="text-fog-300 hover:text-azure-300" href="/games">Famous games</Link></li>
            <li><Link className="text-fog-300 hover:text-azure-300" href="/learn">Learning paths</Link></li>
            <li><Link className="text-fog-300 hover:text-azure-300" href="/dashboard">Your progress</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-6 text-center text-xs text-fog-500">
        © 64 Squares Chess Academy. Progress is stored locally in your browser. Library puzzles from the <a className="hover:text-azure-300" href="https://database.lichess.org/#puzzles">Lichess database</a> (CC0); engine: <a className="hover:text-azure-300" href="https://stockfishchess.org/">Stockfish</a> (GPLv3).
      </div>
    </footer>
  );
}
