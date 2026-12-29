import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/layout/Logo";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BottomNav } from "@/components/layout/BottomNav";
import { VisitTracker } from "@/components/layout/VisitTracker";
import { ReplyNotice } from "@/components/feedback/ReplyNotice";
import { InAppBrowserNotice } from "@/components/layout/InAppBrowserNotice";
import { SignInReturn } from "@/components/account/SignInReturn";
import { VISIT_SCRIPT_URL } from "@/lib/stats/visitScript";
import { AdScript } from "@/components/ads/AdScript";
import { AdSlot } from "@/components/ads/AdSlot";
import { ADSENSE_CLIENT } from "@/lib/ads";
import { OPEN_GRAPH, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Fraunces({ variable: "--font-display-serif", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  // Absolute links for share previews (WhatsApp, etc.).
  metadataBase: new URL(SITE_URL),
  title: {
    default: "64 Squares — Improve Your Chess, One Move at a Time",
    template: "%s · 64 Squares",
  },
  description:
    "Free chess training: analyse your games with Stockfish, solve puzzles, learn openings and practise endgames. No account needed to start.",
  // "./" is the page's own address without its query string, so /report and /report?games=20 count as one page.
  alternates: { canonical: "./" },
  // The picture and text shown when a link is shared. Title and description come from each page.
  openGraph: OPEN_GRAPH,
  twitter: { card: "summary_large_image" },
  applicationName: "64 Squares",
  keywords: ["chess", "chess puzzles", "chess openings", "Caro-Kann", "chess training", "tactics"],
  // Lets AdSense verify the site is yours.
  ...(ADSENSE_CLIENT ? { other: { "google-adsense-account": ADSENSE_CLIENT } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#0b1220",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}>
      <head>
        {/* async: an ordinary inline script would wait for the stylesheets, and miss people who leave at once. */}
        <script async src={VISIT_SCRIPT_URL} />
      </head>
      <body className="flex min-h-full flex-col pb-16 font-sans lg:pb-0">
        {/* The menus read the current URL; Suspense lets pages with runtime URLs (e.g. /u/name) still prerender. */}
        <Suspense
          fallback={
            <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-900/75 backdrop-blur-xl">
              <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
                <Logo />
              </div>
            </header>
          }
        >
          <Navbar />
        </Suspense>
        <SignInReturn />
        <InAppBrowserNotice />
        <Suspense fallback={null}>
          <ReplyNotice />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Suspense fallback={null}>
          <AdScript />
          <AdSlot />
        </Suspense>
        <Footer />
        <Suspense fallback={null}>
          <BottomNav />
        </Suspense>
        <Suspense fallback={null}>
          <VisitTracker />
        </Suspense>
      </body>
    </html>
  );
}
