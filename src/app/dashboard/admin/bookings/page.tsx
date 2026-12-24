"use client";

import { useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { formatDate } from "@/lib/dashboard-api";
import { fetchAdminBookings, type DashboardBooking } from "@/lib/admin-api";

const FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<DashboardBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;
    fetchAdminBookings(filter === "all" ? undefined : filter)
      .then((data) => {
        if (!cancelled) setBookings(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load bookings.");
      });
    return () => {
      cancelled = true;
    };
  }, [filter]);

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load bookings</p>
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

  const visible = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Bookings</h1>
      <p className="mt-1.5 text-ink-soft">Every booking on the platform, read-only.</p>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {FILTERS.map((tab) => (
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
          <h2 className="mt-4 text-lg font-bold text-ink">No bookings here</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">No bookings with this status.</p>
        </div>
      ) : (
        <div className="card mt-6 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-ink-soft">
                <th className="px-5 py-3.5 font-semibold">Service</th>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">Technician</th>
                <th className="px-5 py-3.5 font-semibold">Preferred Date</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Payment</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((booking) => (
                <tr key={booking._id} className="border-b border-slate-50 last:border-0">
                  <td className="px-5 py-4 font-semibold text-ink">{booking.serviceTitle}</td>
                  <td className="px-5 py-4 text-ink-soft">{booking.customerName || booking.customerEmail}</td>
                  <td className="px-5 py-4 text-ink-soft">{booking.technicianName}</td>
                  <td className="px-5 py-4 text-ink-soft">{formatDate(booking.preferredDate)}</td>
                  <td className="px-5 py-4"><StatusBadge status={booking.status} /></td>
                  <td className="px-5 py-4"><StatusBadge status={booking.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-6 text-sm text-ink-soft">
        Showing {visible.length} of {bookings.length} bookings.
      </p>
    </div>
  );
}
