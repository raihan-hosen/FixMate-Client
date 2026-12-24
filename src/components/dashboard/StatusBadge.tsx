const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  requested: { label: "Requested", className: "bg-sky-100 text-sky-800" },
  accepted: { label: "Accepted", className: "bg-indigo-100 text-indigo-800" },
  "in-progress": { label: "In Progress", className: "bg-amber-100 text-amber-800" },
  completed: { label: "Completed", className: "bg-green-100 text-green-800" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-700" },
  cancelled: { label: "Cancelled", className: "bg-slate-200 text-slate-600" },
  // Payment statuses reuse the same palette.
  paid: { label: "Paid", className: "bg-green-100 text-green-800" },
  unpaid: { label: "Unpaid", className: "bg-amber-100 text-amber-800" },
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800" },
  approved: { label: "Approved", className: "bg-green-100 text-green-800" },
};

export default function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? {
    label: status.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    className: "bg-slate-100 text-slate-600",
  };

  return <span className={`badge ${style.className}`}>{style.label}</span>;
}
