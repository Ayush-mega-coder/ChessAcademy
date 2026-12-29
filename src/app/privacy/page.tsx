import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What information 64 Squares collects, how it is used, and the cookies used for advertising.",
};

const UPDATED = "22 December 2026";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Legal" title="Privacy Policy" description={`Last updated ${UPDATED}.`} />
      <Prose>
        <p className="!mt-0">
          This policy explains what information 64 Squares (64squares.online, &ldquo;we&rdquo;) collects when you use
          the site, why, and the choices you have.
        </p>

        <h2>Information you give us</h2>
        <ul>
          <li>
            <strong>Account.</strong> If you sign in with Google, we receive your name, email address and profile
            picture from Google. We create a profile with a username, display name and picture, and save your
            ratings, puzzle scores and the games you play on the site. Your username, display name, picture, ratings
            and games can appear on your public profile and on the leaderboard.
          </li>
          <li>
            <strong>Games you analyse.</strong> Games you paste in for analysis are processed in your browser to produce the report. We keep
            only a fingerprint of the moves to count analyses. If you sign in and save a game, we store it with
            your account and don&apos;t show it to other players. You can delete it at any time.
          </li>
          <li>
            <strong>Game reports.</strong> When you run a report on your last 10 or 20 games, we record the Chess.com or
            Lichess username you entered, the number of games and the time, linked to your account. The report itself
            stays in your browser.
          </li>
          <li>
            <strong>Feedback.</strong> Messages sent through the feedback or contact form, along with any contact
            details you choose to add, and our replies. If you aren&apos;t signed in, a random key in your browser lets
            us show you the reply.
          </li>
        </ul>

        <h2>Information collected automatically</h2>
        <ul>
          <li>
            <strong>Visit statistics.</strong> To count visits and time spent, we record the pages you open, your device
            type (phone, tablet or desktop) and the website that sent you, under a random visitor ID stored in your
            browser. We do not store IP addresses for this.
          </li>
          <li>
            <strong>Local storage.</strong> Your progress, settings (such as sound) and the visitor ID are kept in your
            browser&apos;s local storage so the site works without an account.
          </li>
        </ul>

        <h2>Advertising and cookies</h2>
        <p>
          We use Google AdSense to show ads, which helps keep the site free. Google and its partners use cookies to
          serve ads based on your previous visits to this and other websites.
        </p>
        <ul>
          <li>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your
            visits to this site and/or other sites on the Internet.
          </li>
          <li>
            You can opt out of personalised advertising in{" "}
            <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Google Ads Settings</a>, or
            opt out of some third-party vendors&apos; cookies at{" "}
            <a href="https://www.aboutads.info/choices" rel="noopener noreferrer" target="_blank">aboutads.info</a>.
          </li>
          <li>
            Learn how Google uses information from sites that use its services at{" "}
            <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">
              policies.google.com/technologies/partner-sites
            </a>.
          </li>
          <li>
            Visitors in the European Economic Area, the UK and Switzerland are asked for consent before personalised ads
            are shown.
          </li>
        </ul>

        <h2>How we use information</h2>
        <ul>
          <li>To run your account, save your progress and show profiles and leaderboards.</li>
          <li>To understand how the site is used and improve it.</li>
          <li>To reply to your feedback.</li>
          <li>To show ads that keep the site free.</li>
        </ul>
        <p>We do not sell your personal information.</p>

        <h2>Services we rely on</h2>
        <ul>
          <li>Supabase — accounts and database.</li>
          <li>Vercel — website hosting.</li>
          <li>Google — sign-in and advertising (AdSense).</li>
          <li>Buy Me a Coffee — if you choose to support the site, that payment happens on their website under their policy.</li>
        </ul>

        <h2>Your choices</h2>
        <ul>
          <li>You can use most of the site without an account.</li>
          <li>You can clear your browser&apos;s storage and cookies at any time.</li>
          <li>
            To have your account and its data deleted, or to ask what we hold about you, write to us through the{" "}
            <Link href="/contact">contact page</Link>.
          </li>
        </ul>

        <h2>Children</h2>
        <p>
          The site is not directed at children under 13, and we do not knowingly collect personal information from them.
        </p>

        <h2>Changes</h2>
        <p>If this policy changes, we will update the date at the top of this page.</p>

        <h2>Contact</h2>
        <p>
          Questions about this policy? Use the <Link href="/contact">contact page</Link>.
        </p>
      </Prose>
    </div>
  );
}
