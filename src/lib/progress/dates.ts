/** Local-calendar date key "YYYY-MM-DD". */
export function todayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toUtcMs(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(key: string, days: number): string {
  const date = new Date(toUtcMs(key) + days * 86_400_000);
  return date.toISOString().slice(0, 10);
}

/** Whole days from a to b (b - a). */
export function diffDays(a: string, b: string): number {
  return Math.round((toUtcMs(b) - toUtcMs(a)) / 86_400_000);
}

/** Days since 1970-01-01 for a date key; used for deterministic daily selection. */
export function dayNumber(key: string): number {
  return Math.floor(toUtcMs(key) / 86_400_000);
}
