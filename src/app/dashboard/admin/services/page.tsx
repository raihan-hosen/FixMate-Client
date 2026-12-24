"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { fetchAdminServices, updateServiceApproval, type AdminService } from "@/lib/admin-api";

type Filter = "all" | "pending" | "approved" | "rejected";

const FILTER_TABS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function AdminServicesPage() {
  const [services, setServices] = useState<AdminService[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("pending");
  const [approveTarget, setApproveTarget] = useState<AdminService | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminService | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminServices(filter === "all" ? undefined : filter)
      .then((data) => {
        if (!cancelled) setServices(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load services.");
      });
    return () => {
      cancelled = true;
    };
  }, [filter]);

  async function applyApproval(service: AdminService, approvalStatus: "approved" | "rejected") {
    setBusyId(service._id);
    try {
      const updated = await updateServiceApproval(service._id, approvalStatus);
      setServices((prev) => (prev ? prev.map((s) => (s._id === updated._id ? updated : s)) : prev));
      toast.success(
        approvalStatus === "approved"
          ? `${updated.title} is now approved and visible on /services.`
          : `${updated.title} was rejected.`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the service approval.");
    } finally {
      setBusyId(null);
    }
  }

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load services</p>
        <p className="mt-1 text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!services) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading services" aria-busy="true">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card h-24 animate-pulse bg-slate-100" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Services</h1>
      <p className="mt-1.5 text-ink-soft">Review service submissions and approvals.</p>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by approval status">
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

      {services.length === 0 ? (
        <div className="card mt-6 px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <CheckCircle2 className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold text-ink">No services here</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
            {filter === "pending" ? "New submissions will appear here for review." : "No services with this status."}
          </p>
          {filter === "all" ? (
            <Link href="/services" className="btn btn-primary mt-5">Browse Services</Link>
          ) : null}
        </div>
      ) : (
        <div className="card mt-6 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-ink-soft">
                <th className="px-5 py-3.5 font-semibold">Service</th>
                <th className="px-5 py-3.5 font-semibold">Category</th>
                <th className="px-5 py-3.5 font-semibold">Base Price</th>
                <th className="px-5 py-3.5 font-semibold">Technician</th>
                <th className="px-5 py-3.5 font-semibold">Approval</th>
                <th className="px-5 py-3.5 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service._id} className="border-b border-slate-50 last:border-0">
                  <td className="px-5 py-4">
                    <span className="font-semibold text-ink">{service.title}</span>
                  </td>
                  <td className="px-5 py-4 text-ink-soft">{service.category}</td>
                  <td className="px-5 py-4 font-semibold text-ink">${service.basePrice}</td>
                  <td className="px-5 py-4 text-ink-soft">{service.technicianName}</td>
                  <td className="px-5 py-4"><StatusBadge status={service.approvalStatus} /></td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      {service.approvalStatus !== "approved" && (
                        <button
                          type="button"
                          disabled={busyId === service._id}
                          onClick={() => setApproveTarget(service)}
                          className="btn btn-primary px-3 py-1.5 text-sm"
                        >
                          {busyId === service._id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}
                          Approve
                        </button>
                      )}
                      {service.approvalStatus !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => setRejectTarget(service)}
                          className="btn btn-outline px-3 py-1.5 text-sm text-danger hover:border-danger hover:text-danger"
                        >
                          Reject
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

      {approveTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm approval"
          onClick={() => setApproveTarget(null)}
        >
          <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-extrabold text-ink">Approve this service?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              <span className="font-semibold text-ink">{approveTarget.title}</span> will become visible on the
              public services page.
            </p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setApproveTarget(null)} className="btn btn-outline flex-1">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  if (approveTarget) applyApproval(approveTarget, "approved");
                }}
                className="btn btn-primary flex-1"
              >
                Approve
              </button>
            </div>
          </div>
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
            <h2 className="text-lg font-extrabold text-ink">Reject this service?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              <span className="font-semibold text-ink">{rejectTarget.title}</span> will be hidden from customers.
            </p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setRejectTarget(null)} className="btn btn-outline flex-1">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  if (rejectTarget) applyApproval(rejectTarget, "rejected");
                }}
                className="btn flex-1 bg-danger text-white hover:bg-red-700"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
