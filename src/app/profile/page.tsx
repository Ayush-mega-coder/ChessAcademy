import { MyProfileRedirect } from "@/components/account/MyProfileRedirect";

export const metadata = { title: "My profile", robots: { index: false, follow: true } };

export default function MyProfilePage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24">
      <MyProfileRedirect />
    </div>
  );
}
