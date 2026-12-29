/**
 * Thin UCI wrapper around the Stockfish WASM build in /public/engine.
 * The engine runs in a Web Worker, so it never blocks the page.
 * Searches are queued: one runs at a time, in the order they were asked for.
 */

export const ENGINE_URL = "/engine/stockfish-19-lite-single.js";

export interface SearchOptions {
  /** Stockfish "Skill Level" 0–20. */
  skill?: number;
  depth?: number;
  /** Milliseconds to think. */
  movetime?: number;
}

export interface SearchResult {
  /** Best move in UCI ("e2e4", "e7e8q"), or null when there is no legal move. */
  bestMove: string | null;
  /** Score from the side to move's point of view. */
  score: { type: "cp" | "mate"; value: number } | null;
  pv: string[];
}

export interface EngineScore {
  type: "cp" | "mate";
  value: number;
}

export interface EngineLine {
  /** From the side to move's point of view. */
  score: EngineScore;
  /** Principal variation in UCI. */
  pv: string[];
  depth: number;
}

export interface AnalyseOptions {
  depth?: number;
  movetime?: number;
  /** Number of best lines to report (Stockfish MultiPV). */
  multipv?: number;
  signal?: AbortSignal;
  onInfo?: (result: AnalyseResult) => void;
}

export interface AnalyseResult {
  lines: EngineLine[];
  bestMove: string | null;
  depth: number;
}

export class StockfishEngine {
  private worker: Worker;
  private lineListeners = new Set<(line: string) => void>();
  /** Ends every wait when the engine is closed, so nobody waits for an answer that can't come. */
  private pending = new Set<(line: string) => void>();
  private queue: Promise<unknown>;
  private currentSkill: number | null = null;
  private currentMultiPv = 1;
  private dead = false;

  constructor(url: string = ENGINE_URL, onError?: () => void) {
    this.worker = new Worker(url);
    this.worker.onerror = () => onError?.();
    this.worker.onmessage = (e: MessageEvent) => {
      const text = typeof e.data === "string" ? e.data : String(e.data);
      for (const line of text.split("\n")) for (const l of [...this.lineListeners]) l(line.trim());
    };
    this.queue = this.handshake();
  }

  private send(cmd: string) {
    if (!this.dead) this.worker.postMessage(cmd);
  }

  private waitFor(test: (line: string) => boolean, onLine?: (line: string) => void): Promise<string> {
    if (this.dead) return Promise.resolve("");
    return new Promise((resolve) => {
      this.pending.add(resolve);
      const listener = (line: string) => {
        onLine?.(line);
        if (test(line)) {
          this.lineListeners.delete(listener);
          this.pending.delete(resolve);
          resolve(line);
        }
      };
      this.lineListeners.add(listener);
    });
  }

  private async handshake() {
    const uciok = this.waitFor((l) => l === "uciok");
    this.send("uci");
    await uciok;
    await this.isReady();
  }

  private async isReady() {
    const ready = this.waitFor((l) => l === "readyok");
    this.send("isready");
    await ready;
  }

  /** Resolves once the engine has loaded. */
  ready(): Promise<void> {
    return this.queue.then(() => undefined);
  }

  search(fen: string, opts: SearchOptions = {}): Promise<SearchResult> {
    const run = async (): Promise<SearchResult> => {
      if (this.dead) return { bestMove: null, score: null, pv: [] };
      if (this.currentMultiPv !== 1) {
        this.send("setoption name MultiPV value 1");
        this.currentMultiPv = 1;
      }
      const skill = opts.skill ?? 20;
      if (skill !== this.currentSkill) {
        this.send(`setoption name Skill Level value ${skill}`);
        this.currentSkill = skill;
      }
      this.send(`position fen ${fen}`);
      await this.isReady();
      let score: SearchResult["score"] = null;
      let pv: string[] = [];
      const done = this.waitFor(
        (l) => l.startsWith("bestmove"),
        (l) => {
          if (!l.startsWith("info") || !l.includes(" pv ")) return;
          const m = l.match(/score (cp|mate) (-?\d+)/);
          if (m) score = { type: m[1] as "cp" | "mate", value: Number(m[2]) };
          pv = l.slice(l.indexOf(" pv ") + 4).split(" ");
        },
      );
      const limits = [opts.depth ? `depth ${opts.depth}` : "", opts.movetime ? `movetime ${opts.movetime}` : ""].join(" ").trim();
      this.send(`go ${limits || "movetime 1000"}`);
      const line = await done;
      const move = line.split(" ")[1];
      return { bestMove: move && move !== "(none)" ? move : null, score, pv };
    };
    const result = this.queue.then(run, run);
    this.queue = result.catch(() => undefined);
    return result;
  }

