import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isStraySignIn, readReturnTo, safePath, saveReturnTo } from "@/lib/account/returnTo";

describe("going back after sign-in", () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v) } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("remembers the page for an hour", () => {
    expect(readReturnTo()).toBeNull();
    saveReturnTo("/board", 1000);
    expect(readReturnTo(2000)).toBe("/board");
    expect(readReturnTo(1000 + 61 * 60_000)).toBeNull();
  });
  it("only goes to pages of this site", () => {
    expect(safePath("/g/abc?x=1")).toBe("/g/abc?x=1");
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "board", "", null]) expect(safePath(bad)).toBeNull();
  });
  it("spots a sign-in that came back to another page", () => {
    expect(isStraySignIn("/", "?code=abc")).toBe(true);
    expect(isStraySignIn("/", "")).toBe(false);
    expect(isStraySignIn("/auth/callback", "?code=abc")).toBe(false);
  });
});
