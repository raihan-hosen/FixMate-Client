"use client";

import { useEffect, useState } from "react";
import { Banknote, CreditCard } from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { formatDate } from "@/lib/dashboard-api";
import { fetchAdminPayments, type AdminPayment } from "@/lib/admin-api";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<AdminPayment[] | null>(null);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminPayments()
      .then((data) => {
        if (!cancelled) {
          setPayments(data.payments);
          setTotalRevenue(data.totalRevenue);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load payments.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load transactions</p>
        <p className="mt-1 text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!payments) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading payments" aria-busy="true">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card h-24 animate-pulse bg-slate-100" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Transactions</h1>
      <p className="mt-1.5 text-ink-soft">All payments processed through Stripe.</p>

      <div className="card mt-6 flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-700">
            <Banknote className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-medium text-ink-soft">Total Revenue</p>
            <p className="text-3xl font-extrabold text-ink">${totalRevenue.toFixed(2)}</p>
          </div>
        </div>
        <CreditCard className="h-10 w-10 text-ink-soft" aria-hidden />
      </div>

      {payments.length === 0 ? (
        <div className="card mt-6 px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <CreditCard className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold text-ink">No payments yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
            Completed and paid bookings will appear here.
          </p>
        </div>
      ) : (
        <div className="card mt-6 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] text-left text-sm">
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
      )}

      {payments && payments.length > 0 && (
        <p className="mt-6 text-sm text-ink-soft">
          Showing {payments.length} payment{payments.length === 1 ? "" : "s"}.
        </p>
      )}
    </div>
  );
}
