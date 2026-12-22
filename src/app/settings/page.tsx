import { PageHeader } from "@/components/ui/PageHeader";
import { SettingsForm } from "@/components/account/SettingsForm";

export const metadata = { title: "Settings", robots: { index: false, follow: true } };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <PageHeader eyebrow="Account" title="Settings" />
      <div className="mt-8 space-y-6">
        <SettingsForm />
      </div>
    </div>
  );
}
