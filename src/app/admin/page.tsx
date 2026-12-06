import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <AdminDashboard />
    </div>
  );
}
