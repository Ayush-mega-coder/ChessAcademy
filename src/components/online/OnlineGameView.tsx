"use client";

import Link from "next/link";
import { use, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChessBoard } from "@/components/board/ChessBoard";
import { MoveList } from "@/components/board/MoveList";
import { MoveNav } from "@/components/board/MoveNav";
import { useMoveBrowser } from "@/components/board/useMoveBrowser";
import { usePremove } from "@/components/board/usePremove";
import { AnalyseGameButton } from "@/components/analysis/AnalyseGameButton";
import { Avatar } from "@/components/account/Avatar";
import { Button, LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { accountsEnabled } from "@/lib/account/supabase";
import { useAccount } from "@/lib/account/account";
import { tryMove, type MoveInput } from "@/lib/chess/moves";
import { callOnline, useOnlineGame, type PlayerInfo } from "@/lib/online/client";
import { playSound } from "@/lib/sound/sounds";
import { progressActions } from "@/lib/progress/useProgress";
import { todayKey } from "@/lib/progress/dates";
import { DEFAULT_ELO } from "@/lib/rating/elo";
import {
  buildGame,
  clockState,
  colorOf,
  describeEnd,
  describeTimeControl,
  formatClock,
  gamePgn,
  opposite,
  readyToSend,
  sideToMove,
  withAhead,
  type AheadMove,
  type Color,
  type OnlineGameRow,
} from "@/lib/online/rules";

const nameOf = (p: PlayerInfo | undefined) => (p ? p.display_name || p.username : "Waiting…");

export function OnlineGameView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  if (!accountsEnabled) {
    return (
      <div className="glass mx-auto max-w-lg rounded-2xl p-6 text-center">
        <p className="font-display text-xl text-fog-50">Online play isn&apos;t switched on yet</p>
        <p className="mt-2 text-sm text-fog-300">It needs player accounts. See docs/ONLINE_PLAY_SETUP.md.</p>
      </div>
    );
  }
  return <OnlineGame id={id} />;
}

function OnlineGame({ id }: { id: string }) {
  const account = useAccount();
  const router = useRouter();
  const { game, load, players, offset, connected, accept, refetch, ahead, playAhead, dropAhead, tell } = useOnlineGame(id);

  if (load === "missing") {
    return (
      <div className="glass mx-auto max-w-lg rounded-2xl p-6 text-center" data-testid="online-missing">
        <p className="font-display text-xl text-fog-50">Game not found</p>
        <p className="mt-2 text-sm text-fog-300">The link may be wrong, or the game was removed.</p>
        <LinkButton href="/play/friend" className="mt-4">Start a new game</LinkButton>
      </div>
    );
  }
  if (load === "error") {
    return (
      <div className="glass mx-auto max-w-lg rounded-2xl p-6 text-center">
        <p className="font-display text-xl text-fog-50">Couldn&apos;t load this game</p>
        <p className="mt-2 text-sm text-fog-300">Check your connection, or ask the site owner to run the online-games database step.</p>
        <Button className="mt-4" onClick={() => void refetch()}>Try again</Button>
      </div>
    );
  }
  if (!game) return <div className="h-96 animate-pulse rounded-2xl bg-ink-700/40" />;

  return (
    <LiveGame
      key={game.id}
      game={game}
      players={players}
      offset={offset}
      connected={connected}
      userId={account.status === "signed-in" ? account.userId : null}
      accountLoading={account.status === "loading"}
      onUpdate={accept}
      onRefetch={refetch}
      ahead={ahead}
      onPlayAhead={playAhead}
      onDropAhead={dropAhead}
      onTell={tell}
      // Replace, not push: this page forwards to the rematch every time it opens, so Back would be trapped here.
      onNavigate={(path) => router.replace(path)}
    />
  );
}

interface LiveProps {
  game: OnlineGameRow;
  players: Record<string, PlayerInfo>;
  offset: number;
  connected: boolean;
  userId: string | null;
  accountLoading: boolean;
  onUpdate: (row: OnlineGameRow | undefined) => void;
  onRefetch: () => Promise<void>;
  /** Moves on the board that the server hasn't confirmed yet. */
  ahead: AheadMove[];
  onPlayAhead: (move: Pick<AheadMove, "ply" | "san" | "prev">) => void;
  onDropAhead: (ply: number) => void;
  onTell: (event: "move" | "changed", payload: Record<string, unknown>) => void;
  onNavigate: (path: string) => void;
}

