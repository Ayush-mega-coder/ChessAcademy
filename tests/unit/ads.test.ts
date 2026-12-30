import { describe, expect, it } from "vitest";
import { adsTxtLine, showsAd } from "@/lib/ads";

describe("ads", () => {
  it("builds the ads.txt line from the publisher id", () => {
    expect(adsTxtLine("ca-pub-1234567890123456")).toBe("google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0");
    expect(adsTxtLine(null)).toBeNull();
  });

  it("shows ads on reading pages only", () => {
    for (const p of ["/", "/learn", "/openings", "/openings/caro-kann", "/games/x", "/endgames", "/articles", "/articles/x"]) {
      expect(showsAd(p)).toBe(true);
    }
    for (const p of ["/play", "/play/online", "/play/friend", "/puzzles", "/puzzles/rush", "/puzzles/daily", "/board", "/endgames/kp", "/admin", "/login", "/settings", "/dashboard", "/g/abc", "/u/someone", "/leaderboard", "/contact", "/privacy"]) {
      expect(showsAd(p)).toBe(false);
    }
  });
});
