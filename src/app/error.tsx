"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-surface px-6 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-light text-accent-dark">
        <TriangleAlert className="h-8 w-8" aria-hidden />
      </span>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        Something broke
      </h1>
      <p className="max-w-md text-ink-soft">
        An unexpected error occurred. You can try again, or head back home and
        start from there.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          <RotateCcw className="h-4 w-4" aria-hidden />
          Try Again
        </button>
        <Link href="/" className="btn btn-outline">
          <Home className="h-4 w-4" aria-hidden />
          Back to Home
        </Link>
      </div>
    </main>
  );
}
