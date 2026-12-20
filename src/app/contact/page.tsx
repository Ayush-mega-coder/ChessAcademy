import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { FeedbackBox } from "@/components/feedback/FeedbackBox";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact 64 Squares with questions, ideas or bug reports.",
};

// Optional: set NEXT_PUBLIC_CONTACT_EMAIL (e.g. on Vercel) to show an email address here.
const EMAIL = (process.env.NEXT_PUBLIC_CONTACT_EMAIL || "").trim();

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Contact" title="Get in touch" description="Questions, ideas or something broken? We read every message." />
      <Prose>
        <h2>Send a message</h2>
        <p>
          Use the form below. If you would like a reply, add your email or a social handle in the contact field.
        </p>
        {EMAIL && (
          <p>
            You can also email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </p>
        )}
      </Prose>
      <FeedbackBox className="mt-6 max-w-3xl" />
    </div>
  );
}
