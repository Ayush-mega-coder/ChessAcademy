import { Chess } from "chess.js";
import { START_FEN, getStatus, playNotation } from "@/lib/chess/moves";

/**
 * Pure rules for live games between two players. The server runs every action through
 * `applyAction` before writing; the browser uses the same helpers to draw the board and clocks.
 */

export type Color = "w" | "b";
export type OnlineStatus = "waiting" | "active" | "finished" | "aborted";
export type OnlineResult = "1-0" | "0-1" | "1/2-1/2";

export interface OnlineGameRow {
  id: string;
  created_at: string;
  updated_at: string;
  version: number;
  created_by: string;
  white_id: string | null;
  black_id: string | null;
  status: OnlineStatus;
  start_fen: string;
  moves: string[];
  initial_ms: number | null;
  increment_ms: number;
  white_ms: number | null;
  black_ms: number | null;
  turn_started_at: string | null;
  draw_offer: Color | null;
  rematch_offer: Color | null;
  rematch_id: string | null;
  result: OnlineResult | null;
  end_reason: string | null;
}

export interface TimeControl {
  id: string;
  label: string;
  /** null = no clock */
  minutes: number | null;
  increment: number;
  kind: string;
}

export const TIME_CONTROLS: TimeControl[] = [
  { id: "1+0", label: "1 + 0", minutes: 1, increment: 0, kind: "Bullet" },
  { id: "3+2", label: "3 + 2", minutes: 3, increment: 2, kind: "Blitz" },
  { id: "5+0", label: "5 + 0", minutes: 5, increment: 0, kind: "Blitz" },
  { id: "10+0", label: "10 + 0", minutes: 10, increment: 0, kind: "Rapid" },
  { id: "15+10", label: "15 + 10", minutes: 15, increment: 10, kind: "Rapid" },
  { id: "30+0", label: "30 + 0", minutes: 30, increment: 0, kind: "Classical" },
  { id: "none", label: "No clock", minutes: null, increment: 0, kind: "Casual" },
];

export function getTimeControl(id: string | null | undefined): TimeControl | null {
  return TIME_CONTROLS.find((t) => t.id === id) ?? null;
}

export function describeTimeControl(game: Pick<OnlineGameRow, "initial_ms" | "increment_ms">): string {
  if (game.initial_ms == null) return "No clock";
  return `${Math.round(game.initial_ms / 60000)} + ${Math.round(game.increment_ms / 1000)}`;
}

export const opposite = (c: Color): Color => (c === "w" ? "b" : "w");

export function colorOf(game: Pick<OnlineGameRow, "white_id" | "black_id">, userId: string | null | undefined): Color | null {
  if (!userId) return null;
  if (game.white_id === userId) return "w";
  if (game.black_id === userId) return "b";
  return null;
}

/** Rebuilds the position. Moves are stored as SAN, so this never fails for rows the server wrote. */
export function buildGame(startFen: string, moves: string[]): Chess {
  const game = new Chess(startFen);
  for (const san of moves) {
    if (!playNotation(game, san)) break;
  }
  return game;
}

export function sideToMove(game: Pick<OnlineGameRow, "start_fen" | "moves">): Color {
  const first = (game.start_fen.split(" ")[1] ?? "w") as Color;
  return game.moves.length % 2 === 0 ? first : opposite(first);
}

/** The clock only starts once both players have made their first move (so either can still abort). */
export function clockRunning(game: Pick<OnlineGameRow, "status" | "initial_ms" | "moves">): boolean {
  return game.status === "active" && game.initial_ms != null && game.moves.length >= 2;
}

export interface Clocks {
  w: number | null;
  b: number | null;
  /** The side whose clock is ticking, if any. */
  running: Color | null;
}

