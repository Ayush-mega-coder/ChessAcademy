"use client";

import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { parseGame } from "@/lib/analysis/pgn";
import { savePendingGame } from "@/lib/analysis/session";

type Props = Pick<ComponentProps<typeof Button>, "variant" | "size" | "className"> & {
  pgn: string;
  /** The side to show at the bottom of the board. */
  color: "w" | "b";
  label?: string;
};

/** Opens a finished game on the analysis board and starts its report. Hidden when no move was played. */
export function AnalyseGameButton({ pgn, color, label = "Analyse game", ...button }: Props) {
  const router = useRouter();
  let game;
  try {
    game = parseGame(pgn);
  } catch {
    return null;
  }
  if (!game.sans.length) return null;
  return (
    <Button
      {...button}
      onClick={() => {
        savePendingGame({ ...game, locked: true, orientation: color === "w" ? "white" : "black", analyse: true });
        router.push("/board");
      }}
      data-testid="analyse-game"
    >
      <Icon name="target" className="h-4 w-4" /> {label}
    </Button>
  );
}