  /**
   * Multi-line analysis. Scores are from the side to move's point of view.
   * `onInfo` receives the lines as they deepen. When `signal` is aborted the search
   * stops early (or is skipped if it has not started yet) and resolves with what it has.
   */
  analyse(fen: string, opts: AnalyseOptions = {}): Promise<AnalyseResult> {
    const run = async (): Promise<AnalyseResult> => {
      const empty: AnalyseResult = { lines: [], bestMove: null, depth: 0 };
      if (this.dead || opts.signal?.aborted) return empty;
      const multipv = Math.max(1, opts.multipv ?? 1);
      if (this.currentSkill !== 20) {
        this.send("setoption name Skill Level value 20");
        this.currentSkill = 20;
      }
      if (multipv !== this.currentMultiPv) {
        this.send(`setoption name MultiPV value ${multipv}`);
        this.currentMultiPv = multipv;
      }
      this.send(`position fen ${fen}`);
      await this.isReady();
      if (opts.signal?.aborted) return empty;

      const lines: EngineLine[] = [];
      let depth = 0;
      const onAbort = () => this.send("stop");
      opts.signal?.addEventListener("abort", onAbort, { once: true });
      const done = this.waitFor(
        (l) => l.startsWith("bestmove"),
        (l) => {
          if (!l.startsWith("info") || !l.includes(" pv ") || l.includes("bound")) return;
          const d = Number(/ depth (\d+)/.exec(l)?.[1] ?? 0);
          const idx = Number(/ multipv (\d+)/.exec(l)?.[1] ?? 1) - 1;
          const s = / score (cp|mate) (-?\d+)/.exec(l);
          if (!s) return;
          lines[idx] = {
            score: { type: s[1] as "cp" | "mate", value: Number(s[2]) },
            pv: l.slice(l.indexOf(" pv ") + 4).trim().split(" "),
            depth: d,
          };
          if (idx === 0) depth = d;
          // Report once a full set of lines exists at this depth.
          if (opts.onInfo && idx === Math.min(multipv, lines.length) - 1) {
            opts.onInfo({ lines: lines.filter(Boolean).map((x) => ({ ...x })), bestMove: lines[0]?.pv[0] ?? null, depth });
          }
        },
      );
      const limits = [opts.depth ? `depth ${opts.depth}` : "", opts.movetime ? `movetime ${opts.movetime}` : ""].join(" ").trim();
      this.send(`go ${limits || "depth 16"}`);
      const line = await done;
      opts.signal?.removeEventListener("abort", onAbort);
      const move = line.split(" ")[1];
      return { lines: lines.filter(Boolean), bestMove: move && move !== "(none)" ? move : null, depth };
    };
    const result = this.queue.then(run, run);
    this.queue = result.catch(() => undefined);
    return result;
  }

  /** Asks a running search to finish now (its promise still resolves). */
  stop() {
    this.send("stop");
  }

  terminate() {
    this.dead = true;
    this.lineListeners.clear();
    this.worker.terminate();
    for (const end of this.pending) end("");
    this.pending.clear();
  }
}

export interface EngineLevel {
  id: string;
  label: string;
  /** Rough strength, shown to the player. */
  elo: string;
  description: string;
  options: SearchOptions;
  /** Chance of playing a random legal move instead of the engine move. */
  randomness: number;
}

export const ENGINE_LEVELS: EngineLevel[] = [
  { id: "beginner", label: "Beginner", elo: "~400", description: "Just learning the moves. Leaves pieces hanging.", options: { skill: 0, depth: 1 }, randomness: 0.35 },
  { id: "easy", label: "Easy", elo: "~800", description: "Sees simple captures, misses tactics.", options: { skill: 2, depth: 2 }, randomness: 0.12 },
  { id: "intermediate", label: "Intermediate", elo: "~1300", description: "Solid club beginner. Punishes blunders.", options: { skill: 6, depth: 5, movetime: 300 }, randomness: 0 },
  { id: "advanced", label: "Advanced", elo: "~1800", description: "Strong club player. Few mistakes.", options: { skill: 12, depth: 10, movetime: 600 }, randomness: 0 },
  { id: "master", label: "Master", elo: "2500+", description: "Full strength. Good luck.", options: { skill: 20, movetime: 1200 }, randomness: 0 },
];

export function getLevel(id: string | null | undefined): EngineLevel {
  return ENGINE_LEVELS.find((l) => l.id === id) ?? ENGINE_LEVELS[1];
}

/** Converts a UCI move string to a chess.js move object. */
export function uciToMove(uci: string): { from: string; to: string; promotion?: string } {
  return { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined };
}
