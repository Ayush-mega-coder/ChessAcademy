import type { ReactNode } from "react";

/** Simple reading layout for text pages (About, Contact, Privacy). */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="glass mt-8 max-w-3xl rounded-2xl p-6 leading-relaxed text-fog-300 sm:p-8 [&_a]:text-azure-300 [&_a:hover]:text-azure-200 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-fog-50 [&_h2:first-child]:mt-0 [&_li]:mt-2 [&_p]:mt-4 [&_strong]:text-fog-100 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
      {children}
    </div>
  );
}
