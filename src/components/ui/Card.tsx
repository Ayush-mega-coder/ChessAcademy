import type { ComponentProps } from "react";

export function Card({ className = "", ...rest }: ComponentProps<"div">) {
  return <div className={`glass rounded-2xl ${className}`} {...rest} />;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-azure-400">{eyebrow}</p>
      )}
      {title && <h2 className="font-display text-3xl font-semibold tracking-tight text-fog-50 sm:text-4xl">{title}</h2>}
      {description && <p className={`${title ? "mt-4" : ""} text-base leading-relaxed text-fog-300`}>{description}</p>}
    </div>
  );
}
