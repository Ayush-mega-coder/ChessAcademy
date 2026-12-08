"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Chess, type Square } from "chess.js";
import { Chessboard, type Arrow, type PieceDropHandlerArgs, type SquareHandlerArgs, type PieceHandlerArgs } from "react-chessboard";
import { checkedKingSquare, isPromotionMove, type MoveInput, type PromotionPiece } from "@/lib/chess/moves";
import { isPremovePromotion, premoveTargets } from "@/lib/chess/premove";
import { PromotionPicker } from "./PromotionPicker";
import { playSound } from "@/lib/sound/sounds";
import { findTransition, soundForMove, soundForTransition } from "@/lib/sound/moveSound";

export type HighlightKind = "hint" | "wrong" | "good" | "focus";

export interface ChessBoardProps {
  /** Position to display. The board is controlled: the parent owns the game. */
  fen: string;
  orientation?: "white" | "black";
  /**
   * Called with a legal move chosen by the user (drag or click).
   * Return true when the parent accepted it.
   */
  onMove?: (move: MoveInput) => boolean;
  /** When false, pieces cannot be moved. */
  interactive?: boolean;
  /** Restrict moving to one colour (e.g. the puzzle solver). Defaults to the side to move. */
  movableColor?: "w" | "b";
  /**
   * Turns on premoves: called when `movableColor` picks a move during the opponent's turn, or with
   * null to cancel it. The parent keeps the premove and plays it when the turn comes.
   */
  onPremove?: (move: MoveInput | null) => void;
  premove?: MoveInput | null;
  lastMove?: { from: string; to: string } | null;
  highlights?: Partial<Record<string, HighlightKind>>;
  arrows?: Arrow[];
  id?: string;
  showNotation?: boolean;
  className?: string;
  /** Small marker drawn in the corner of one square (e.g. a move-quality icon). */
  badge?: { square: string; node: ReactNode } | null;
  /** Play move sounds when the position changes. Defaults to true. */
  sound?: boolean;
}

const HIGHLIGHT_STYLES: Record<HighlightKind, CSSProperties> = {
  hint: { boxShadow: "inset 0 0 0 4px rgba(242, 201, 76, 0.95)", background: "rgba(242, 201, 76, 0.28)" },
  wrong: { background: "rgba(255, 107, 122, 0.55)" },
  good: { background: "rgba(60, 207, 145, 0.5)" },
  focus: { boxShadow: "inset 0 0 0 4px rgba(157, 189, 255, 0.9)" },
};

const LAST_MOVE_STYLE: CSSProperties = { background: "rgba(110, 157, 255, 0.38)" };
const PREMOVE_STYLE: CSSProperties = { background: "rgba(235, 97, 80, 0.7)" };
const SELECTED_STYLE: CSSProperties = { background: "rgba(74, 127, 255, 0.6)" };
const CHECK_STYLE: CSSProperties = {
  background: "radial-gradient(circle, rgba(255, 70, 90, 0.95) 0%, rgba(255, 70, 90, 0.55) 40%, rgba(255, 70, 90, 0) 75%)",
};
const DOT_STYLE: CSSProperties = {
  background: "radial-gradient(circle, rgba(13, 22, 44, 0.42) 22%, transparent 24%)",
  cursor: "pointer",
};
const CAPTURE_STYLE: CSSProperties = {
  background: "radial-gradient(circle, transparent 58%, rgba(13, 22, 44, 0.42) 60%)",
  cursor: "pointer",
};

function safeGame(fen: string): Chess {
  try {
    return new Chess(fen);
  } catch {
    return new Chess();
  }
}

