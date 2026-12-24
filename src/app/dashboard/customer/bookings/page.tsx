"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, LoaderCircle, Wrench, X } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  authFetch,
  fetchMyBookings,
  formatDate,
  type DashboardBooking,
} from "@/lib/dashboard-api";

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<DashboardBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<DashboardBooking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    fetchMyBookings()
      .then(setBookings)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load your bookings."));
  }, []);

  async function handleCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await authFetch(`/bookings/${cancelTarget._id}/cancel`, { method: "PATCH" });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (!res.ok || !json.success) {
        toast.error(json.message ?? "Could not cancel this booking.");
        return;
      }
      setBookings((prev) =>
        prev?.map((b) => (b._id === cancelTarget._id ? { ...b, status: "cancelled" } : b)) ?? prev,
      );
      toast.success("Booking cancelled.");
      setCancelTarget(null);
    } catch {
      toast.error("Could not cancel this booking. Please try again.");
    } finally {
      setCancelling(false);
    }
  }

  async function handlePayNow(booking: DashboardBooking) {
    setPayingId(booking._id);
    try {
      const res = await authFetch("/payments/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({ bookingId: booking._id }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        data?: { url?: string };
      };
      if (!res.ok || !json.success || !json.data?.url) {
        toast.error(json.message ?? "Could not start checkout. Please try again.");
        return;
      }
      window.location.href = json.data.url;
    } catch {
      toast.error("Could not start checkout. Please try again.");
    } finally {
      setPayingId(null);
    }
  }

  function actionsFor(booking: DashboardBooking) {
    const paying = payingId === booking._id;
    return (
      <div className="flex flex-wrap items-center gap-2">
        {booking.status === "requested" && (
          <button type="button" onClick={() => setCancelTarget(booking)} className="btn btn-outline text-danger hover:border-danger hover:text-danger">
            Cancel
          </button>
        )}
        {booking.status === "completed" && booking.paymentStatus === "unpaid" && (
          <button type="button" onClick={() => handlePayNow(booking)} disabled={paying} className="btn btn-primary">
            {paying ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : null}
            {paying ? "Redirecting..." : "Pay Now"}
          </button>
        )}
        {booking.paymentStatus === "paid" && <StatusBadge status="paid" />}
      </div>
    );
  }

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load your bookings</p>
        <p className="mt-1 text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!bookings) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading bookings" aria-busy="true">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card h-24 animate-pulse bg-slate-100" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">My Bookings</h1>
      <p className="mt-1.5 text-ink-soft">Track your repair requests from start to finish.</p>

      {bookings.length === 0 ? (
        <div className="card mt-6 px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <ClipboardList className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold text-ink">No bookings yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
            When you request a repair, it will show up here so you can track and pay for it.
          </p>
          <Link href="/services" className="btn btn-primary mt-5">
            <Wrench className="h-4 w-4" aria-hidden />
            Browse Services
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card mt-6 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-ink-soft">
                  <th className="px-5 py-3.5 font-semibold">Service</th>
                  <th className="px-5 py-3.5 font-semibold">Technician</th>
                  <th className="px-5 py-3.5 font-semibold">Preferred Date</th>
                  <th className="px-5 py-3.5 font-semibold">Amount</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Payment</th>
                  <th className="px-5 py-3.5 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id} className="border-b border-slate-50 last:border-0">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {booking.serviceImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={booking.serviceImage} alt="" className="h-11 w-14 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <span className="h-11 w-14 shrink-0 rounded-lg bg-slate-100" />
                        )}
                        <span className="font-semibold text-ink">{booking.serviceTitle}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-ink-soft">{booking.technicianName}</td>
                    <td className="px-5 py-4 text-ink-soft">{formatDate(booking.preferredDate)}</td>
                    <td className="px-5 py-4 font-semibold text-ink">${booking.finalAmount}</td>
                    <td className="px-5 py-4"><StatusBadge status={booking.status} /></td>
                    <td className="px-5 py-4">
                      {booking.paymentStatus === "paid" ? (
                        <StatusBadge status="paid" />
                      ) : (
                        <StatusBadge status={booking.paymentStatus} />
                      )}
                    </td>
                    <td className="px-5 py-4">{actionsFor(booking)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="mt-6 space-y-4 md:hidden">
            {bookings.map((booking) => (
              <article key={booking._id} className="card p-4">
                <div className="flex gap-3">
                  {booking.serviceImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={booking.serviceImage} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span className="h-16 w-20 shrink-0 rounded-xl bg-slate-100" />
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-ink">{booking.serviceTitle}</h3>
                    <p className="text-sm text-ink-soft">{booking.technicianName}</p>
                    <p className="text-sm text-ink-soft">{formatDate(booking.preferredDate)}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-ink">${booking.finalAmount}</span>
                  <div className="flex gap-2">
                    <StatusBadge status={booking.status} />
                    <StatusBadge status={booking.paymentStatus} />
                  </div>
                </div>
                <div className="mt-3">{actionsFor(booking)}</div>
              </article>
            ))}
          </div>
        </>
      )}

      {cancelTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm cancellation"
          onClick={() => setCancelTarget(null)}
        >
          <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-extrabold text-ink">Cancel this booking?</h2>
              <button type="button" onClick={() => setCancelTarget(null)} aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-soft hover:bg-slate-100 hover:text-ink">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Your request for <span className="font-semibold text-ink">{cancelTarget.serviceTitle}</span> with{" "}
              {cancelTarget.technicianName} will be cancelled. This can&apos;t be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setCancelTarget(null)} className="btn btn-outline flex-1">
                Keep Booking
              </button>
              <button type="button" onClick={handleCancel} disabled={cancelling} className="btn flex-1 bg-danger text-white hover:bg-red-700">
                {cancelling ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : null}
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
