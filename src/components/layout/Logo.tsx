import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lg-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9dbdff" />
          <stop offset="1" stopColor="#3563e6" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="10" fill="#0f1728" stroke="url(#lg-a)" strokeWidth="1.5" />
      {/* 2x2 board motif */}
      <rect x="8" y="8" width="12" height="12" rx="2" fill="url(#lg-a)" />
      <rect x="20" y="20" width="12" height="12" rx="2" fill="url(#lg-a)" />
      <rect x="20" y="8" width="12" height="12" rx="2" fill="#1a2540" />
      <rect x="8" y="20" width="12" height="12" rx="2" fill="#1a2540" />
      {/* knight-move arc */}
      <path d="M14 26 C14 18, 22 14, 26 14" fill="none" stroke="#f3f6fc" strokeWidth="2" strokeLinecap="round" />
      <circle cx="26" cy="14" r="2.4" fill="#f3f6fc" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="group flex min-w-0 shrink items-center gap-2.5" aria-label="64 Squares Chess Academy — home">
      <LogoMark className="h-9 w-9 transition-transform duration-300 group-hover:rotate-[8deg]" />
      <span className="min-w-0 leading-none">
        <span className="block font-display text-lg font-semibold tracking-tight text-fog-50">64 Squares</span>
        <span className="block truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-azure-400 sm:tracking-[0.28em]">Chess Academy</span>
      </span>
    </Link>
  );
}
