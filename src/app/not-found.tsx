import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-32 text-center">
      <p className="font-display text-7xl font-bold text-azure-400/40">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold text-fog-50">This square is empty</h1>
      <p className="mt-3 text-fog-300">The page you&apos;re looking for doesn&apos;t exist.</p>
      <LinkButton href="/" className="mt-8">Back to the academy</LinkButton>
    </div>
  );
}
