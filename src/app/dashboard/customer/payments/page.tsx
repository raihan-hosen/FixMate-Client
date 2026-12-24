"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, Wrench } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { fetchMyPayments, formatDate, type DashboardPayment } from "@/lib/dashboard-api";
import { getApiToken } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

async function downloadInvoice(id: string) {
  const token = await getApiToken();
  const res = await fetch(`${API_BASE}/api/payments/invoice/${id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error("Could not download invoice");
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `fixmate-invoice-${id}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<DashboardPayment[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMyPayments()
      .then(setPayments)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load your payments."));
  }, []);

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load your payments</p>
        <p className="mt-1 text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!payments) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading payments" aria-busy="true">
        <div className="h-8 w-52 animate-pulse rounded-lg bg-slate-200" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card h-20 animate-pulse bg-slate-100" />
        ))}
      </div>
    );
  }

  const totalSpent = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Payment History</h1>
      <p className="mt-1.5 text-ink-soft">
        {payments.length > 0
          ? `${payments.length} ${payments.length === 1 ? "payment" : "payments"} · $${totalSpent.toFixed(2)} total`
          : "Every completed payment will appear here."}
      </p>

      {payments.length === 0 ? (
        <div className="card mt-6 px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <CreditCard className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold text-ink">No payments yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
            Once a repair is completed, you&apos;ll pay for it here — only after the job is done.
          </p>
          <Link href="/dashboard/customer/bookings" className="btn btn-primary mt-5">
            View My Bookings
          </Link>
        </div>
      ) : (
        <>
          <div className="card mt-6 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-ink-soft">
                  <th className="px-5 py-3.5 font-semibold">Service</th>
                  <th className="px-5 py-3.5 font-semibold">Technician</th>
                  <th className="px-5 py-3.5 font-semibold">Amount</th>
                  <th className="px-5 py-3.5 font-semibold">Transaction ID</th>
                  <th className="px-5 py-3.5 font-semibold">Date</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id} className="border-b border-slate-50 last:border-0">
                    <td className="px-5 py-4 font-semibold text-ink">{payment.serviceTitle}</td>
                    <td className="px-5 py-4 text-ink-soft">{payment.technicianName}</td>
                    <td className="px-5 py-4"><button onClick={() => downloadInvoice(payment._id).catch(() => toast.error("Could not download invoice."))} className="btn btn-ghost text-sm">Download Invoice</button></td>
                    <td className="px-5 py-4 font-semibold text-ink">${payment.amount.toFixed(2)}</td>
                    <td className="max-w-44 truncate px-5 py-4 font-mono text-xs text-ink-soft" title={payment.transactionId}>
                      {payment.transactionId}
                    </td>
                    <td className="px-5 py-4 text-ink-soft">{formatDate(payment.paidAt)}</td>
                    <td className="px-5 py-4"><StatusBadge status={payment.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-4 md:hidden">
            {payments.map((payment) => (
              <article key={payment._id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-ink">{payment.serviceTitle}</h3>
                    <p className="text-sm text-ink-soft">{payment.technicianName}</p>
                  </div>
                  <StatusBadge status={payment.paymentStatus} />
                </div>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex justify-between"><dt className="text-ink-soft">Amount</dt><dd className="font-bold text-ink">${payment.amount.toFixed(2)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="shrink-0 text-ink-soft">Transaction</dt><dd className="truncate font-mono text-xs text-ink-soft" title={payment.transactionId}>{payment.transactionId}</dd></div>
                  <div className="flex justify-between"><dt className="text-ink-soft">Date</dt><dd className="text-ink-soft">{formatDate(payment.paidAt)}</dd></div>
                </dl>
              </article>
            ))}
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-ink-soft">
            <Wrench className="h-4 w-4 shrink-0 text-primary" aria-hidden />
            Thank you for choosing FixMate — repairs backed by verified technicians.
          </p>
        </>
      )}
    </div>
  );
}
