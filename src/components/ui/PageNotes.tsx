import type { ReactNode } from "react";

/** Reading text under an interactive tool: what it does and how to use it well. */
export function PageNotes({ children }: { children: ReactNode }) {
  return (
    <section className="mt-14 max-w-3xl leading-relaxed text-fog-300 [&_a]:text-azure-300 [&_a:hover]:text-azure-200 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-fog-50 [&_h2:first-child]:mt-0 [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
      {children}
    </section>
  );
}
