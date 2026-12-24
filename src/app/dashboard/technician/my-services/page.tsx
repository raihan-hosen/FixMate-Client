"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle, Pencil, Trash2, Wrench, X } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { SERVICE_CATEGORIES } from "@/lib/serviceConstants";
import {
  deleteService,
  fetchMyServices,
  setServiceAvailability,
  updateService,
  type DashboardService,
  type ServiceInput,
} from "@/lib/dashboard-api";

interface ServiceForm {
  title: string;
  category: string;
  description: string;
  basePrice: string;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
  image: string;
}

const SERVICE_MODES = ["onsite", "pickup", "remote"] as const;

function serviceToForm(service: DashboardService): ServiceForm {
  return {
    title: service.title,
    category: service.category,
    description: service.description,
    basePrice: String(service.basePrice),
    estimatedDuration: service.estimatedDuration,
    serviceMode: service.serviceMode,
    serviceArea: service.serviceArea,
    image: service.image ?? "",
  };
}

function validateForm(form: ServiceForm): string | null {
  if (!form.title.trim()) return "Title is required.";
  if (!form.description.trim()) return "Description is required.";
  const price = Number(form.basePrice);
  if (form.basePrice.trim() === "" || !Number.isFinite(price) || price <= 0) {
    return "Base price must be a number greater than 0.";
  }
  if (!form.estimatedDuration.trim()) return "Estimated duration is required.";
  if (!SERVICE_MODES.includes(form.serviceMode as (typeof SERVICE_MODES)[number])) {
    return "Choose a valid service mode.";
  }
  if (!form.serviceArea.trim()) return "Service area is required.";
  return null;
}

