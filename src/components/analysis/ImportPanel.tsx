"use client";

import { useRef, useState, type ReactNode } from "react";
import { accountsEnabled } from "@/lib/account/supabase";
import { useProgress } from "@/lib/progress/useProgress";
import { Button } from "@/components/ui/Button";
import { describeGame, fetchChessComGames, fetchLichessGames, parseGame, splitPgn, type OnlineGame, type ParsedGame } from "@/lib/analysis/pgn";

import { SiteGames } from "./SiteGames";

type Msg = { tone: "ok" | "err"; text: string } | null;

const inputClass =
  "min-w-0 flex-1 rounded-lg bg-ink-900/70 px-3 py-2 text-xs text-fog-100 ring-1 ring-white/10 placeholder:text-fog-500 focus:outline-none focus:ring-azure-400";

export function ImportPanel({
  fen,
  pgn,
  onLoadGame,
  onLoadFen,
  children,
}: {
  fen: string;
  pgn: string;
  /** `color` is the player's side, when known. */
  onLoadGame: (game: ParsedGame, color?: "w" | "b") => void;
  onLoadFen: (fen: string) => string | null;
  /** Shown under the loaded game (the "Analyse game" controls). */
  children?: ReactNode;
}) {
  const { progress, hydrated } = useProgress();
  const linked = hydrated ? progress.linked : null;
  const [tab, setTab] = useState<"pgn" | "online" | "fen">("online");
  const [pgnInput, setPgnInput] = useState("");
  const [fenInput, setFenInput] = useState("");
  const [games, setGames] = useState<{ pgn: string; label: string }[]>([]);
  const [message, setMessage] = useState<Msg>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [chosenSite, setSite] = useState<"chesscom" | "lichess" | null>(null);
  const [here, setHere] = useState(false);
  // Default to the player's linked Chess.com / Lichess account (Settings → Chess Elo).
  const site = chosenSite ?? (linked && !linked.chesscom && linked.lichess ? "lichess" : "chesscom");
  const [typedName, setUsername] = useState<string | null>(null);
  const username = typedName ?? linked?.[site] ?? "";
  const [selected, setSelected] = useState<number | null>(null);
  const [online, setOnline] = useState<{ loading: boolean; games: OnlineGame[]; error: string | null }>({ loading: false, games: [], error: null });
  const fileRef = useRef<HTMLInputElement>(null);

  const loadText = (text: string, color?: "w" | "b") => {
    const parts = splitPgn(text);
    if (!parts.length) {
      setMessage({ tone: "err", text: "Paste a PGN first." });
      return;
    }
    try {
      const game = parseGame(parts[0]);
      onLoadGame(game, color);
      if (parts.length > 1) {
        setGames(
          parts.map((p, i) => {
            try {
              return { pgn: p, label: describeGame(parseGame(p).headers, `Game ${i + 1}`) };
            } catch {
              return { pgn: p, label: `Game ${i + 1} (unreadable)` };
            }
          }),
        );
        setMessage({ tone: "ok", text: `Found ${parts.length} games — loaded the first. Pick another below.` });
      } else {
        setGames([]);
        setMessage({ tone: "ok", text: `PGN loaded — ${game.sans.length} moves.` });
      }
    } catch (e) {
      setMessage({ tone: "err", text: `Invalid PGN: ${(e as Error).message}` });
    }
  };

  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setMessage({ tone: "err", text: "Clipboard unavailable — select the text and copy it manually." });
    }
  };

  const fetchGames = async () => {
    if (!username.trim()) return;
    setOnline({ loading: true, games: [], error: null });
    setSelected(null);
    try {
      const list = site === "chesscom" ? await fetchChessComGames(username) : await fetchLichessGames(username);
      setOnline({ loading: false, games: list, error: list.length ? null : "No standard games found for this player." });
    } catch (e) {
      setOnline({ loading: false, games: [], error: (e as Error).message || "Could not reach the server." });
    }
  };

  const tabBtn = (id: typeof tab, label: string) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${tab === id ? "bg-azure-500/20 text-azure-100 ring-1 ring-azure-400/40" : "text-fog-400 hover:text-fog-100"}`}
      aria-pressed={tab === id}
      data-testid={`tab-${id}`}
    >
      {label}
    </button>
  );

  return (
    <div className="glass space-y-4 rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Load a game</p>
        <div className="flex gap-1">
          {tabBtn("online", "My games")}
          {tabBtn("pgn", "PGN")}
          {tabBtn("fen", "FEN")}
        </div>
      </div>

      <div className={tab === "online" ? "space-y-3" : "hidden"}>
        <div className="flex gap-1 rounded-lg bg-ink-900/60 p-1 text-xs">
          {(["chesscom", "lichess"] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSite(id);
                setHere(false);
              }}
              aria-pressed={!here && site === id}
              className={`flex-1 rounded-md px-2 py-1.5 font-semibold ${!here && site === id ? "bg-ink-600 text-fog-50" : "text-fog-400"}`}
            >
              {id === "chesscom" ? "Chess.com" : "Lichess"}
            </button>
          ))}
          {accountsEnabled && (
            <button
              type="button"
              onClick={() => setHere(true)}
              aria-pressed={here}
              data-testid="site-64squares"
              className={`flex-1 rounded-md px-2 py-1.5 font-semibold ${here ? "bg-ink-600 text-fog-50" : "text-fog-400"}`}
            >
              64 Squares
            </button>
          )}
        </div>
        {here ? (
          <SiteGames onPick={loadText} />
        ) : (
        <>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            fetchGames();
          }}
        >
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className={inputClass} aria-label="Username" />
          <Button size="sm" type="submit" disabled={online.loading || !username.trim()}>
            {online.loading ? "Loading…" : "Find games"}
          </Button>
        </form>
        {online.error && <p className="text-xs text-danger">{online.error}</p>}
        {online.games.length > 0 && (
          <ul className="scroll-thin max-h-64 space-y-1 overflow-y-auto">
            {online.games.map((g, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(i);
                    loadText(g.pgn);
                  }}
                  aria-pressed={selected === i}
                  data-testid="online-game"
                  className={`w-full rounded-lg px-3 py-2 text-left text-xs ring-1 transition ${
                    selected === i ? "bg-azure-500/20 ring-azure-400/60" : "bg-ink-900/50 ring-white/5 hover:bg-ink-700/70 hover:ring-azure-400/30"
                  }`}
                >
                  <span className="flex justify-between gap-2 text-fog-100">
                    <span className="truncate">
                      {g.white} {g.whiteRating ? <span className="text-fog-500">({g.whiteRating})</span> : null} vs {g.black}{" "}
                      {g.blackRating ? <span className="text-fog-500">({g.blackRating})</span> : null}
                    </span>
                    <span className="shrink-0 font-mono text-fog-300">{g.result}</span>
                  </span>
                  <span className="mt-0.5 block text-fog-500">
                    {[g.speed, g.date?.toLocaleDateString()].filter(Boolean).join(" · ")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="text-[11px] text-fog-500">Uses the public Chess.com and Lichess APIs. Only finished, standard-chess games are listed.</p>
        </>
        )}
      </div>

      <div className={tab === "pgn" ? "" : "hidden"}>
        <div className="flex items-center justify-between">
          <label htmlFor="pgn" className="text-xs text-fog-400">Paste PGN or upload a .pgn file</label>
          <button className="text-xs text-azure-300 hover:text-azure-200" onClick={() => copy("pgn", pgn)}>
            {copied === "pgn" ? "Copied!" : "Copy current PGN"}
          </button>
        </div>
        <textarea
          id="pgn"
          value={pgnInput}
          onChange={(e) => setPgnInput(e.target.value)}
          rows={5}
          placeholder={'[White "You"]\n[Black "Opponent"]\n\n1. e4 e5 2. Nf3 Nc6 …'}
          className={`${inputClass} mt-2 w-full font-mono`}
        />
        <div className="mt-2 flex gap-2">
          <Button size="sm" className="flex-1" data-testid="load-pgn" onClick={() => loadText(pgnInput)}>
            Load PGN
          </Button>
          <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
            Upload file
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".pgn,.txt,application/x-chess-pgn,text/plain"
            className="hidden"
            data-testid="pgn-file"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              const text = await file.text();
              setPgnInput(text.length < 20000 ? text : "");
              loadText(text);
            }}
          />
        </div>
        {games.length > 1 && (
          <select
            className={`${inputClass} mt-2 w-full`}
            onChange={(e) => {
              const g = games[Number(e.target.value)];
              if (g) loadText(g.pgn);
            }}
            defaultValue="0"
            aria-label="Choose a game from the file"
          >
            {games.map((g, i) => (
              <option key={i} value={i}>
                {i + 1}. {g.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className={tab === "fen" ? "" : "hidden"}>
        <div className="flex items-center justify-between">
          <label htmlFor="fen" className="text-xs text-fog-400">Current position</label>
          <button className="text-xs text-azure-300 hover:text-azure-200" onClick={() => copy("fen", fen)}>
            {copied === "fen" ? "Copied!" : "Copy FEN"}
          </button>
        </div>
        <p className="mt-2 break-all rounded-lg bg-ink-900/70 p-2 font-mono text-[11px] text-fog-300" data-testid="current-fen">{fen}</p>
        <div className="mt-2 flex gap-2">
          <input id="fen" value={fenInput} onChange={(e) => setFenInput(e.target.value)} placeholder="Paste a FEN…" className={`${inputClass} font-mono`} />
          <Button
            size="sm"
            data-testid="load-fen"
            onClick={() => {
              const err = onLoadFen(fenInput);
              setMessage(err ? { tone: "err", text: `Invalid FEN: ${err}` } : { tone: "ok", text: "Position loaded." });
            }}
          >
            Load
          </Button>
        </div>
      </div>

      {message && (
        <p role="status" className={`text-sm ${message.tone === "ok" ? "text-success" : "text-danger"}`}>
          {message.text}
        </p>
      )}
      {children}
    </div>
  );
}
