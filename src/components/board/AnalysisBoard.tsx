"use client";

import { useState } from "react";
import { ChessBoard } from "./ChessBoard";
import { MoveList } from "./MoveList";
import { useChessGame } from "./useChessGame";
import { Button } from "@/components/ui/Button";
import { describeStatus } from "@/lib/chess/moves";

export function AnalysisBoard() {
  const g = useChessGame();
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [fenInput, setFenInput] = useState("");
  const [pgnInput, setPgnInput] = useState("");
  const [message, setMessage] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const startParts = g.startFen.split(" ");
  const terminal = g.status.kind === "checkmate" || g.status.kind === "stalemate" || g.status.kind === "draw";

  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setMessage({ tone: "err", text: "Clipboard unavailable — select the text and copy it manually." });
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="mx-auto w-full max-w-[min(680px,calc(100svh-10rem))]">
        <ChessBoard id="analysis" fen={g.fen} orientation={orientation} lastMove={g.lastMove} onMove={(m) => g.makeMove(m) !== null} />
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={g.undo} disabled={!g.history.length} data-testid="undo">
            Undo
          </Button>
          <Button variant="secondary" size="sm" onClick={g.reset} disabled={!g.history.length} data-testid="restart">
            Restart
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))} data-testid="flip">
            Flip board
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              g.loadFen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
              setMessage(null);
            }}
          >
            New game
          </Button>
        </div>
      </div>

      <aside className="space-y-5">
        <div className="glass rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Status</p>
          <p
            className={`mt-2 font-display text-xl font-semibold ${terminal ? "text-gold" : g.status.kind === "check" ? "text-danger" : "text-fog-50"}`}
            data-testid="status"
            aria-live="polite"
          >
            {describeStatus(g.status)}
          </p>
          <MoveList
            sans={g.history.map((m) => m.san)}
            startsWithBlack={startParts[1] === "b"}
            firstMoveNumber={Number(startParts[5] ?? 1)}
            className="mt-4 max-h-56"
          />
        </div>

        <div className="glass space-y-4 rounded-2xl p-5">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="fen" className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">FEN</label>
              <button className="text-xs text-azure-300 hover:text-azure-200" onClick={() => copy("fen", g.fen)}>
                {copied === "fen" ? "Copied!" : "Copy current"}
              </button>
            </div>
            <p className="mt-2 break-all rounded-lg bg-ink-900/70 p-2 font-mono text-[11px] text-fog-300" data-testid="current-fen">{g.fen}</p>
            <div className="mt-2 flex gap-2">
              <input
                id="fen"
                value={fenInput}
                onChange={(e) => setFenInput(e.target.value)}
                placeholder="Paste a FEN…"
                className="min-w-0 flex-1 rounded-lg bg-ink-900/70 px-3 py-2 font-mono text-xs text-fog-100 ring-1 ring-white/10 placeholder:text-fog-500 focus:outline-none focus:ring-azure-400"
              />
              <Button
                size="sm"
                data-testid="load-fen"
                onClick={() => {
                  const r = g.loadFen(fenInput);
                  setMessage(r.ok ? { tone: "ok", text: "Position loaded." } : { tone: "err", text: `Invalid FEN: ${r.error}` });
                }}
              >
                Load
              </Button>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="pgn" className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">PGN</label>
              <button className="text-xs text-azure-300 hover:text-azure-200" onClick={() => copy("pgn", g.pgn)}>
                {copied === "pgn" ? "Copied!" : "Copy current"}
              </button>
            </div>
            <textarea
              id="pgn"
              value={pgnInput}
              onChange={(e) => setPgnInput(e.target.value)}
              rows={4}
              placeholder="1. e4 c6 2. d4 d5 …"
              className="mt-2 w-full rounded-lg bg-ink-900/70 px-3 py-2 font-mono text-xs text-fog-100 ring-1 ring-white/10 placeholder:text-fog-500 focus:outline-none focus:ring-azure-400"
            />
            <Button
              size="sm"
              className="mt-2 w-full"
              data-testid="load-pgn"
              onClick={() => {
                const r = g.loadPgn(pgnInput);
                setMessage(r.ok ? { tone: "ok", text: "PGN loaded." } : { tone: "err", text: `Invalid PGN: ${r.error}` });
              }}
            >
              Load PGN
            </Button>
          </div>
          {message && (
            <p role="status" className={`text-sm ${message.tone === "ok" ? "text-success" : "text-danger"}`}>
              {message.text}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
