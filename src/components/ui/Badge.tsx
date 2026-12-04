import type { ReactNode } from "react";

type Tone = "blue" | "green" | "gold" | "red" | "neutral";

const tones: Record<Tone, string> = {
  blue: "bg-azure-500/15 text-azure-300 ring-azure-400/25",
  green: "bg-success/15 text-success ring-success/25",
  gold: "bg-gold/15 text-gold ring-gold/25",
  red: "bg-danger/15 text-danger ring-danger/25",
  neutral: "bg-white/5 text-fog-300 ring-white/10",
};

export function Badge({ tone = "neutral", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function difficultyTone(d: string): Tone {
  if (d === "Beginner") return "green";
  if (d === "Intermediate") return "blue";
  return "gold";
}
