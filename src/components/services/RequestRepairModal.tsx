"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, LoaderCircle, Lock, Wrench, X } from "lucide-react";
import { toast } from "sonner";
import { getApiToken, useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/auth-redirect";
import { API_URL } from "@/lib/api";

interface RequestRepairModalProps {
  serviceId: string;
  serviceTitle: string;
}

function todayIsoLocal(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function RequestRepairModal({ serviceId, serviceTitle }: RequestRepairModalProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = user ? normalizeRole(user.role) : null;

  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState(todayIsoLocal);
  const [description, setDescription] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function handleButtonClick() {
    if (!user) {
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(`/services/${serviceId}`)}`);
      return;
    }
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    setServerError(null);
    if (!phone.trim()) return toast.error("Please enter your phone number.");
    if (!address.trim()) return toast.error("Please enter your address.");
    if (!preferredDate) return toast.error("Please pick a preferred date.");
    if (description.trim().length < 20)
      return toast.error("Please describe the problem in at least 20 characters.");

    setSubmitting(true);
    const token = await getApiToken();
    if (!token) {
      setSubmitting(false);
      toast.error("Your session has expired. Please sign in again.");
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(`/services/${serviceId}`)}`);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          serviceId,
          address: address.trim(),
          preferredDate: `${preferredDate}T10:00:00.000Z`,
          problemDescription: description.trim(),
          customerPhone: phone.trim(),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };

      if (res.status === 409) {
        const msg = "You already have an active request for this service";
        setServerError(msg);
        toast.error(msg);
        return;
      }
      if (!res.ok || !json.success) {
        const msg = json.message ?? "Could not send your repair request. Please try again.";
        setServerError(msg);
        toast.error(msg);
        return;
      }
      setSubmitted(true);
      toast.success("Repair request sent successfully!");
    } catch {
      setServerError("Could not reach the server. Please try again.");
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // Technician / Admin: disabled button + notice, no modal.
  if (user && role !== "customer") {
    return (
      <div>
        <button type="button" disabled className="btn btn-primary w-full cursor-not-allowed py-3 text-base opacity-50">
          <Lock className="h-4 w-4" aria-hidden />
          Request Repair
        </button>
        <p className="mt-2.5 text-center text-sm font-medium text-ink-soft">
          Only customers can request a repair
        </p>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleButtonClick}
        disabled={isPending}
        className="btn btn-primary w-full py-3 text-base"
      >
        <Wrench className="h-4 w-4" aria-hidden />
        {isPending ? "Loading..." : "Request Repair"}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Request a repair"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-ink">Request Repair</h2>
                <p className="mt-0.5 text-sm text-ink-soft">{serviceTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-soft hover:bg-slate-100 hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            {submitted ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-14 w-14 text-success" aria-hidden />
                <h3 className="mt-4 text-lg font-bold text-ink">Request sent!</h3>
                <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
                  Your technician will review it shortly. You can track its progress anytime.
                </p>
                <Link href="/dashboard/customer/bookings" className="btn btn-primary mt-6" onClick={() => setOpen(false)}>
                  View My Bookings
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="rr-name" className="mb-1.5 block text-sm font-semibold text-ink">Name</label>
                    <input id="rr-name" className="input bg-slate-50" value={user?.name ?? ""} readOnly />
                  </div>
                  <div>
                    <label htmlFor="rr-email" className="mb-1.5 block text-sm font-semibold text-ink">Email</label>
                    <input id="rr-email" type="email" className="input bg-slate-50" value={user?.email ?? ""} readOnly />
                  </div>
                </div>

                <div>
                  <label htmlFor="rr-phone" className="mb-1.5 block text-sm font-semibold text-ink">Phone</label>
                  <input id="rr-phone" type="tel" className="input" placeholder="+880 1XXX-XXXXXX" autoComplete="tel"
                    value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  {touched && !phone.trim() && <p className="mt-1.5 text-sm text-danger">Phone is required.</p>}
                </div>

                <div>
                  <label htmlFor="rr-address" className="mb-1.5 block text-sm font-semibold text-ink">Address</label>
                  <input id="rr-address" className="input" placeholder="House, road, area" autoComplete="street-address"
                    value={address} onChange={(e) => setAddress(e.target.value)} required />
                  {touched && !address.trim() && <p className="mt-1.5 text-sm text-danger">Address is required.</p>}
                </div>

                <div>
                  <label htmlFor="rr-date" className="mb-1.5 block text-sm font-semibold text-ink">Preferred Date</label>
                  <input id="rr-date" type="date" min={todayIsoLocal()} className="input"
                    value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} required />
                </div>

                <div>
                  <label htmlFor="rr-description" className="mb-1.5 block text-sm font-semibold text-ink">
                    Problem Description
                  </label>
                  <textarea id="rr-description" rows={4} className="input resize-none"
                    placeholder="Describe the problem in detail (at least 20 characters)..."
                    value={description} onChange={(e) => setDescription(e.target.value)} required />
                  <div className="mt-1.5 flex items-center justify-between">
                    {touched && description.trim().length < 20 ? (
                      <p className="text-sm text-danger">At least 20 characters required.</p>
                    ) : (
                      <span />
                    )}
                    <span className={`text-xs ${description.trim().length >= 20 ? "text-success" : "text-ink-soft"}`}>
                      {description.trim().length}/20 min
                    </span>
                  </div>
                </div>

                {serverError && (
                  <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-medium text-danger" role="alert">
                    {serverError}
                  </p>
                )}

                <button type="submit" disabled={submitting} className="btn btn-primary w-full py-3 text-base">
                  {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : null}
                  {submitting ? "Sending request..." : "Send Repair Request"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
