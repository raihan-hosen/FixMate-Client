import { authFetch } from "./dashboard-api";
import type { DashboardBooking } from "./dashboard-api";

export type { DashboardBooking };

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  plan?: "free" | "pro";
  phone?: string;
  area?: string;
  bio?: string;
  image?: string;
  createdAt?: string;
}

export interface AdminService {
  _id: string;
  title: string;
  category: string;
  description: string;
  image?: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: string;
  isAvailable: boolean;
  createdAt?: string;
  technicianPlan?: "free" | "pro";
}

export interface AdminStats {
  totalUsers: number;
  totalTechnicians: number;
  pendingServices: number;
  totalBookings: number;
  totalRevenue: number;
}

export interface AdminPayment {
  _id: string;
  bookingId: string;
  serviceTitle: string;
  technicianName: string;
  amount: number;
  currency: string;
  transactionId: string;
  stripeSessionId: string;
  paymentStatus: string;
  paidAt: string;
}

async function parse<T>(res: Response): Promise<T> {
  const json = (await res.json().catch(() => ({}))) as { success?: boolean; data?: T; message?: string };
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.message ?? "Request failed.");
  }
  return json.data;
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const res = await authFetch("/admin/stats");
  return parse<AdminStats>(res);
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  const res = await authFetch("/admin/users");
  const json = (await res.json().catch(() => ({}))) as { success?: boolean; data?: AdminUser[] };
  if (!res.ok || !json.success || !json.data) throw new Error("Could not load users.");
  return json.data ?? [];
}

export async function updateUserRole(id: string, role: string): Promise<AdminUser> {
  const res = await authFetch(`/admin/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
  return parse<AdminUser>(res);
}

export async function fetchAdminServices(approvalStatus?: string): Promise<AdminService[]> {
  const qs = approvalStatus ? `?approvalStatus=${encodeURIComponent(approvalStatus)}` : "";
  const res = await authFetch(`/admin/services${qs}`);
  const json = (await res.json().catch(() => ({}))) as { success?: boolean; data?: AdminService[] };
  if (!res.ok || !json.success || !json.data) throw new Error("Could not load services.");
  return json.data ?? [];
}

export async function updateServiceApproval(id: string, approvalStatus: "approved" | "rejected"): Promise<AdminService> {
  const res = await authFetch(`/admin/services/${id}/approval`, {
    method: "PATCH",
    body: JSON.stringify({ approvalStatus }),
  });
  return parse<AdminService>(res);
}

export async function fetchAdminBookings(status?: string): Promise<DashboardBooking[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  const res = await authFetch(`/admin/bookings${qs}`);
  const json = (await res.json().catch(() => ({}))) as { success?: boolean; data?: DashboardBooking[] };
  if (!res.ok || !json.success || !json.data) throw new Error("Could not load bookings.");
  return json.data ?? [];
}

export async function fetchAdminPayments(): Promise<{ payments: AdminPayment[]; totalRevenue: number }> {
  const res = await authFetch("/admin/payments");
  return parse<{ payments: AdminPayment[]; totalRevenue: number }>(res);
}