export default function MyServicesPage() {
  const [services, setServices] = useState<DashboardService[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<DashboardService | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DashboardService | null>(null);
  const [editForm, setEditForm] = useState<ServiceForm | null>(null);
  const [editTouched, setEditTouched] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchMyServices()
      .then((data) => {
        if (!cancelled) setServices(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load your services.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function openEdit(service: DashboardService) {
    setEditTarget(service);
    setEditForm(serviceToForm(service));
    setEditTouched(false);
  }

  async function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editTarget || !editForm) return;
    const validationError = validateForm(editForm);
    if (validationError) {
      setEditTouched(true);
      return;
    }
    setSavingEdit(true);
    try {
      const input: ServiceInput = {
        title: editForm.title.trim(),
        category: editForm.category as ServiceInput["category"],
        description: editForm.description.trim(),
        basePrice: Number(editForm.basePrice),
        estimatedDuration: editForm.estimatedDuration.trim(),
        serviceMode: editForm.serviceMode as ServiceInput["serviceMode"],
        serviceArea: editForm.serviceArea.trim(),
        image: editForm.image.trim(),
      };
      const updated = await updateService(editTarget._id, input);
      setServices((prev) => (prev ? prev.map((s) => (s._id === updated._id ? updated : s)) : prev));
      toast.success("Service updated — sent back for admin approval.");
      setEditTarget(null);
      setEditForm(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the service.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteService(deleteTarget._id);
      setServices((prev) => (prev ? prev.filter((s) => s._id !== deleteTarget._id) : prev));
      toast.success("Service deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the service.");
    } finally {
      setDeleting(false);
    }
  }

  async function toggleAvailability(service: DashboardService) {
    try {
      const updated = await setServiceAvailability(service._id, !service.isAvailable);
      setServices((prev) => (prev ? prev.map((s) => (s._id === updated._id ? updated : s)) : prev));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update availability.");
    }
  }

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink">Couldn&apos;t load your services</p>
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
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">My Services</h1>
      <p className="mt-1.5 text-ink-soft">Create, edit, and manage your service listings.</p>

      {services.length === 0 ? (
        <div className="card mt-6 px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <Wrench className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold text-ink">No services yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
            Add your first service and submit it for admin approval.
          </p>
          <Link href="/dashboard/technician/add-service" className="btn btn-primary mt-5">
            Add Service
          </Link>
        </div>
      ) : (
        <>
          <div className="card mt-6 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-ink-soft">
                  <th className="px-5 py-3.5 font-semibold">Service</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Base Price</th>
                  <th className="px-5 py-3.5 font-semibold">Approval</th>
                  <th className="px-5 py-3.5 font-semibold">Available</th>
                  <th className="px-5 py-3.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service._id} className="border-b border-slate-50 last:border-0">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {service.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={service.image} alt="" className="h-11 w-14 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <span className="h-11 w-14 shrink-0 rounded-lg bg-slate-100" />
                        )}
                        <span className="font-semibold text-ink">{service.title}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-ink-soft">{service.category}</td>
                    <td className="px-5 py-4 font-semibold text-ink">${service.basePrice}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={service.approvalStatus} />
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={service.isAvailable}
                        aria-label={`Toggle availability for ${service.title}`}
                        onClick={() => toggleAvailability(service)}
                        className={`relative h-6 w-11 rounded-full transition-colors ${
                          service.isAvailable ? "bg-green-500" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                            service.isAvailable ? "left-6" : "left-0.5"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(service)}
                          className="btn btn-outline px-3 py-1.5 text-sm"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(service)}
                          className="btn btn-outline px-3 py-1.5 text-sm text-danger hover:border-danger hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-4 md:hidden">
            {services.map((service) => (
              <article key={service._id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-ink">{service.title}</h3>
                    <p className="text-sm text-ink-soft">{service.category} · ${service.basePrice}</p>
                  </div>
                  <StatusBadge status={service.approvalStatus} />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm text-ink-soft">Available</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={service.isAvailable}
                    aria-label={`Toggle availability for ${service.title}`}
                    onClick={() => toggleAvailability(service)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      service.isAvailable ? "bg-green-500" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        service.isAvailable ? "left-6" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => openEdit(service)} className="btn btn-outline flex-1 px-3 py-1.5 text-sm">
                    <Pencil className="h-3.5 w-3.5" aria-hidden />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(service)}
                    className="btn btn-outline flex-1 px-3 py-1.5 text-sm text-danger hover:border-danger hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {editTarget && editForm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Edit service"
          onClick={() => setEditTarget(null)}
        >
          <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-extrabold text-ink">Edit Service</h2>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-soft hover:bg-slate-100 hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="mt-5 space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-title" className="mb-1.5 block text-sm font-semibold text-ink">Title</label>
                  <input
                    id="edit-title"
                    className="input"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="edit-category" className="mb-1.5 block text-sm font-semibold text-ink">Category</label>
                  <select
                    id="edit-category"
                    className="input"
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  >
                    {SERVICE_CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="edit-description" className="mb-1.5 block text-sm font-semibold text-ink">Description</label>
                <textarea
                  id="edit-description"
                  className="input min-h-20"
                  rows={2}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="edit-base-price" className="mb-1.5 block text-sm font-semibold text-ink">Base Price (USD)</label>
                  <input
                    id="edit-base-price"
                    type="number"
                    min="0"
                    step="0.01"
                    className="input"
                    value={editForm.basePrice}
                    onChange={(e) => setEditForm({ ...editForm, basePrice: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="edit-duration" className="mb-1.5 block text-sm font-semibold text-ink">Estimated Duration</label>
                  <input
                    id="edit-duration"
                    className="input"
                    value={editForm.estimatedDuration}
                    onChange={(e) => setEditForm({ ...editForm, estimatedDuration: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="edit-mode" className="mb-1.5 block text-sm font-semibold text-ink">Service Mode</label>
                  <select
                    id="edit-mode"
                    className="input"
                    value={editForm.serviceMode}
                    onChange={(e) => setEditForm({ ...editForm, serviceMode: e.target.value })}
                  >
                    {SERVICE_MODES.map((mode) => (
                      <option key={mode} value={mode}>{mode}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="edit-area" className="mb-1.5 block text-sm font-semibold text-ink">Service Area</label>
                <input
                  id="edit-area"
                  className="input"
                  value={editForm.serviceArea}
                  onChange={(e) => setEditForm({ ...editForm, serviceArea: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="edit-image" className="mb-1.5 block text-sm font-semibold text-ink">Image URL</label>
                <input
                  id="edit-image"
                  className="input"
                  value={editForm.image}
                  onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
                  placeholder="Image URL (optional)"
                />
              </div>
              {editTouched && validateForm(editForm) ? (
                <p className="text-sm text-danger">{validateForm(editForm)}</p>
              ) : null}
              <div className="flex gap-3">
                <button type="submit" disabled={savingEdit} className="btn btn-primary">
                  {savingEdit ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : null}
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
                <button type="button" onClick={() => setEditTarget(null)} className="btn btn-outline">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete"
          onClick={() => setDeleteTarget(null)}
        >
          <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-extrabold text-ink">Delete this service?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              <span className="font-semibold text-ink">{deleteTarget.title}</span> will be permanently removed.
            </p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="btn btn-outline flex-1">
                Keep Service
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="btn flex-1 bg-danger text-white hover:bg-red-700"
              >
                {deleting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : null}
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
