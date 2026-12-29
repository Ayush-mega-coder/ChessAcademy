/** One of the visitor's own messages, as shown on /feedback. */
export interface MyFeedback {
  id: number;
  created_at: string;
  kind: string;
  message: string;
  reply: string | null;
  done: boolean;
  answered_at: string | null;
  seen_at: string | null;
}

export const MAX_REPLY = 2000;

/** True for a key made by this site's own browser code (a random UUID). */
export const isGuestKey = (key: unknown): key is string => typeof key === "string" && /^[0-9a-f-]{36}$/i.test(key);

/** Answered, and the person hasn't looked since. */
export function isUnread(f: Pick<MyFeedback, "answered_at" | "seen_at">): boolean {
  return Boolean(f.answered_at) && (!f.seen_at || Date.parse(f.seen_at) < Date.parse(f.answered_at!));
}

export interface Answer {
  id: number;
  reply: string | null;
  done: boolean;
}

/** Validates what /admin sends; a string is the reason it was refused. */
export function cleanAnswer(body: unknown): Answer | string {
  const b = body as Record<string, unknown> | null;
  if (!b || typeof b !== "object" || !Number.isSafeInteger(b.id) || typeof b.done !== "boolean") return "Bad request.";
  const reply = typeof b.reply === "string" ? b.reply.trim() : "";
  if (reply.length > MAX_REPLY) return `Please keep it under ${MAX_REPLY} characters.`;
  return { id: b.id as number, reply: reply || null, done: b.done };
}

/** A mail link with the answer filled in, or null when the address doesn't look like an email. */
export function replyMailto(to: string | null | undefined, message: string, reply: string, done: boolean): string | null {
  const address = to?.trim() ?? "";
  if (!/^[^\s@?&,;:<>"]+@[^\s@?&,;:<>"]+\.[^\s@?&,;:<>"]+$/.test(address)) return null;
  const text = reply.trim() || (done ? "Your suggestion is now done. Thank you for sending it!" : "");
  const quoted = message.length > 500 ? `${message.slice(0, 500)}…` : message;
  const body = `${text}\n\n64 Squares\n\nYou wrote:\n${quoted}`;
  return `mailto:${encodeURIComponent(address).replace("%40", "@")}?subject=${encodeURIComponent("Your message to 64 Squares")}&body=${encodeURIComponent(body)}`;
}
