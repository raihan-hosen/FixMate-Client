"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, LoaderCircle, Save } from "lucide-react";
import { toast } from "sonner";
import { getApiToken, useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/auth-redirect";
import { API_URL } from "@/lib/api";

interface ProfileData {
  name: string;
  email: string;
  role: string;
  phone: string;
  area: string;
  bio: string;
  image: string;
}

const ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
};

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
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

export default function UpdateProfilePage() {
  const router = useRouter();
  const { data: session, refetch } = useSession();
  const user = session?.user;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Load the full profile (phone/area/bio/image live beyond the session payload).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const token = await getApiToken();
        if (!token) throw new Error("No session");
        const res = await fetch(`${API_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to load profile");
        const json = (await res.json()) as { data: ProfileData };
        if (cancelled) return;
        setName(json.data.name ?? "");
        setPhone(json.data.phone ?? "");
        setArea(json.data.area ?? "");
        setBio(json.data.bio ?? "");
        setImageUrl(json.data.image ?? "");
      } catch {
        // Fall back to whatever the session carries.
        if (!cancelled && user) {
          setName(user.name ?? "");
          setImageUrl(user.image ?? "");
        }
      } finally {
        if (!cancelled) setLoadingProfile(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    setSelectedFile(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const token = await getApiToken();
      if (!token) {
        toast.error("Your session has expired. Please sign in again.");
        router.push(`/sign-in?callbackUrl=${encodeURIComponent("/dashboard/profile")}`);
        return;
      }

      let finalImageUrl = imageUrl;
      if (selectedFile) {
        setUploading(true);
        finalImageUrl = await uploadToImgBB(selectedFile);
        setUploading(false);
      }

      const res = await fetch(`${API_URL}/users/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          area: area.trim(),
          bio: bio.trim(),
          image: finalImageUrl,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (!res.ok || !json.success) {
        throw new Error(json.message ?? "Could not update your profile.");
      }

      setImageUrl(finalImageUrl);
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      // Refresh the session so Navbar/top bar show the new name/photo instantly.
      await refetch();
      router.refresh();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update your profile.");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  const busy = saving || uploading;
  const shownImage = previewUrl ?? imageUrl;

  if (!user) return null; // RoleGuard handles the redirect.

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Update Profile</h1>
      <p className="mt-1.5 text-ink-soft">Keep your details current — they help technicians reach you.</p>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-5 p-6 sm:p-8" noValidate>
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          {shownImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shownImage} alt="Profile" className="h-24 w-24 rounded-full object-cover" />
          ) : (
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-primary text-xl font-bold text-white">
              {initials(name || user.name || "F")}
            </span>
          )}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="Upload profile photo"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-outline"
            >
              <Camera className="h-4 w-4" aria-hidden />
              {selectedFile ? "Change Photo" : "Upload Photo"}
            </button>
            <p className="mt-1.5 text-xs text-ink-soft">
              {selectedFile ? selectedFile.name : "JPG or PNG via ImgBB — saved when you update."}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-sm font-semibold text-ink">Full Name</label>
            <input id="profile-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required disabled={loadingProfile} />
          </div>
          <div>
            <label htmlFor="profile-phone" className="mb-1.5 block text-sm font-semibold text-ink">Phone</label>
            <input id="profile-phone" type="tel" className="input" placeholder="+880 1XXX-XXXXXX" autoComplete="tel"
              value={phone} onChange={(e) => setPhone(e.target.value)} disabled={loadingProfile} />
          </div>
        </div>

        <div>
          <label htmlFor="profile-area" className="mb-1.5 block text-sm font-semibold text-ink">Area</label>
          <input id="profile-area" className="input" placeholder="e.g. Mirpur, Dhaka" value={area} onChange={(e) => setArea(e.target.value)} disabled={loadingProfile} />
        </div>

        <div>
          <label htmlFor="profile-bio" className="mb-1.5 block text-sm font-semibold text-ink">Bio</label>
          <textarea id="profile-bio" rows={4} className="input resize-none" placeholder="A short introduction..."
            value={bio} onChange={(e) => setBio(e.target.value)} disabled={loadingProfile} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-email" className="mb-1.5 block text-sm font-semibold text-ink">Email</label>
            <input id="profile-email" type="email" className="input bg-slate-50 text-ink-soft" value={user.email} readOnly />
          </div>
          <div>
            <label htmlFor="profile-role" className="mb-1.5 block text-sm font-semibold text-ink">Role</label>
            <input id="profile-role" className="input bg-slate-50 text-ink-soft" value={ROLE_LABELS[normalizeRole(user.role)]} readOnly />
          </div>
        </div>

        <button type="submit" disabled={busy || loadingProfile} className="btn btn-primary w-full py-3 text-base">
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
          {uploading ? "Uploading photo..." : saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
