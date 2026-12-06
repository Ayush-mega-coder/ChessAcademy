import { PageHeader } from "@/components/ui/PageHeader";
import { SettingsForm } from "@/components/account/SettingsForm";
import { LinkedAccounts } from "@/components/rating/LinkedAccounts";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <PageHeader eyebrow="Account" title="Settings" />
      <div className="mt-8 space-y-6">
        <LinkedAccounts />
        <SettingsForm />
      </div>
    </div>
  );
}