export function ChessBoard({
  fen,
  orientation = "white",
  onMove,
  interactive = true,
  movableColor,
  onPremove,
  premove,
  lastMove,
  highlights,
  arrows,
  id = "board",
  showNotation = true,
  className,
  badge,
  sound = true,
}: ChessBoardProps) {
  const game = useMemo(() => safeGame(fen), [fen]);
  const turn = game.turn();
  const premoving = Boolean(onPremove && movableColor && movableColor !== turn && !game.isGameOver());
  const canMoveColor = (color: "w" | "b") =>
    premoving ? color === movableColor : interactive && !game.isGameOver() && color === turn && (!movableColor || movableColor === color);
  const pieceColorAt = (square: Square): "w" | "b" | null => game.get(square)?.color ?? null;
  // `early`: picked during the opponent's turn. It survives their move, so a premove can be finished as a normal move.
  const stillMine = (square: Square) => {
    const color = pieceColorAt(square);
    return color !== null && canMoveColor(color);
  };

  // Selection is tied to the FEN it was made in, so it clears itself when the position changes.
  const [selection, setSelection] = useState<{ fen: string; square: Square; early?: boolean } | null>(null);
  const [pending, setPending] = useState<{ fen: string; from: Square; to: Square; early?: boolean } | null>(null);

  const selected = selection && (selection.fen === fen || (selection.early && stillMine(selection.square))) ? selection.square : null;
  const pendingPromotion = pending && (pending.fen === fen || (pending.early && stillMine(pending.from))) ? pending : null;

  const targets = useMemo(() => {
    if (!selected) return [];
    if (premoving) return premoveTargets(game, selected).map((to) => ({ to, capture: Boolean(game.get(to)) }));
    return game.moves({ square: selected, verbose: true }).map((m) => ({ to: m.to, capture: Boolean(game.get(m.to)) || m.isEnPassant() }));
  }, [game, selected, premoving]);

  // Sounds: whenever the shown position changes by exactly one move (played, received or
  // stepped through), play the matching sound. Jumps such as loading a new puzzle stay silent.
  const prevFen = useRef(fen);
  const userMove = useRef<{ fen: string; from: string; to: string } | null>(null);
  useEffect(() => {
    const before = prevFen.current;
    prevFen.current = fen;
    if (!sound || before === fen) return;
    const t = findTransition(before, fen);
    if (!t) return;
    const mine = userMove.current;
    const byUser = !t.backwards && !!mine && mine.fen === before && mine.from === t.move.from && mine.to === t.move.to;
    userMove.current = null;
    playSound(t.backwards ? soundForTransition(before, fen)! : soundForMove(t.move, byUser));
  }, [fen, sound]);

  const commit = (from: Square, to: Square, promotion?: PromotionPiece): boolean => {
    setSelection(null);
    if (premoving) {
      onPremove?.({ from, to, promotion });
      return false; // the piece stays put until the premove is played
    }
    if (!onMove) return false;
    userMove.current = { fen, from, to };
    return onMove({ from, to, promotion });
  };

  const attempt = (from: Square, to: Square): boolean => {
    if (premoving) {
      if (!premoveTargets(game, from).includes(to)) return false;
      if (isPremovePromotion(game, from, to)) {
        setSelection(null);
        if (premove) onPremove?.(null); // replaced by the one being chosen
        setPending({ fen, from, to, early: true });
        return false;
      }
      return commit(from, to);
    }
    const legal = game.moves({ square: from, verbose: true }).some((m) => m.to === to);
    if (!legal) {
      if (sound) playSound("illegal");
      return false;
    }
    if (isPromotionMove(game, from, to)) {
      setSelection(null);
      setPending({ fen, from, to });
      return false; // board snaps back; the picker completes the move
    }
    return commit(from, to);
  };

  const handleSquareClick = ({ square }: SquareHandlerArgs) => {
    if (!interactive && !premoving) return;
    const sq = square as Square;
    if (selected && sq !== selected && targets.some((m) => m.to === sq)) {
      attempt(selected, sq);
      return;
    }
    if (premoving && premove) onPremove?.(null); // a click anywhere else cancels it
    if (stillMine(sq)) {
      setSelection(sq === selected ? null : { fen, square: sq, early: premoving });
    } else {
      setSelection(null);
    }
  };

  const handleDrop = ({ sourceSquare, targetSquare }: PieceDropHandlerArgs): boolean => {
    if (!targetSquare || sourceSquare === targetSquare) return false;
    return attempt(sourceSquare as Square, targetSquare as Square);
  };

  const canDrag = ({ piece, square }: PieceHandlerArgs) => {
    if (!square) return false;
    const color = piece.pieceType[0] as "w" | "b";
    return canMoveColor(color);
  };

  const squareStyles = useMemo(() => {
    const styles: Record<string, CSSProperties> = {};
    const add = (sq: string, style: CSSProperties) => {
      styles[sq] = { ...styles[sq], ...style };
    };
    if (lastMove) {
      add(lastMove.from, LAST_MOVE_STYLE);
      add(lastMove.to, LAST_MOVE_STYLE);
    }
    const kingSq = checkedKingSquare(game);
    if (kingSq) add(kingSq, CHECK_STYLE);
    if (highlights) {
      for (const [sq, kind] of Object.entries(highlights)) if (kind) add(sq, HIGHLIGHT_STYLES[kind]);
    }
    if (premove) {
      add(premove.from, PREMOVE_STYLE);
      add(premove.to, PREMOVE_STYLE);
    }
    if (selected) {
      add(selected, SELECTED_STYLE);
      for (const m of targets) add(m.to, m.capture ? CAPTURE_STYLE : DOT_STYLE);
    }
    return styles;
  }, [game, lastMove, highlights, selected, targets, premove]);

  const renderSquare = useCallback(
    ({ square, children }: { square: string; children?: ReactNode }) => (
      <div style={{ width: "100%", height: "100%", position: "relative", ...squareStyles[square] }}>
        {children}
        {badge?.square === square && (
          <div className="pointer-events-none absolute right-[3%] top-[3%] z-10 h-[38%] w-[38%]" data-testid={`badge-${square}`}>
            {badge.node}
          </div>
        )}
      </div>
    ),
    [squareStyles, badge],
  );

  return (
    <div
      className={`board-root relative aspect-square w-full select-none overflow-hidden rounded-xl shadow-[0_30px_80px_-20px_rgba(10,20,50,0.9)] ring-1 ring-azure-300/15 ${className ?? ""}`}
      data-testid={`${id}-container`}
      data-fen={fen}
    >
      <Chessboard
        options={{
          id,
          position: fen,
          boardOrientation: orientation,
          onPieceDrop: handleDrop,
          onSquareClick: handleSquareClick,
          canDragPiece: canDrag,
          onSquareRightClick: premoving && premove ? () => onPremove?.(null) : undefined,
          allowDragging: interactive || premoving,
          squareStyles,
          squareRenderer: badge ? renderSquare : undefined,
          arrows: arrows ?? [],
          showNotation,
          animationDurationInMs: 220,
          boardStyle: { borderRadius: 0 },
          lightSquareStyle: { backgroundColor: "#dfe6f2" },
          darkSquareStyle: { backgroundColor: "#6079a6" },
          darkSquareNotationStyle: { color: "#dfe6f2", fontWeight: 600 },
          lightSquareNotationStyle: { color: "#6079a6", fontWeight: 600 },
          dropSquareStyle: { boxShadow: "inset 0 0 0 4px rgba(74, 127, 255, 0.85)" },
        }}
      />
      {pendingPromotion && (
        <PromotionPicker
          color={pieceColorAt(pendingPromotion.from) ?? turn}
          onCancel={() => setPending(null)}
          onSelect={(piece) => {
            setPending(null);
            commit(pendingPromotion.from, pendingPromotion.to, piece);
          }}
        />
      )}
    </div>
  );
}
