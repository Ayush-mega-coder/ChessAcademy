"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { supabase, accountsEnabled, type GameRow, type ProfileRow } from "@/lib/account/supabase";
import { useAccount } from "@/lib/account/account";
import { useProgress } from "@/lib/progress/useProgress";
import { normalizeProgress, type ProgressData } from "@/lib/progress/types";
import { themeScores } from "@/lib/progress/selectors";
import { ACHIEVEMENTS } from "@/lib/progress/achievements";
import { ENDGAMES } from "@/data/endgames";
import { displayElo } from "@/lib/rating/elo";
import { RatingChart } from "@/components/dashboard/RatingChart";
import { AnalyseGameButton } from "@/components/analysis/AnalyseGameButton";
import { historyPgn, historyResult } from "@/lib/account/history";
import { Avatar } from "./Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { Button, LinkButton } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";

type Load = { state: "loading" } | { state: "missing" } | { state: "error" } | { state: "ok"; profile: ProfileRow; games: GameRow[] };

const PAGE = 20;

const RESULT_TONE = { win: "green", draw: "gold", loss: "red" } as const;

export function ProfileView({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const account = useAccount();
  const local = useProgress();
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [more, setMore] = useState<"idle" | "loading" | "error" | "end">("idle");

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    let cancelled = false;
    const timeout = setTimeout(() => !cancelled && setLoad((l) => (l.state === "loading" ? { state: "error" } : l)), 15000);
    (async () => {
      const { data: profile, error } = await sb.from("profiles").select("*").eq("username", username.toLowerCase()).maybeSingle<ProfileRow>();
      if (cancelled) return;
      if (error) return setLoad({ state: "error" });
      if (!profile) return setLoad({ state: "missing" });
      const { data: games } = await sb.from("games").select("*").eq("user_id", profile.id).order("played_at", { ascending: false }).order("id").limit(PAGE);
      if (cancelled) return;
      setLoad({ state: "ok", profile, games: (games as GameRow[]) ?? [] });
      setMore((games?.length ?? 0) < PAGE ? "end" : "idle");
    })();
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [username]);

  if (!accountsEnabled) return <p className="text-fog-300">Profiles aren&apos;t switched on for this site yet.</p>;
  if (load.state === "loading") return <div className="h-64 animate-pulse rounded-2xl bg-ink-700/40" />;
  if (load.state === "missing") return <p className="text-fog-300">No player called @{username}. <Link href="/leaderboard" className="text-azure-300">See the leaderboard</Link></p>;
  if (load.state === "error") return <p className="text-danger">Couldn&apos;t load this profile. Please try again.</p>;

  const { profile, games } = load;
  const loadMore = async () => {
    const sb = supabase();
    if (!sb) return;
    setMore("loading");
    const from = games.length;
    const { data, error } = await sb.from("games").select("*").eq("user_id", profile.id).order("played_at", { ascending: false }).order("id").range(from, from + PAGE - 1);
    if (error) return setMore("error");
    const next = data as GameRow[];
    // A game finished meanwhile shifts the list, so skip any already shown.
    setLoad((l) => (l.state === "ok" && l.profile.id === profile.id ? { ...l, games: [...l.games, ...next.filter((n) => !l.games.some((g) => g.id === n.id))] } : l));
    setMore(next.length < PAGE ? "end" : "idle");
  };
  const isMe = account.userId === profile.id;
  // On your own profile, show the live copy so it updates as you train.
  const progress: ProgressData = isMe && local.hydrated ? local.progress : normalizeProgress(profile.progress);
  const name = profile.display_name || profile.username;
  const solved = Object.values(progress.puzzles).filter((p) => p.solved).length;
  const endgamesDone = ENDGAMES.filter((e) => progress.endgames[e.id]?.completed).length;
  const { gamesPlayed, gamesWon, gamesDrawn } = progress.stats;
  const scores = themeScores(progress);
  const weakest = scores.filter((t) => t.rate < 70).slice(0, 3);
  const strongest = [...scores].reverse().filter((t) => t.rate >= 70).slice(0, 3);
  const joined = new Date(profile.created_at).toLocaleDateString("en", { month: "long", year: "numeric" });

  const stats = [
    { label: "Chess Elo", value: displayElo(progress).value, icon: "crown" },
    { label: "Puzzle Rush best", value: Math.max(0, ...Object.values(progress.rush.best).map((v) => v ?? 0)), icon: "bolt" },
    { label: "Puzzles solved", value: solved, icon: "puzzle" },
    { label: "Best streak", value: `${progress.stats.bestStreak}d`, icon: "flame" },
    { label: "Games played", value: `${gamesWon}W ${gamesDrawn}D ${gamesPlayed - gamesWon - gamesDrawn}L`, icon: "knight" },
    { label: "Endgames", value: `${endgamesDone}/${ENDGAMES.length}`, icon: "trophy" },
  ];

  return (
    <div className="space-y-6" data-testid="profile">
      <header className="glass flex flex-wrap items-center gap-5 rounded-3xl p-5 sm:p-6">
        <Avatar url={profile.avatar_url} name={name} size={80} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-3xl font-semibold text-fog-50">{name}</h1>
          <p className="text-sm text-fog-400">@{profile.username} · joined {joined}</p>
          {profile.bio && <p className="mt-2 max-w-xl text-sm text-fog-200">{profile.bio}</p>}
        </div>
        {isMe && (
          <LinkButton href="/settings" variant="secondary" size="sm">
            Edit profile
          </LinkButton>
        )}
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] text-fog-400">{s.label}</p>
              <Icon name={s.icon} className="h-4 w-4 text-azure-300" />
            </div>
            <p className="mt-2 font-display text-xl font-semibold tabular-nums text-fog-50">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="glass rounded-2xl p-5">
          <h2 className="font-display text-xl font-semibold text-fog-50">Rating history</h2>
          <div className="mt-4">
            <RatingChart history={progress.ratingHistory} />
          </div>
        </section>
        <section className="glass rounded-2xl p-5">
          <h2 className="font-display text-xl font-semibold text-fog-50">Tactics</h2>
          {scores.length === 0 ? (
            <p className="mt-3 text-sm text-fog-400">Not enough themed puzzles yet.</p>
          ) : (
            <div className="mt-3 space-y-4">
              {[
                { title: "Strong", list: strongest, tone: "text-success" },
                { title: "Needs work", list: weakest, tone: "text-danger" },
              ].map((g) =>
                g.list.length ? (
                  <div key={g.title}>
                    <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${g.tone}`}>{g.title}</p>
                    <ul className="mt-2 space-y-2">
                      {g.list.map((t) => (
                        <li key={t.key}>
                          <div className="mb-1 flex justify-between text-sm">
                            <span className="text-fog-100">{t.label}</span>
                            <span className="tabular-nums text-fog-400">{t.rate}%</span>
                          </div>
                          <ProgressBar value={t.rate} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null,
              )}
            </div>
          )}
        </section>
      </div>

      <section className="glass rounded-2xl p-5" data-testid="game-history">
        <h2 className="font-display text-xl font-semibold text-fog-50">Game history</h2>
        {games.length === 0 ? (
          <p className="mt-3 text-sm text-fog-400">
            No games yet.{isMe && <> <Link href="/play" className="text-azure-300">Play the computer →</Link></>}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-white/5">
            {games.map((g) => (
              <li key={g.id} className="flex items-center gap-2">
                <Link href={`/replay?id=${g.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-3 text-sm hover:bg-white/[0.02]">
                  <span className={`h-3 w-3 shrink-0 rounded-full ring-1 ring-white/30 ${g.user_color === "w" ? "bg-white" : "bg-ink-950"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-fog-100">vs {g.opponent}</span>
                    <span className="text-xs text-fog-500">
                      {new Date(g.played_at).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })} · {g.move_count} moves
                    </span>
                  </span>
                  <Badge tone={RESULT_TONE[g.result]}>{g.result === "win" ? "Won" : g.result === "draw" ? "Draw" : "Lost"}</Badge>
                </Link>
                <AnalyseGameButton
                  size="sm"
                  variant="secondary"
                  label="Analyse"
                  color={g.user_color}
                  pgn={historyPgn(g, { white: g.user_color === "w" ? name : g.opponent, black: g.user_color === "b" ? name : g.opponent, result: historyResult(g) })}
                />
              </li>
            ))}
          </ul>
        )}
        {games.length > 0 && more !== "end" && (
          <Button variant="ghost" size="sm" className="mt-3" onClick={() => void loadMore()} disabled={more === "loading"} data-testid="more-games">
            {more === "loading" ? "Loading…" : more === "error" ? "Couldn't load. Try again" : "Show more games"}
          </Button>
        )}
      </section>

      <section className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-fog-50">Achievements</h2>
          <span className="text-sm text-fog-400">
            {Object.keys(progress.achievements).length}/{ACHIEVEMENTS.length}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {ACHIEVEMENTS.filter((a) => progress.achievements[a.id]).map((a) => (
            <span key={a.id} className="inline-flex items-center gap-2 rounded-xl bg-azure-500/15 px-3 py-2 text-sm text-fog-100 ring-1 ring-azure-400/30" title={a.description}>
              <Icon name={a.icon} className="h-4 w-4 text-azure-200" /> {a.title}
            </span>
          ))}
          {Object.keys(progress.achievements).length === 0 && <p className="text-sm text-fog-400">None yet.</p>}
        </div>
      </section>
    </div>
  );
}
