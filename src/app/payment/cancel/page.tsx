import Link from "next/link";
import { ClipboardList, CreditCard, Home } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <CreditCard className="h-8 w-8" aria-hidden />
      </span>
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-ink">Payment cancelled</h1>
      <p className="mx-auto mt-2 max-w-md text-ink-soft">
        No worries — nothing was charged. Your completed repair is saved, and you can
        pay for it whenever you&apos;re ready.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/dashboard/customer/bookings" className="btn btn-primary px-6 py-3 text-base">
          <ClipboardList className="h-4 w-4" aria-hidden />
          Try Again — My Bookings
        </Link>
        <Link href="/" className="btn btn-outline px-6 py-3 text-base">
          <Home className="h-4 w-4" aria-hidden />
          Back to Home
        </Link>
      </div>
    </main>
  );
}
