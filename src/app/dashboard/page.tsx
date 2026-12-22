import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Dashboard", description: "Your rating, streak, achievements and course progress.", robots: { index: false, follow: true } };

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="Dashboard" title="Your training at a glance" description="Rating, streak, course progress and achievements — updated as you train." />
      <div className="mt-8">
        <Dashboard />
      </div>
    </div>
  );
}
