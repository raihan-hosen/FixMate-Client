"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { SERVICE_CATEGORIES } from "@/lib/serviceConstants";
import {
  createService,
  type ServiceInput,
} from "@/lib/dashboard-api";

const SERVICE_MODES = ["onsite", "pickup", "remote"] as const;

interface ServiceForm {
  title: string;
  category: string;
  description: string;
  basePrice: string;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
}

const EMPTY_FORM: ServiceForm = {
  title: "",
  category: SERVICE_CATEGORIES[0] as string,
  description: "",
  basePrice: "",
  estimatedDuration: "",
  serviceMode: "onsite" as string,
  serviceArea: "",
};

function validate(form: ServiceForm): string | null {
  if (!form.title.trim()) return "Title is required.";
  if (!(SERVICE_CATEGORIES as readonly string[]).includes(form.category)) return "Choose a valid category.";
  if (!form.description.trim()) return "Description is required.";
  const price = Number(form.basePrice);
  if (form.basePrice.trim() === "" || !Number.isFinite(price) || price <= 0) {
    return "Base price must be a number greater than 0.";
  }
  if (!form.estimatedDuration.trim()) return "Estimated duration is required.";
  if (!(SERVICE_MODES as readonly string[]).includes(form.serviceMode)) return "Choose a valid service mode.";
  if (!form.serviceArea.trim()) return "Service area is required.";
  return null;
}

async function uploadToImgBB(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) throw new Error("Image upload is not configured (missing NEXT_PUBLIC_IMGBB_API_KEY).");

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });
  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: { url?: string; display_url?: string };
    error?: { message?: string };
  };
  const url = json.data?.url ?? json.data?.display_url;
  if (!res.ok || !json.success || !url) {
    throw new Error(json.error?.message ?? "Image upload failed. Please try a different photo.");
  }
  return url;
}

export default function AddServicePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [form, setForm] = useState<ServiceForm>(EMPTY_FORM);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function updateField<K extends keyof ServiceForm>(key: K, value: ServiceForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    const error = validate(form);
    if (error) return;

    setSubmitting(true);
    try {
      let finalImage = "";
      if (selectedFile) {
        finalImage = await uploadToImgBB(selectedFile);
      }
      const input: ServiceInput = {
        title: form.title.trim(),
        category: form.category as ServiceInput["category"],
        description: form.description.trim(),
        basePrice: Number(form.basePrice),
        estimatedDuration: form.estimatedDuration.trim(),
        serviceMode: form.serviceMode as ServiceInput["serviceMode"],
        serviceArea: form.serviceArea.trim(),
        image: finalImage || "",
      };
      await createService(input);
      toast.success("Service submitted for admin approval.");
      router.push("/dashboard/technician/my-services");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create the service.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label="Loading session">
        <LoaderCircle className="h-8 w-8 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Add Service</h1>
      <p className="mt-1.5 text-ink-soft">
        {user ? `Creating a service for ${user.name} (${user.email})` : "Loading technician…"}
      </p>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-5 p-6" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="service-title" className="mb-1.5 block text-sm font-semibold text-ink">Title</label>
            <input
              id="service-title"
              className="input"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. Smartphone Screen Replacement"
              aria-invalid={touched && !form.title.trim()}
            />
            {touched && !form.title.trim() && <p className="mt-1 text-xs text-danger">Title is required.</p>}
          </div>
          <div>
            <label htmlFor="service-category" className="mb-1.5 block text-sm font-semibold text-ink">Category</label>
            <select
              id="service-category"
              className="input"
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
            >
              {SERVICE_CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="service-description" className="mb-1.5 block text-sm font-semibold text-ink">Description</label>
          <textarea
            id="service-description"
            className="input min-h-24"
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Describe the problem and what you fix…"
            rows={3}
          />
          {touched && !form.description.trim() && <p className="mt-1 text-xs text-danger">Description is required.</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="service-base-price" className="mb-1.5 block text-sm font-semibold text-ink">Base Price (USD)</label>
            <input
              id="service-base-price"
              type="number"
              min="0"
              step="0.01"
              className="input"
              value={form.basePrice}
              onChange={(e) => updateField("basePrice", e.target.value)}
              placeholder="e.g. 65"
              aria-invalid={touched && (form.basePrice.trim() === "" || !(Number(form.basePrice) > 0))}
            />
            {touched && !(Number(form.basePrice) > 0) && <p className="mt-1 text-xs text-danger">Enter a price greater than 0.</p>}
          </div>
          <div>
            <label htmlFor="service-duration" className="mb-1.5 block text-sm font-semibold text-ink">Estimated Duration</label>
            <input
              id="service-duration"
              className="input"
              value={form.estimatedDuration}
              onChange={(e) => updateField("estimatedDuration", e.target.value)}
              placeholder="e.g. 60-90 minutes"
            />
            {touched && !form.estimatedDuration.trim() && <p className="mt-1 text-xs text-danger">Duration is required.</p>}
          </div>
          <div>
            <label htmlFor="service-mode" className="mb-1.5 block text-sm font-semibold text-ink">Service Mode</label>
            <select
              id="service-mode"
              className="input"
              value={form.serviceMode}
              onChange={(e) => updateField("serviceMode", e.target.value)}
            >
              {SERVICE_MODES.map((mode) => (
                <option key={mode} value={mode}>{mode}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="service-area" className="mb-1.5 block text-sm font-semibold text-ink">Service Area</label>
          <input
            id="service-area"
            className="input"
            value={form.serviceArea}
            onChange={(e) => updateField("serviceArea", e.target.value)}
            placeholder="e.g. Mirpur, Dhaka"
          />
          {touched && !form.serviceArea.trim() && <p className="mt-1 text-xs text-danger">Service area is required.</p>}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-semibold text-ink">Service Image (ImgBB)</span>
          <label htmlFor="service-image" className="sr-only">Service image</label>
          <input
            id="service-image"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="input file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white"
          />
          {selectedFile ? (
            <p className="mt-2 text-sm text-ink-soft">
              Selected: {selectedFile.name} — will be uploaded to ImgBB on submit.
            </p>
          ) : (
            <p className="mt-2 text-sm text-ink-soft">
              No image selected — the service will be created without a photo.
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : null}
            {submitting ? "Submitting..." : "Submit Service"}
          </button>
          <Link href="/dashboard/technician/my-services" className="btn btn-outline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