function LiveGame({ game, players, offset, connected, userId, accountLoading, onUpdate, onRefetch, onNavigate, ahead, onPlayAhead, onDropAhead, onTell }: LiveProps) {
  const me = colorOf(game, userId);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmResign, setConfirmResign] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState<"link" | "pgn" | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const flagSentAt = useRef(0);

  // What the board and clocks show: the saved game plus moves still on their way.
  const shown = useMemo(() => withAhead(game, ahead, me, offset), [game, ahead, me, offset]);
  const sans = shown.moves;
  const chess = useMemo(() => buildGame(game.start_fen, sans), [game.start_fen, sans]);
  const browser = useMoveBrowser(game.start_fen, sans);
  const turn = sideToMove({ start_fen: game.start_fen, moves: sans });
  const active = game.status === "active";
  const myTurn = active && me !== null && turn === me;

  // Start / end sounds. Checkmate and stalemate are already played by the board itself.
  const prevStatus = useRef<string | null>(null);
  const endedOnBoard = chess.isGameOver();
  useEffect(() => {
    const before = prevStatus.current;
    prevStatus.current = game.status;
    if (before === game.status) return;
    if (game.status === "active" && (before === "waiting" || (before === null && game.moves.length === 0))) playSound("game-start");
    else if (before === "active" && (game.status === "finished" || game.status === "aborted") && !endedOnBoard) playSound("game-end");
  }, [game.status, game.moves.length, endedOnBoard]);

  // Tick the clocks.
  const ticking = active && game.initial_ms != null;
  useEffect(() => {
    if (!ticking) return;
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, [ticking]);
  const clocks = clockState(shown, now + offset);
  const savedClocks = clockState(game, now + offset);

  const updated = (row: OnlineGameRow | undefined) => {
    onUpdate(row);
    if (row) onTell("changed", { version: row.version });
  };

  // A player whose opponent's clock hits zero asks the server to end the game.
  useEffect(() => {
    if (!me || !savedClocks.running) return;
    if ((savedClocks[savedClocks.running] ?? 1) > 0) return;
    if (Date.now() - flagSentAt.current < 2000) return;
    flagSentAt.current = Date.now();
    void callOnline("flag", { gameId: game.id }).then((r) => updated(r.game));
  });

  // Both players follow a rematch into the new game.
  useEffect(() => {
    if (game.rematch_id && me) onNavigate(`/g/${game.rematch_id}`);
  }, [game.rematch_id, me, onNavigate]);

  const act = async (action: string) => {
    setBusy(true);
    setNotice(null);
    const r = await callOnline(action, { gameId: game.id });
    setBusy(false);
    if (r.error) {
      setNotice(r.error);
      void onRefetch();
    } else updated(r.game);
  };

  const onMove = (input: MoveInput) => {
    if (!myTurn) return false;
    const played = tryMove(chess, input);
    if (!played) return false;
    const move = { ply: sans.length, san: played.san, prev: sans.at(-1) ?? null };
    onPlayAhead(move);
    onTell("move", move); // straight to the other board
    setNotice(null);
    return true;
  };

  // Send my move to the server, which checks and saves it.
  // A reply to a move that isn't saved yet waits here until it is.
  const outgoing = readyToSend(game, ahead);
  const sent = useRef<AheadMove | null>(null);
  const send = useEffectEvent((move: AheadMove) => {
    if (sent.current === move) return;
    sent.current = move;
    const { ply, san } = move;
    void callOnline("move", { gameId: game.id, ply, move: san }).then((r) => {
      if (r.error) {
        onDropAhead(ply);
        setNotice(r.error);
        void onRefetch();
      } else updated(r.game);
    });
  });
  useEffect(() => {
    if (outgoing) send(outgoing);
  }, [outgoing]);

  const waiting = active && me !== null && turn !== me;
  const { premove, setPremove } = usePremove({ ply: sans.length, waiting, myTurn, play: onMove });

  const inviteUrl = typeof window === "undefined" ? `/g/${game.id}` : `${window.location.origin}/g/${game.id}`;
  const pgnName = (id: string | null) => (id && players[id] ? nameOf(players[id]) : "Player");
  const pgnText = () => gamePgn(game, { w: pgnName(game.white_id), b: pgnName(game.black_id) });
  const copy = async (what: "link" | "pgn") => {
    const text = what === "link" ? inviteUrl : pgnText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Play chess with me", text: "Join my game on 64 Squares", url: inviteUrl });
        return;
      } catch {
        /* cancelled */
      }
    }
    void copy("link");
  };

  const bottomColor: Color = (me ?? "w") === "w" ? (flipped ? "b" : "w") : flipped ? "w" : "b";
  const orientation = bottomColor === "w" ? "white" : "black";

  const playerBar = (color: Color) => {
    const pid = color === "w" ? game.white_id : game.black_id;
    const p = pid ? players[pid] : undefined;
    const left = clocks[color];
    const running = clocks.running === color;
    const low = left != null && left < 20_000;
    return (
      <div className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 ring-1 transition ${active && turn === color ? "bg-azure-500/15 ring-azure-400/40" : "bg-ink-800/60 ring-white/5"}`}>
        <span className="flex min-w-0 items-center gap-2 text-sm">
          {p ? <Avatar url={p.avatar_url} name={nameOf(p)} size={28} /> : <span className={`h-3.5 w-3.5 rounded-full ring-1 ring-white/30 ${color === "w" ? "bg-white" : "bg-ink-950"}`} />}
          {p ? (
            <Link href={`/u/${p.username}`} className="truncate font-semibold text-fog-50 hover:text-azure-200">
              {nameOf(p)}
            </Link>
          ) : (
            <span className="truncate text-fog-400">{pid ? "Player" : "Waiting for opponent…"}</span>
          )}
          {p?.elo != null && <span className="font-mono text-xs text-fog-400">{p.elo}</span>}
          {pid && pid === userId && <span className="text-xs text-fog-400">(you)</span>}
          {active && game.draw_offer === color && <span className="rounded-md bg-gold/15 px-1.5 py-0.5 text-xs text-gold">offers a draw</span>}
        </span>
        {left != null && (
          <span
            className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-lg tabular-nums ring-1 ${
              running ? (low ? "bg-danger/25 text-fog-50 ring-danger/50" : "bg-fog-50 text-ink-950 ring-white/40") : "bg-ink-900/70 text-fog-300 ring-white/10"
            }`}
            data-testid={`clock-${color}`}
          >
            {formatClock(left)}
          </span>
        )}
      </div>
    );
  };

  const opponentOffersDraw = active && me && game.draw_offer === opposite(me);
  const iOfferedDraw = active && me && game.draw_offer === me;
  const canAbort = me && ((active && game.moves.length < 2) || game.status === "waiting");

  let statusText: string;
  if (game.status === "waiting") statusText = me ? "Waiting for your friend to join…" : "Waiting for a second player";
  else if (active) {
    if (me) statusText = myTurn ? "Your move" : "Opponent is thinking…";
    else statusText = `${turn === "w" ? "White" : "Black"} to move`;
    if (game.initial_ms != null && game.moves.length < 2) statusText += " · the clock starts after each side's first move";
  } else statusText = describeEnd(game);

  const myResult = game.status === "finished" && me && game.result ? (game.result === "1/2-1/2" ? "draw" : (game.result === "1-0") === (me === "w") ? "win" : "loss") : null;

  // Rate the finished game once (Elo). Only recent games, so opening an old game doesn't change the rating.
  const opponentId = me === "w" ? game.black_id : me === "b" ? game.white_id : null;
  const opponentLoaded = Boolean(opponentId && players[opponentId]);
  const opponentElo = opponentId ? players[opponentId]?.elo : undefined;
  useEffect(() => {
    if (!myResult || !me || !opponentLoaded || Date.now() - Date.parse(game.updated_at) > 24 * 3600_000) return;
    progressActions.recordGame({
      result: myResult,
      level: "online",
      color: me,
      moves: Math.ceil(game.moves.length / 2),
      date: todayKey(),
      opponentRating: opponentElo ?? DEFAULT_ELO,
      gameId: game.id,
    });
  }, [myResult, me, opponentLoaded, game.id, game.updated_at, game.moves.length, opponentElo]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
      <div className="mx-auto w-full max-w-[min(640px,calc(100svh-14rem))] space-y-2">
        {!connected && <p className="rounded-lg bg-gold/10 px-3 py-1.5 text-center text-xs text-gold ring-1 ring-gold/30">Reconnecting…</p>}
        {playerBar(opposite(bottomColor))}
        <ChessBoard
          id="online"
          fen={browser.fen}
          orientation={orientation}
          interactive={myTurn && browser.live}
          movableColor={me ?? undefined}
          lastMove={browser.lastMove}
          premove={browser.live ? premove : null}
          onPremove={waiting && browser.live ? setPremove : undefined}
          onMove={onMove}
        />
        {playerBar(bottomColor)}
        <MoveNav ply={browser.ply} total={browser.total} goTo={browser.goTo} premove={premove} canPremove={waiting} onCancelPremove={() => setPremove(null)} />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {active && me && !confirmResign && (
            <>
              {opponentOffersDraw ? (
                <>
                  <Button size="sm" onClick={() => void act("accept-draw")} disabled={busy} data-testid="accept-draw">Accept draw</Button>
                  <Button variant="secondary" size="sm" onClick={() => void act("decline-draw")} disabled={busy}>Decline</Button>
                </>
              ) : (
                <Button variant="secondary" size="sm" onClick={() => void act("offer-draw")} disabled={busy || Boolean(iOfferedDraw) || game.moves.length < 2} data-testid="offer-draw">
                  ½ {iOfferedDraw ? "Draw offered" : "Offer draw"}
                </Button>
              )}
            </>
          )}
          <Button variant="ghost" size="sm" onClick={() => setFlipped((f) => !f)}>Flip</Button>
          {canAbort && game.status === "active" && (
            <Button variant="secondary" size="sm" onClick={() => void act("abort")} disabled={busy} data-testid="abort">Abort</Button>
          )}
          {active && me && game.moves.length >= 2 && (
            <span className="ml-auto flex gap-2">
              {confirmResign ? (
                <>
                  <Button variant="danger" size="sm" onClick={() => void act("resign").then(() => setConfirmResign(false))} disabled={busy} data-testid="confirm-resign">
                    Yes, resign
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmResign(false)}>Cancel</Button>
                </>
              ) : (
                <Button variant="danger" size="sm" onClick={() => setConfirmResign(true)} data-testid="resign">
                  <Icon name="flag" className="h-4 w-4" /> Resign
                </Button>
              )}
            </span>
          )}
        </div>
        {notice && <p className="text-sm text-danger" role="alert">{notice}</p>}
      </div>

      <aside className="space-y-4">
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">
              <Icon name="clock" className="mr-1 inline h-3.5 w-3.5" />
              {describeTimeControl(game)}
            </p>
            {!me && game.status !== "waiting" && <span className="text-xs text-fog-400">Spectating</span>}
          </div>
          <p className="mt-2 text-sm text-fog-100" data-testid="online-status">{statusText}</p>
        </div>

        {game.status === "waiting" && (
          <div className="glass rounded-2xl p-5" data-testid="online-waiting">
            {me ? (
              <>
                <h2 className="font-display text-lg font-semibold text-fog-50">Invite your friend</h2>
                <p className="mt-1 text-sm text-fog-300">Send them this link. The game starts as soon as they open it and join.</p>
                <div className="mt-3 flex gap-2">
                  <input readOnly value={inviteUrl} onFocus={(e) => e.currentTarget.select()} aria-label="Invite link" className="min-w-0 flex-1 rounded-lg bg-ink-900/80 px-3 py-2 font-mono text-xs text-fog-100 ring-1 ring-white/10" data-testid="invite-link" />
                  <Button size="sm" variant="secondary" onClick={() => void copy("link")}>{copied === "link" ? "Copied!" : "Copy"}</Button>
                </div>
                <Button className="mt-3 w-full" onClick={() => void share()}>
                  <Icon name="share" className="h-4 w-4" /> Share invite
                </Button>
                <button type="button" className="mt-3 text-sm text-fog-400 hover:text-fog-100" onClick={() => void act("abort")} disabled={busy}>
                  Cancel game
                </button>
              </>
            ) : userId ? (
              <>
                <h2 className="font-display text-lg font-semibold text-fog-50">{nameOf(players[game.created_by])} invited you to play</h2>
                <p className="mt-1 text-sm text-fog-300">
                  {describeTimeControl(game)} · you play {game.white_id ? "Black" : "White"}
                </p>
                <Button className="mt-4 w-full" size="lg" onClick={() => void act("join")} disabled={busy} data-testid="join-game">
                  <Icon name="play" className="h-5 w-5" /> Join game
                </Button>
              </>
            ) : accountLoading ? (
              <div className="h-20 animate-pulse rounded-xl bg-ink-700/40" />
            ) : (
              <>
                <h2 className="font-display text-lg font-semibold text-fog-50">You&apos;re invited to a game</h2>
                <p className="mt-1 text-sm text-fog-300">Sign in (it&apos;s free and takes a click) to join.</p>
                <LinkButton href={`/login?next=${encodeURIComponent(`/g/${game.id}`)}`} className="mt-4 w-full">
                  Sign in to play
                </LinkButton>
              </>
            )}
          </div>
        )}

        {(game.status === "finished" || game.status === "aborted") && (
          <div
            className={`rounded-2xl p-5 text-center ring-1 animate-pop ${
              myResult === "win" ? "bg-success/10 ring-success/30" : myResult === "loss" ? "bg-danger/10 ring-danger/30" : "bg-gold/10 ring-gold/30"
            }`}
            data-testid="online-result"
          >
            <p className="font-display text-3xl font-semibold text-fog-50">
              {myResult === "win" ? "You won! 🎉" : myResult === "loss" ? "You lost" : myResult === "draw" ? "Draw" : game.status === "aborted" ? "No game" : game.result}
            </p>
            <p className="mt-1 text-sm text-fog-300">{describeEnd(game)}</p>
            {game.status === "finished" && <AnalyseGameButton pgn={pgnText()} color={me ?? "w"} label="Analyse this game" className="mt-4 w-full" />}
            {me && game.status === "finished" && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {game.rematch_offer === opposite(me) ? (
                  <Button onClick={() => void act("rematch")} disabled={busy} data-testid="accept-rematch">Accept rematch</Button>
                ) : (
                  <Button onClick={() => void act("rematch")} disabled={busy || game.rematch_offer === me} data-testid="rematch">
                    {game.rematch_offer === me ? "Rematch offered" : "Rematch"}
                  </Button>
                )}
                <LinkButton href="/play/friend" variant="secondary">New game</LinkButton>
              </div>
            )}
            {me && game.rematch_offer === opposite(me) && <p className="mt-2 text-xs text-fog-200">Your opponent wants a rematch.</p>}
            {me && game.status === "aborted" && <LinkButton href="/play/friend" className="mt-4">New game</LinkButton>}
            {me && game.status === "finished" && <p className="mt-3 text-xs text-fog-300">Saved to both players&apos; game history.</p>}
            {game.moves.length > 0 && (
              <button type="button" className="mt-3 text-sm text-fog-400 hover:text-fog-100" onClick={() => void copy("pgn")}>
                {copied === "pgn" ? "PGN copied!" : "Copy PGN"}
              </button>
            )}
          </div>
        )}

        <div className="glass rounded-2xl p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Moves</p>
          <MoveList
            sans={sans}
            activeIndex={browser.ply - 1}
            onSelect={(i) => browser.goTo(i + 1)}
            startsWithBlack={game.start_fen.split(" ")[1] === "b"}
            firstMoveNumber={Number(game.start_fen.split(" ")[5] ?? 1)}
            className="mt-2 max-h-72"
            emptyText={game.status === "waiting" ? "The game hasn't started yet." : "White to make the first move."}
          />
        </div>
      </aside>
    </div>
  );
}
