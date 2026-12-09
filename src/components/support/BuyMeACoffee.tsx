import { BMC_URL } from "@/lib/support";

export function CoffeeIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z" />
      <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 3c-.6.8-.6 1.7 0 2.5M12 3c-.6.8-.6 1.7 0 2.5" />
      <path d="M3 21h14" />
    </svg>
  );
}

type Variant = "button" | "compact" | "link";

/** "Buy me a coffee" link to the site's Buy Me a Coffee page. Renders nothing until a username is configured. */
export function BuyMeACoffee({ variant = "button", className = "", onClick }: { variant?: Variant; className?: string; onClick?: () => void }) {
  if (!BMC_URL) return null;
  const common = { href: BMC_URL, target: "_blank", rel: "noopener noreferrer", onClick, "data-testid": `bmc-${variant}` };

  if (variant === "compact") {
    return (
      <a
        {...common}
        aria-label="Buy me a coffee"
        title="Buy me a coffee"
        className={`flex shrink-0 items-center justify-center rounded-lg p-2 text-[#FFDD00] transition hover:bg-white/5 ${className}`}
      >
        <CoffeeIcon className="h-5 w-5" />
      </a>
    );
  }

  if (variant === "link") {
    return (
      <a {...common} className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-fog-200 hover:bg-white/5 ${className}`}>
        <CoffeeIcon className="h-4 w-4 text-[#FFDD00]" /> Buy me a coffee
      </a>
    );
  }

  return (
    <a
      {...common}
      className={`inline-flex items-center gap-2 rounded-xl bg-[#FFDD00] px-4 py-2.5 text-sm font-semibold text-ink-950 shadow-sm transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDD00] ${className}`}
    >
      <CoffeeIcon className="h-4 w-4" /> Buy me a coffee
    </a>
  );
}
