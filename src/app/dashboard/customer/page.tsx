"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardList, LoaderCircle, Wrench } from "lucide-react";
import StatsCard from "@/components/dashboard/StatsCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  fetchMyBookings,
  formatDate,
  type DashboardBooking,
} from "@/lib/dashboard-api";

const STATUS_ORDER = ["requested", "accepted", "in-progress", "completed", "rejected", "cancelled"] as const;
const BAR_COLORS: Record<string, string> = {
  requested: "bg-sky-500",
  accepted: "bg-indigo-500",
  "in-progress": "bg-amber-500",
  completed: "bg-green-500",
  rejected: "bg-red-500",
  cancelled: "bg-slate-400",
};

export default function CustomerDashboardPage() {
  const [bookings, setBookings] = useState<DashboardBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMyBookings()
      .then(setBookings)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load your bookings."));
  }, []);

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load your dashboard</p>
        <p className="mt-1 text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!bookings) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label="Loading dashboard">
        <LoaderCircle className="h-8 w-8 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  const activeJobs = bookings.filter((b) =>
    ["requested", "accepted", "in-progress"].includes(b.status),
  ).length;
  const completedJobs = bookings.filter((b) => b.status === "completed").length;
  const maxCount = Math.max(1, ...STATUS_ORDER.map((s) => bookings.filter((b) => b.status === s).length));

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Customer Dashboard</h1>
      <p className="mt-1.5 text-ink-soft">Here&apos;s what&apos;s happening with your repairs.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatsCard title="Total Requests" value={bookings.length} icon={ClipboardList} description="all time" />
        <StatsCard
          title="Active Jobs"
          value={activeJobs}
          icon={Wrench}
          description="in progress right now"
          iconClassName="bg-amber-100 text-amber-700"
        />
        <StatsCard
          title="Completed Jobs"
          value={completedJobs}
          icon={CheckCircle2}
          description="finished repairs"
          iconClassName="bg-green-100 text-green-700"
        />
      </div>

      {bookings.length === 0 ? (
        <div className="card mt-6 px-6 py-14 text-center">
          <p className="font-semibold text-ink">No repair requests yet</p>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
            When something breaks, find a service and send your first repair request.
          </p>
          <Link href="/services" className="btn btn-primary mt-5">
            Browse Services
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="card p-6" aria-label="Bookings by status">
            <h2 className="font-bold text-ink">Bookings by status</h2>
            <div className="mt-5 space-y-3.5">
              {STATUS_ORDER.map((status) => {
                const count = bookings.filter((b) => b.status === status).length;
                return (
                  <div key={status} className="flex items-center gap-3">
                    <span className="w-24 shrink-0"><StatusBadge status={status} /></span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${BAR_COLORS[status]}`}
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-sm font-semibold text-ink">{count}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card p-6" aria-label="Recent activity">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-ink">Recent activity</h2>
              <Link href="/dashboard/customer/bookings" className="text-sm font-semibold text-primary hover:underline">
                View all
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-slate-100">
              {bookings.slice(0, 4).map((booking) => (
                <li key={booking._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{booking.serviceTitle}</p>
                    <p className="text-xs text-ink-soft">
                      {booking.technicianName} · {formatDate(booking.preferredDate)}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
