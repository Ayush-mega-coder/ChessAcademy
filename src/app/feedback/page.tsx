import { MyFeedbackList } from "@/components/feedback/MyFeedbackList";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata = { title: "Your feedback", robots: { index: false, follow: true } };

export default function FeedbackPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <PageHeader eyebrow="Feedback" title="Your feedback" description="The suggestions and bug reports you sent, and our replies." />
      <div className="mt-8">
        <MyFeedbackList />
      </div>
    </div>
  );
}