/** Time left on each clock at `nowMs` (server time). */
export function clockState(game: OnlineGameRow, nowMs: number): Clocks {
  if (game.initial_ms == null) return { w: null, b: null, running: null };
  let w = game.white_ms ?? game.initial_ms;
  let b = game.black_ms ?? game.initial_ms;
  if (!clockRunning(game) || !game.turn_started_at) return { w, b, running: null };
  const turn = sideToMove(game);
  const elapsed = Math.max(0, nowMs - Date.parse(game.turn_started_at));
  if (turn === "w") w = Math.max(0, w - elapsed);
  else b = Math.max(0, b - elapsed);
  return { w, b, running: turn };
}

/** False when `color` cannot possibly checkmate (bare king, or king + one minor piece). */
export function hasMatingMaterial(fen: string, color: Color): boolean {
  const board = fen.split(" ")[0];
  const pieces = [...board].filter((ch) => /[a-z]/i.test(ch) && (color === "w" ? ch === ch.toUpperCase() : ch === ch.toLowerCase()));
  const others = pieces.map((p) => p.toLowerCase()).filter((p) => p !== "k");
  if (others.length === 0) return false;
  if (others.length === 1 && (others[0] === "n" || others[0] === "b")) return false;
  return true;
}

export function winnerResult(winner: Color): OnlineResult {
  return winner === "w" ? "1-0" : "0-1";
}

export type OnlineAction =
  | { type: "join" }
  | { type: "move"; ply: number; move: string }
  | { type: "resign" }
  | { type: "offer-draw" }
  | { type: "accept-draw" }
  | { type: "decline-draw" }
  | { type: "abort" }
  | { type: "flag" }
  | { type: "rematch" };

export type ActionOutcome =
  | { ok: true; patch: Partial<OnlineGameRow>; finished: boolean; createRematch?: boolean }
  | { ok: false; status: number; error: string };

const fail = (status: number, error: string): ActionOutcome => ({ ok: false, status, error });

function finish(patch: Partial<OnlineGameRow>, result: OnlineResult, reason: string): ActionOutcome {
  return { ok: true, finished: true, patch: { ...patch, status: "finished", result, end_reason: reason, draw_offer: null } };
}

/** Result when `loser` runs out of time: a draw if the opponent couldn't mate anyway. */
function timeoutOutcome(game: OnlineGameRow, fen: string, loser: Color, clocks: Partial<OnlineGameRow>): ActionOutcome {
  const winner = opposite(loser);
  if (!hasMatingMaterial(fen, winner)) return finish(clocks, "1/2-1/2", "timeout vs insufficient material");
  return finish(clocks, winnerResult(winner), "timeout");
}

/**
 * Checks one action by `userId` against the game at server time `nowMs`.
 * Returns the columns to update (the caller bumps `version`), or why it's not allowed.
 */
