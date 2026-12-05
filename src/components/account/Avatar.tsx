/* eslint-disable @next/next/no-img-element -- avatars come from Google and other providers */
export function Avatar({ url, name, size = 40, className = "" }: { url?: string | null; name: string; size?: number; className?: string }) {
  const initials = name
    .split(/[\s_]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return url ? (
    <img src={url} alt="" width={size} height={size} referrerPolicy="no-referrer" className={`shrink-0 rounded-full object-cover ring-1 ring-white/20 ${className}`} style={{ width: size, height: size }} />
  ) : (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-azure-500 to-azure-700 font-semibold text-white ring-1 ring-white/20 ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials || "?"}
    </span>
  );
}
