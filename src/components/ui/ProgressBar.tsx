export function ProgressBar({ value, label, className = "" }: { value: number; label?: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={className}>
      {label && (
        <div className="mb-1.5 flex justify-between text-xs text-fog-400">
          <span>{label}</span>
          <span className="tabular-nums text-fog-300">{pct}%</span>
        </div>
      )}
      <div
        className="h-2 overflow-hidden rounded-full bg-ink-600/70"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-azure-600 to-azure-300 transition-[width] duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
