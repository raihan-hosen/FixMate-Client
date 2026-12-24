import { useEffect, useState } from "react";
import type { DashboardBooking } from "@/lib/dashboard-api";

type StatusEntry = {
  status: string;
  changedAt: string;
  label: string;
};

export function BookingTimeline({ bookingId }: { bookingId: string }) {
  const [entries, setEntries] = useState<StatusEntry[]>([]);

  useEffect(() => {
    const fetchTimeline = async () => {
      try {
        const res = await fetch(`/api/bookings/${bookingId}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const booking = (await res.json()) as DashboardBooking;
        const history = booking.statusHistory ?? [];
        const mapped = history.map((h: { status: string; changedAt: string }) => ({
          status: h.status,
          changedAt: h.changedAt,
          label: h.status.replace(/([A-Z])/g, " " + "$1").trim(),
        }));
        setEntries(mapped);
      } catch (err) {
        console.error("Failed to fetch timeline:", err);
      }
    };
    fetchTimeline();
  }, [bookingId]);

  if (entries.length === 0) {
    return (
      <div className="text-sm text-ink-soft">
        Loading timeline…
      </div>
    );
  }

  return (
    <div className="space-y-1 text-xs">
      {entries.map((entry, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-sm text-ink-soft">
            {entry.label}
          </span>
          <span className="text-ink-soft">{new Date(entry.changedAt).toLocaleDateString()}</span>
        </div>
      ))}
    </div>
  );
}
