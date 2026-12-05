"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { accountActions, retryProfile, useAccount } from "@/lib/account/account";
import { validateUsername } from "@/lib/account/supabase";
import { Button } from "@/components/ui/Button";
import { Avatar } from "./Avatar";

export function SettingsForm() {
  const account = useAccount();
  if (account.status === "disabled") return <p className="text-fog-300">Accounts aren&apos;t switched on for this site yet.</p>;
  if (account.status === "loading") return <div className="h-64 animate-pulse rounded-2xl bg-ink-700/40" />;
  if (account.status === "signed-out")
    return (
      <p className="text-fog-300">
        <Link href="/login?next=/settings" className="text-azure-300">Sign in</Link> to edit your profile.
      </p>
    );
  if (!account.profile)
    return (
      <div className="space-y-3 rounded-2xl bg-danger/10 p-5 ring-1 ring-danger/30" data-testid="profile-error">
        <p className="text-danger">Your profile couldn&apos;t be loaded.</p>
        {account.error && <p className="font-mono text-xs text-fog-300">{account.error}</p>}
        <div className="flex gap-2">
          <Button size="sm" onClick={() => void retryProfile()}>Try again</Button>
          <Button size="sm" variant="secondary" onClick={() => void accountActions.signOut()}>Sign out</Button>
        </div>
      </div>
    );
  return <Form key={account.profile.id} />;
}

function Form() {
  const account = useAccount();
  const router = useRouter();
  const p = account.profile!;
  const [username, setUsername] = useState(p.username);
  const [displayName, setDisplayName] = useState(p.display_name ?? "");
  const [bio, setBio] = useState(p.bio ?? "");
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = username.trim().toLowerCase();
    const invalid = validateUsername(name);
    if (invalid) return setMsg({ tone: "err", text: invalid });
    setBusy(true);
    const { error } = await accountActions.updateProfile({ username: name, display_name: displayName.trim() || null, bio: bio.trim() || null });
    setBusy(false);
    setMsg(error ? { tone: "err", text: error } : { tone: "ok", text: "Saved." });
  };

  const remove = async () => {
    setBusy(true);
    const { error } = await accountActions.deleteAccount();
    setBusy(false);
    if (error) setMsg({ tone: "err", text: error });
    else router.replace("/");
  };

  const input = "h-11 w-full rounded-xl bg-ink-900/80 px-4 text-sm text-fog-100 ring-1 ring-white/10 focus:outline-none focus:ring-azure-400";

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="glass space-y-4 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <Avatar url={p.avatar_url} name={displayName || username} size={56} />
          <p className="text-sm text-fog-400">Signed in as {account.email ?? "—"}</p>
        </div>
        <label className="block">
          <span className="text-sm text-fog-300">Username</span>
          <input className={`${input} mt-1`} value={username} onChange={(e) => setUsername(e.target.value)} maxLength={20} autoCapitalize="none" spellCheck={false} />
          <span className="mt-1 block text-xs text-fog-500">Your profile: /u/{username.trim().toLowerCase() || "…"}</span>
        </label>
        <label className="block">
          <span className="text-sm text-fog-300">Display name</span>
          <input className={`${input} mt-1`} value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={40} />
        </label>
        <label className="block">
          <span className="text-sm text-fog-300">Bio</span>
          <textarea className={`${input} mt-1 h-24 py-3`} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={200} placeholder="Favourite opening, goals, club…" />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy}>Save</Button>
          <Link href={`/u/${p.username}`} className="text-sm text-azure-300">View profile</Link>
          {msg && <span className={`text-sm ${msg.tone === "ok" ? "text-success" : "text-danger"}`} role="status">{msg.text}</span>}
        </div>
      </form>

      <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-6">
        <div>
          <p className="font-semibold text-fog-50">Sign out</p>
          <p className="text-sm text-fog-400">Your progress stays in your account.</p>
        </div>
        <Button variant="secondary" onClick={() => accountActions.signOut().then(() => router.replace("/"))} data-testid="sign-out">
          Sign out
        </Button>
      </div>

      <div className="rounded-2xl bg-danger/5 p-6 ring-1 ring-danger/25">
        <p className="font-semibold text-danger">Delete account</p>
        <p className="mt-1 text-sm text-fog-300">This permanently deletes your profile, progress and game history. Type <strong>{p.username}</strong> to confirm.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input className={`${input} max-w-xs`} value={confirmDelete} onChange={(e) => setConfirmDelete(e.target.value)} aria-label="Type your username to confirm" />
          <Button variant="danger" disabled={busy || confirmDelete !== p.username} onClick={remove}>
            Delete forever
          </Button>
        </div>
      </div>
    </div>
  );
}
