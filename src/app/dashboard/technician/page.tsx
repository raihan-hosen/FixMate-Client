"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardList, LoaderCircle, Wrench } from "lucide-react";
import StatsCard from "@/components/dashboard/StatsCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  fetchMyServices,
  fetchTechnicianBookings,
  type DashboardBooking,
  type DashboardService,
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

export default function TechnicianDashboardPage() {
  const [services, setServices] = useState<DashboardService[] | null>(null);
  const [bookings, setBookings] = useState<DashboardBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchMyServices(), fetchTechnicianBookings()])
      .then(([svcs, jobs]) => {
        if (cancelled) return;
        setServices(svcs);
        setBookings(jobs);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load your dashboard.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load your dashboard</p>
        <p className="mt-1 text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!services || !bookings) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label="Loading dashboard">
        <LoaderCircle className="h-8 w-8 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  const totalServices = services.length;
  const approvedServices = services.filter((s) => s.approvalStatus === "approved").length;
  const pendingRequests = bookings.filter((b) => b.status === "requested").length;
  const maxCount = Math.max(1, ...STATUS_ORDER.map((s) => bookings.filter((b) => b.status === s).length));

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Technician Dashboard</h1>
      <p className="mt-1.5 text-ink-soft">Your services and jobs at a glance.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatsCard title="Total Services" value={totalServices} icon={Wrench} description="all your services" />
        <StatsCard
          title="Approved Services"
          value={approvedServices}
          icon={CheckCircle2}
          description="visible to customers"
          iconClassName="bg-green-100 text-green-700"
        />
        <StatsCard
          title="Pending Requests"
          value={pendingRequests}
          icon={ClipboardList}
          description="awaiting your action"
          iconClassName="bg-amber-100 text-amber-700"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-6" aria-label="Jobs by status">
          <h2 className="font-bold text-ink">Jobs by status</h2>
          <div className="mt-5 space-y-3.5">
            {STATUS_ORDER.map((status) => {
              const count = bookings.filter((b) => b.status === status).length;
              return (
                <div key={status} className="flex items-center gap-3">
                  <span className="w-24 shrink-0">
                    <StatusBadge status={status} />
                  </span>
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

        <section className="card p-6" aria-label="Pending requests">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-ink">Requests waiting for you</h2>
            <Link href="/dashboard/technician/requests" className="text-sm font-semibold text-primary hover:underline">
              Manage requests
            </Link>
          </div>
          {pendingRequests === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">No pending requests right now.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {bookings
                .filter((b) => b.status === "requested")
                .map((booking) => (
                  <li key={booking._id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{booking.serviceTitle}</p>
                      <p className="text-xs text-ink-soft">
                        {booking.customerName} · {booking.preferredDate}
                      </p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>

      {totalServices === 0 ? (
        <div className="card mt-6 px-6 py-14 text-center">
          <p className="font-semibold text-ink">No services yet</p>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
            Create your first service and it will appear here until an admin approves it.
          </p>
          <Link href="/dashboard/technician/add-service" className="btn btn-primary mt-5">
            Add Service
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      ) : (
        <p className="mt-6 text-sm text-ink-soft">
          <Link href="/dashboard/technician/my-services" className="font-semibold text-primary hover:underline">
            Manage your services
          </Link>
        </p>
      )}
    </div>
  );
}
