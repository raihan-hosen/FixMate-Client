"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ClipboardList, LoaderCircle, TriangleAlert } from "lucide-react";
import { authFetch, type DashboardPayment } from "@/lib/dashboard-api";

type VerifyState =
  | { kind: "loading" }
  | { kind: "success"; payment: DashboardPayment }
  | { kind: "pending" }
  | { kind: "error"; message: string };

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [state, setState] = useState<VerifyState>({ kind: "loading" });

  useEffect(() => {
    if (!sessionId) {
      setState({ kind: "error", message: "No payment session was provided. If you just paid, check My Bookings in a moment." });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await authFetch(`/payments/verify?session_id=${encodeURIComponent(sessionId)}`);
        const json = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          message?: string;
          data?: { paid?: boolean; payment?: DashboardPayment };
        };
        if (cancelled) return;
        if (!res.ok || !json.success) {
          setState({ kind: "error", message: json.message ?? "We couldn't verify this payment yet." });
        } else if (json.data?.paid && json.data.payment) {
          setState({ kind: "success", payment: json.data.payment });
        } else {
          setState({ kind: "pending" });
        }
      } catch {
        if (!cancelled) setState({ kind: "error", message: "We couldn't verify this payment. It may still be processing — check My Bookings shortly." });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      {state.kind === "loading" && (
        <>
          <LoaderCircle className="h-12 w-12 animate-spin text-primary" aria-hidden />
          <h1 className="mt-5 text-2xl font-extrabold text-ink">Verifying your payment...</h1>
          <p className="mt-2 text-ink-soft">One moment while we confirm with Stripe.</p>
        </>
      )}

      {state.kind === "success" && (
        <>
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700">
            <CheckCircle2 className="h-9 w-9" aria-hidden />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-ink">Payment successful</h1>
          <p className="mt-2 text-ink-soft">Thank you — your repair is fully paid for.</p>

          <dl className="card mt-8 w-full space-y-3 p-6 text-left">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-sm text-ink-soft">Service</dt>
              <dd className="font-semibold text-ink">{state.payment.serviceTitle}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-sm text-ink-soft">Amount paid</dt>
              <dd className="text-lg font-extrabold text-ink">${state.payment.amount.toFixed(2)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-sm text-ink-soft">Transaction ID</dt>
              <dd className="max-w-56 truncate font-mono text-xs text-ink-soft" title={state.payment.transactionId}>
                {state.payment.transactionId}
              </dd>
            </div>
          </dl>

          <Link href="/dashboard/customer/bookings" className="btn btn-primary mt-8 px-6 py-3 text-base">
            <ClipboardList className="h-4 w-4" aria-hidden />
            View My Bookings
          </Link>
        </>
      )}

      {state.kind === "pending" && (
        <>
          <TriangleAlert className="h-12 w-12 text-amber-500" aria-hidden />
          <h1 className="mt-5 text-2xl font-extrabold text-ink">Payment still processing</h1>
          <p className="mt-2 max-w-md text-ink-soft">
            Stripe hasn&apos;t confirmed this payment yet. It usually only takes a moment — your booking page will update automatically.
          </p>
          <Link href="/dashboard/customer/bookings" className="btn btn-primary mt-6 px-6 py-3 text-base">
            <ClipboardList className="h-4 w-4" aria-hidden />
            View My Bookings
          </Link>
        </>
      )}

      {state.kind === "error" && (
        <>
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-danger">
            <TriangleAlert className="h-8 w-8" aria-hidden />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-ink">We couldn&apos;t verify that payment</h1>
          <p className="mx-auto mt-2 max-w-md text-ink-soft">{state.message}</p>
          <Link href="/dashboard/customer/bookings" className="btn btn-primary mt-6 px-6 py-3 text-base">
            <ClipboardList className="h-4 w-4" aria-hidden />
            View My Bookings
          </Link>
        </>
      )}
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center" role="status" aria-label="Loading">
          <LoaderCircle className="h-10 w-10 animate-spin text-primary" aria-hidden />
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