export function applyAction(game: OnlineGameRow, action: OnlineAction, userId: string, nowMs: number): ActionOutcome {
  const me = colorOf(game, userId);
  const now = new Date(nowMs).toISOString();

  if (action.type === "join") {
    if (me) return { ok: true, patch: {}, finished: false };
    if (game.status !== "waiting") return fail(409, "This game has already started.");
    const patch: Partial<OnlineGameRow> = {
      status: "active",
      white_ms: game.initial_ms,
      black_ms: game.initial_ms,
      turn_started_at: now,
      end_reason: null, // clears the "looking for an opponent" mark (see match.ts)
    };
    if (!game.white_id) patch.white_id = userId;
    else if (!game.black_id) patch.black_id = userId;
    else return fail(409, "This game is full.");
    return { ok: true, patch, finished: false };
  }

  if (!me) return fail(403, "You are not playing in this game.");

  if (action.type === "abort") {
    if (game.status === "waiting") return { ok: true, finished: false, patch: { status: "aborted", end_reason: "cancelled" } };
    if (game.status !== "active") return fail(409, "The game is over.");
    if (game.moves.length >= 2) return fail(409, "Too late to abort — you can resign or offer a draw.");
    return { ok: true, finished: false, patch: { status: "aborted", end_reason: "aborted", draw_offer: null } };
  }

  if (action.type === "rematch") {
    if (game.status !== "finished") return fail(409, "The game isn't over yet.");
    if (game.rematch_id) return fail(409, "A rematch has already started.");
    if (game.rematch_offer === opposite(me)) return { ok: true, finished: false, patch: { rematch_offer: null }, createRematch: true };
    return { ok: true, finished: false, patch: { rematch_offer: me } };
  }

  if (game.status !== "active") return fail(409, game.status === "waiting" ? "Waiting for your opponent to join." : "The game is over.");

  const position = buildGame(game.start_fen, game.moves);
  const turn = sideToMove(game);
  const clocks = clockState(game, nowMs);

  switch (action.type) {
    case "move": {
      if (turn !== me) return fail(409, "It's not your turn.");
      if (action.ply !== game.moves.length) return fail(409, "The position changed — please try again.");
      if (typeof action.move !== "string" || action.move.length > 10) return fail(400, "Bad move.");
      const played = playNotation(position, action.move);
      if (!played) return fail(400, "Illegal move.");

      const patch: Partial<OnlineGameRow> = { moves: [...game.moves, played.san], draw_offer: null, turn_started_at: now };
      if (clockRunning(game)) {
        const left = clocks[me] ?? 0;
        if (left <= 0) {
          const before = buildGame(game.start_fen, game.moves).fen();
          return timeoutOutcome(game, before, me, me === "w" ? { white_ms: 0 } : { black_ms: 0 });
        }
        const after = left + game.increment_ms;
        if (me === "w") patch.white_ms = after;
        else patch.black_ms = after;
      }

      const status = getStatus(position);
      if (status.kind === "checkmate") return finish(patch, winnerResult(status.winner), "checkmate");
      if (status.kind === "stalemate") return finish(patch, "1/2-1/2", "stalemate");
      if (status.kind === "draw") return finish(patch, "1/2-1/2", status.reason);
      return { ok: true, patch, finished: false };
    }
    case "resign":
      return finish({}, winnerResult(opposite(me)), "resignation");
    case "offer-draw":
      if (game.draw_offer === opposite(me)) return finish({}, "1/2-1/2", "agreement");
      if (game.draw_offer === me) return { ok: true, patch: {}, finished: false };
      return { ok: true, patch: { draw_offer: me }, finished: false };
    case "accept-draw":
      if (game.draw_offer !== opposite(me)) return fail(409, "There is no draw offer to accept.");
      return finish({}, "1/2-1/2", "agreement");
    case "decline-draw":
      if (game.draw_offer !== opposite(me)) return { ok: true, patch: {}, finished: false };
      return { ok: true, patch: { draw_offer: null }, finished: false };
    case "flag": {
      if (!clockRunning(game)) return fail(409, "No clock is running.");
      const left = clocks[turn] ?? 1;
      if (left > 0) return fail(409, "Time hasn't run out yet.");
      return timeoutOutcome(game, position.fen(), turn, turn === "w" ? { white_ms: 0 } : { black_ms: 0 });
    }
  }
}

/** A move shown on this screen before the server has confirmed it. */
export interface AheadMove {
  ply: number;
  san: string;
  /** The move before it (null for the first), so it is dropped if the game went another way. */
  prev: string | null;
  mine: boolean;
  /** When it was played or received, on this device's clock. */
  at: number;
}

/**
 * The game as it should look right now: the confirmed row plus the moves still on their way, with the
 * clocks switched over. Moves that aren't legal, or are by the wrong side, are ignored.
 */
