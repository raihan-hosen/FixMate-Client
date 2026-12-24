import { Wrench } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-50 px-6 text-center">
      <Wrench className="h-12 w-12 text-neutral-800" aria-hidden />
      <h1 className="text-4xl font-bold tracking-tight text-neutral-900">FixMate</h1>
      <p className="max-w-md text-neutral-600">
        Trusted home services, booked simply. This is a placeholder — the full
        experience is coming soon.
      </p>
    </main>
  );
}
