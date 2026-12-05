import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { findTransition, soundForTransition } from "@/lib/sound/moveSound";
import { SOUND_KINDS, renderSamples } from "@/lib/sound/sounds";

const after = (fen: string | undefined, ...moves: string[]) => {
  const g = fen ? new Chess(fen) : new Chess();
  for (const m of moves) g.move(m);
  return g.fen();
};

describe("move sounds", () => {
  const start = new Chess().fen();

  it("plays a move sound for a quiet move, self vs opponent", () => {
    const e4 = after(undefined, "e4");
    expect(soundForTransition(start, e4, true)).toBe("move-self");
    expect(soundForTransition(start, e4, false)).toBe("move-opponent");
  });

  it("detects captures, castling, check, promotion and mate", () => {
    const pre = after(undefined, "e4", "d5");
    expect(soundForTransition(pre, after(pre, "exd5"))).toBe("capture");

    const castlePre = after(undefined, "e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5");
    expect(soundForTransition(castlePre, after(castlePre, "O-O"))).toBe("castle");

    const checkPre = after(undefined, "e4", "f5");
    expect(soundForTransition(checkPre, after(checkPre, "Qh5+"))).toBe("check");

    const promoPre = "8/P7/8/7k/8/8/7r/K7 w - - 0 1";
    expect(soundForTransition(promoPre, after(promoPre, "a8=Q"))).toBe("promote");

    const matePre = after(undefined, "f3", "e5", "g4");
    expect(soundForTransition(matePre, after(matePre, "Qh4#"))).toBe("checkmate");

    const stalePre = "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1";
    expect(soundForTransition(stalePre, after(stalePre, "Kh6"))).toBe("game-end");
  });

  it("plays a sound when stepping back one move, and stays silent on jumps", () => {
    const e4 = after(undefined, "e4");
    expect(findTransition(e4, start)?.backwards).toBe(true);
    expect(soundForTransition(e4, start)).toBe("move-self");
    expect(soundForTransition(start, after(undefined, "e4", "e5"))).toBeNull();
    expect(soundForTransition(start, start)).toBeNull();
  });

  it("renders every sound to finite, audible samples", () => {
    for (const kind of SOUND_KINDS) {
      const s = renderSamples(kind, 44100);
      expect(s.length).toBeGreaterThan(1000);
      let peak = 0;
      for (const v of s) {
        expect(Number.isFinite(v)).toBe(true);
        peak = Math.max(peak, Math.abs(v));
      }
      expect(peak).toBeGreaterThan(0.05);
      expect(peak).toBeLessThanOrEqual(1);
    }
  });
});