export function withAhead(game: OnlineGameRow, ahead: AheadMove[], me: Color | null, offset = 0): OnlineGameRow {
  const next = ahead.filter((a) => a.ply >= game.moves.length).sort((a, b) => a.ply - b.ply);
  if (game.status !== "active" || !next.length) return game;
  const position = buildGame(game.start_fen, game.moves);
  let row = game;
  for (const a of next) {
    const turn = sideToMove(row);
    if (a.ply !== row.moves.length || a.prev !== (row.moves.at(-1) ?? null) || a.mine !== (turn === me)) break;
    const played = playNotation(position, a.san);
    if (!played) break;
    const at = a.at + offset;
    const left = clockState(row, at)[turn];
    const clock = clockRunning(row) && left != null ? { [turn === "w" ? "white_ms" : "black_ms"]: left + row.increment_ms } : {};
    row = { ...row, ...clock, moves: [...row.moves, played.san], draw_offer: null, turn_started_at: new Date(at).toISOString() };
  }
  return row;
}

/** My move that can be sent now: every move before it has been confirmed. */
export function readyToSend(game: OnlineGameRow, ahead: AheadMove[]): AheadMove | null {
  if (game.status !== "active") return null;
  return ahead.find((a) => a.mine && a.ply === game.moves.length && a.prev === (game.moves.at(-1) ?? null)) ?? null;
}

/** Columns for a new game. `color` is the creator's colour. */
export function newGameRow(creatorId: string, color: Color, tc: TimeControl, startFen = START_FEN) {
  return {
    created_by: creatorId,
    white_id: color === "w" ? creatorId : null,
    black_id: color === "b" ? creatorId : null,
    status: "waiting" as const,
    start_fen: startFen,
    initial_ms: tc.minutes == null ? null : tc.minutes * 60_000,
    increment_ms: tc.increment * 1000,
  };
}

/** Columns for a rematch: same players and clock, colours swapped, starts straight away. */
export function rematchRow(game: OnlineGameRow, nowMs: number) {
  return {
    created_by: game.created_by,
    white_id: game.black_id,
    black_id: game.white_id,
    status: "active" as const,
    start_fen: game.start_fen,
    initial_ms: game.initial_ms,
    increment_ms: game.increment_ms,
    white_ms: game.initial_ms,
    black_ms: game.initial_ms,
    turn_started_at: new Date(nowMs).toISOString(),
  };
}

const REASON_TEXT: Record<string, string> = {
  checkmate: "by checkmate",
  resignation: "by resignation",
  timeout: "on time",
  stalemate: "by stalemate",
  agreement: "by agreement",
  "insufficient material": "by insufficient material",
  "threefold repetition": "by threefold repetition",
  "fifty-move rule": "by the fifty-move rule",
  "timeout vs insufficient material": "— time ran out, but the opponent couldn't have mated",
};

export function describeEnd(game: Pick<OnlineGameRow, "result" | "end_reason" | "status">): string {
  if (game.status === "aborted") return game.end_reason === "cancelled" ? "Game cancelled" : "Game aborted";
  if (!game.result) return "";
  const head = game.result === "1/2-1/2" ? "Draw" : game.result === "1-0" ? "White wins" : "Black wins";
  const why = game.end_reason ? REASON_TEXT[game.end_reason] ?? game.end_reason : "";
  return why ? `${head} ${why}` : head;
}

/** Clock text: m:ss, or seconds with tenths under ten seconds. */
export function formatClock(ms: number): string {
  const total = Math.max(0, ms);
  if (total < 10_000) return (Math.floor(total / 100) / 10).toFixed(1);
  const s = Math.ceil(total / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/** Full PGN with player names and result. */
export function gamePgn(game: OnlineGameRow, names: { w: string; b: string }): string {
  const chess = buildGame(game.start_fen, game.moves);
  chess.setHeader("Event", "64 Squares online game");
  chess.setHeader("Site", "64 Squares");
  chess.setHeader("Date", game.created_at.slice(0, 10).replaceAll("-", "."));
  chess.setHeader("White", names.w);
  chess.setHeader("Black", names.b);
  chess.setHeader("Result", game.result ?? "*");
  if (game.initial_ms != null) chess.setHeader("TimeControl", `${game.initial_ms / 1000}+${game.increment_ms / 1000}`);
  return chess.pgn();
}
