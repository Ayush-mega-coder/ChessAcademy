import { describe, expect, it } from "vitest";
import { canonicalHost } from "@/proxy";
import { inAppBrowser } from "@/components/layout/InAppBrowserNotice";

describe("one address for the live site", () => {
  it("uses the Vercel production domain only in production", () => {
    expect(canonicalHost({ VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "chess-academy-self.vercel.app" })).toBe("chess-academy-self.vercel.app");
    expect(canonicalHost({ VERCEL_ENV: "preview", VERCEL_PROJECT_PRODUCTION_URL: "chess-academy-self.vercel.app" })).toBeNull();
    expect(canonicalHost({})).toBeNull();
  });
  it("NEXT_PUBLIC_SITE_URL wins", () => {
    expect(canonicalHost({ NEXT_PUBLIC_SITE_URL: "https://64squares.in/", VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })).toBe("64squares.in");
  });
});

describe("in-app browsers", () => {
  it("spots WhatsApp / Instagram / WebViews, not Chrome or Safari", () => {
    expect(inAppBrowser("Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/AP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36")).toBe("android");
    expect(inAppBrowser("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36 Instagram 350.0")).toBe("android");
    expect(inAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148")).toBe("ios");
    expect(inAppBrowser("Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36")).toBeNull();
    expect(inAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1")).toBeNull();
  });
});
