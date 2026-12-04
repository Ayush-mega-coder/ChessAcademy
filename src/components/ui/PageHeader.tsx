import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6 animate-fade-up">
      <div className="max-w-3xl">
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-azure-400">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-semibold tracking-tight text-fog-50 sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 text-fog-300">{description}</p>}
      </div>
      {children}
    </div>
  );
}
