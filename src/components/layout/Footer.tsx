import { Logo } from "./Logo";
import { BuyMeACoffee } from "@/components/support/BuyMeACoffee";
import { BMC_URL } from "@/lib/support";
import { FeedbackBox } from "@/components/feedback/FeedbackBox";
import Link from "next/link";
import { ADS_ON } from "@/lib/ads";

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
        <div className="flex w-full flex-col gap-4 md:w-auto md:max-w-2xl md:flex-row md:items-start">
        <FeedbackBox className="md:w-80" />
        {BMC_URL && (
          <div className="rounded-2xl bg-ink-800/60 p-5 ring-1 ring-white/10 md:w-72" data-testid="support-card">
            <p className="font-semibold text-fog-50">Enjoying 64 Squares?</p>
            <p className="mt-1 text-sm leading-relaxed text-fog-400">
              {ADS_ON
                ? "The site is free to use. If it helps your chess, you can support it with a coffee."
                : "The site is free and ad-free. If it helps your chess, you can support it with a coffee."}
            </p>
            <BuyMeACoffee className="mt-4" />
          </div>
        )}
        </div>
        </div>
      </div>
      <nav aria-label="Site information" className="flex justify-center gap-6 border-t border-white/5 py-4 text-sm text-fog-400">
        <Link href="/about" className="hover:text-azure-300">About</Link>
        <Link href="/contact" className="hover:text-azure-300">Contact</Link>
        <Link href="/privacy" className="hover:text-azure-300">Privacy policy</Link>
      </nav>
      <div className="border-t border-white/5 py-6 text-center text-xs text-fog-500">
        © 64 Squares. Library puzzles from the <a className="hover:text-azure-300" href="https://database.lichess.org/#puzzles">Lichess database</a> (CC0); engine: <a className="hover:text-azure-300" href="https://stockfishchess.org/">Stockfish</a> (GPLv3).
      </div>
    </footer>
  );
}
