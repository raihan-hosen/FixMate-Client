"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Banknote, LoaderCircle, Users, Wrench } from "lucide-react";
import StatsCard from "@/components/dashboard/StatsCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  fetchAdminBookings,
  fetchAdminStats,
  type AdminStats,
  type DashboardBooking,
} from "@/lib/admin-api";

const STATUS_ORDER = ["requested", "accepted", "in-progress", "completed", "rejected", "cancelled"] as const;
const BAR_COLORS: Record<string, string> = {
  requested: "bg-sky-500",
  accepted: "bg-indigo-500",
  "in-progress": "bg-amber-500",
  completed: "bg-green-500",
  rejected: "bg-red-500",
  cancelled: "bg-slate-400",
};

function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [bookings, setBookings] = useState<DashboardBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchAdminStats(), fetchAdminBookings()])
      .then(([statsData, bookingsData]) => {
        if (cancelled) return;
        setStats(statsData);
        setBookings(bookingsData);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load admin stats.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load admin stats</p>
        <p className="mt-1 text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!stats || !bookings) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label="Loading admin stats">
        <LoaderCircle className="h-8 w-8 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  const maxCount = Math.max(1, ...STATUS_ORDER.map((s) => bookings.filter((b) => b.status === s).length));

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Admin Dashboard</h1>
      <p className="mt-1.5 text-ink-soft">Platform-wide numbers at a glance.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Users" value={stats.totalUsers} icon={Users} description="all registered users" />
        <StatsCard
          title="Total Technicians"
          value={stats.totalTechnicians}
          icon={Wrench}
          description="technicians on the platform"
          iconClassName="bg-indigo-100 text-indigo-700"
        />
        <StatsCard
          title="Pending Services"
          value={stats.pendingServices}
          icon={Wrench}
          description="awaiting admin approval"
          iconClassName="bg-amber-100 text-amber-700"
        />
        <StatsCard
          title="Total Revenue"
          value={formatMoney(stats.totalRevenue)}
          icon={Banknote}
          description="from paid bookings"
          iconClassName="bg-green-100 text-green-700"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-6" aria-label="Bookings by status">
          <h2 className="font-bold text-ink">Bookings by status</h2>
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

        <section className="card p-6" aria-label="Quick links">
          <h2 className="font-bold text-ink">Quick actions</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/dashboard/admin/users" className="font-semibold text-primary hover:underline">Manage users & roles</Link></li>
            <li><Link href="/dashboard/admin/services" className="font-semibold text-primary hover:underline">Review service approvals</Link></li>
            <li><Link href="/dashboard/admin/bookings" className="font-semibold text-primary hover:underline">Monitor all bookings</Link></li>
            <li><Link href="/dashboard/admin/transactions" className="font-semibold text-primary hover:underline">View payments & revenue</Link></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
