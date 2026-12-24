"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardList, LoaderCircle, PlayCircle, X } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  fetchTechnicianBookings,
  setBookingStatus,
  type DashboardBooking,
} from "@/lib/dashboard-api";

type Filter = "all" | "requested" | "accepted" | "in-progress" | "completed";

const FILTER_TABS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export default function TechnicianRequestsPage() {
  const [bookings, setBookings] = useState<DashboardBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [rejectTarget, setRejectTarget] = useState<DashboardBooking | null>(null);
  const [completeTarget, setCompleteTarget] = useState<DashboardBooking | null>(null);
  const [completeAmount, setCompleteAmount] = useState("");
  const [actionBusy, setActionBusy] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchTechnicianBookings()
      .then((data) => {
        if (!cancelled) setBookings(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load your jobs.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function applyStatus(updated: DashboardBooking) {
    setBookings((prev) => (prev ? prev.map((b) => (b._id === updated._id ? updated : b)) : prev));
  }

  async function transition(booking: DashboardBooking, status: string, finalAmount?: number) {
    setActionBusy(booking._id);
    try {
      const updated = await setBookingStatus(booking._id, status, finalAmount);
      applyStatus(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the booking status.");
    } finally {
      setActionBusy(null);
    }
  }

  function openCompleteModal(booking: DashboardBooking) {
    setCompleteTarget(booking);
    setCompleteAmount(String(booking.basePrice));
  }

  async function handleCompleteSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!completeTarget) return;
    const amount = Number(completeAmount);
    if (completeAmount.trim() === "" || !Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a final amount greater than 0.");
      return;
    }
    await transition(completeTarget, "completed", amount);
    setCompleteTarget(null);
  }

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load your jobs</p>
        <p className="mt-1 text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!bookings) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading jobs" aria-busy="true">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card h-24 animate-pulse bg-slate-100" />
        ))}
      </div>
    );
  }

  const visible = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Manage Requests</h1>
      <p className="mt-1.5 text-ink-soft">Accept, start, or complete incoming repair requests.</p>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilter(tab.value)}
            aria-pressed={filter === tab.value}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              filter === tab.value
                ? "bg-primary text-white"
                : "bg-white text-ink-soft ring-1 ring-slate-200 hover:text-primary hover:ring-primary/40"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card mt-6 px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <ClipboardList className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold text-ink">No requests here</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
            {filter === "all"
              ? "When a customer sends a repair request, it will appear here."
              : "No jobs with this status."}
          </p>
          {filter === "all" ? (
            <Link href="/services" className="btn btn-primary mt-5">Browse Services</Link>
          ) : null}
        </div>
      ) : (
        <div className="card mt-6 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-ink-soft">
                <th className="px-5 py-3.5 font-semibold">Service</th>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">Preferred Date</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((booking) => (
                <tr key={booking._id} className="border-b border-slate-50 last:border-0">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {booking.serviceImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={booking.serviceImage} alt="" className="h-10 w-12 shrink-0 rounded-lg object-cover" />
                      ) : (
                        <span className="h-10 w-12 shrink-0 rounded-lg bg-slate-100" />
                      )}
                      <span className="font-semibold text-ink">{booking.serviceTitle}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-ink-soft">{booking.customerName || booking.customerEmail}</td>
                  <td className="px-5 py-4 text-ink-soft">{booking.preferredDate}</td>
                  <td className="px-5 py-4"><StatusBadge status={booking.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      {booking.status === "requested" && (
                        <>
                          <button
                            type="button"
                            disabled={actionBusy === booking._id}
                            onClick={() => transition(booking, "accepted")}
                            className="btn btn-primary px-3 py-1.5 text-sm"
                          >
                            {actionBusy === booking._id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectTarget(booking)}
                            className="btn btn-outline px-3 py-1.5 text-sm text-danger hover:border-danger hover:text-danger"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {booking.status === "accepted" && (
                        <button
                          type="button"
                          disabled={actionBusy === booking._id}
                          onClick={() => transition(booking, "in-progress")}
                          className="btn btn-primary px-3 py-1.5 text-sm"
                        >
                          {actionBusy === booking._id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <PlayCircle className="h-3.5 w-3.5" aria-hidden />}
                          Start Work
                        </button>
                      )}
                      {booking.status === "in-progress" && (
                        <button
                          type="button"
                          disabled={actionBusy === booking._id}
                          onClick={() => openCompleteModal(booking)}
                          className="btn btn-primary px-3 py-1.5 text-sm"
                        >
                          {actionBusy === booking._id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejectTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm rejection"
          onClick={() => setRejectTarget(null)}
        >
          <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-extrabold text-ink">Reject this request?</h2>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-soft hover:bg-slate-100 hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              The request for <span className="font-semibold text-ink">{rejectTarget.serviceTitle}</span> will be
              rejected and the customer will be notified.
            </p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setRejectTarget(null)} className="btn btn-outline flex-1">
                Keep Request
              </button>
              <button
                type="button"
                onClick={() => {
                  if (rejectTarget) {
                    transition(rejectTarget, "rejected").then(() => setRejectTarget(null));
                  }
                }}
                className="btn flex-1 bg-danger text-white hover:bg-red-700"
              >
                Yes, Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {completeTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Mark booking completed"
          onClick={() => setCompleteTarget(null)}
        >
          <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-extrabold text-ink">Complete Job</h2>
              <button
                type="button"
                onClick={() => setCompleteTarget(null)}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-soft hover:bg-slate-100 hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Set the final amount for <span className="font-semibold text-ink">{completeTarget.serviceTitle}</span>.
              It starts from the base price ({completeTarget.basePrice}).
            </p>
            <form onSubmit={handleCompleteSubmit} className="mt-5 space-y-4" noValidate>
              <div>
                <label htmlFor="final-amount" className="mb-1.5 block text-sm font-semibold text-ink">Final Amount (USD)</label>
                <input
                  id="final-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  className="input"
                  value={completeAmount}
                  onChange={(e) => setCompleteAmount(e.target.value)}
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary flex-1">Save</button>
                <button type="button" onClick={() => setCompleteTarget(null)} className="btn btn-outline flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
