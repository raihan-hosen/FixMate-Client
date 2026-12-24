import Link from "next/link";
import { Hammer, Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-surface px-6 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary">
        <SearchX className="h-8 w-8" aria-hidden />
      </span>
      <p className="text-sm font-bold tracking-wide text-primary">404</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        This page needs repairs
      </h1>
      <p className="max-w-md text-ink-soft">
        We couldn&apos;t find the page you&apos;re looking for — it may have been
        moved, removed, or never existed. Let&apos;s get you back to solid ground.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          <Home className="h-4 w-4" aria-hidden />
          Back to Home
        </Link>
        <Link href="/services" className="btn btn-outline">
          <Hammer className="h-4 w-4" aria-hidden />
          Browse Services
        </Link>
      </div>
    </main>
  );
}
