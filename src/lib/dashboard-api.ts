import { getApiToken } from "./auth-client";
import { API_URL } from "./api";

export interface DashboardBooking {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  serviceImage?: string;
  technicianName: string;
  technicianEmail: string;
  preferredDate: string;
  status: string;
  finalAmount: number;
  basePrice: number;
  paymentStatus: string;
  problemDescription?: string;
  address?: string;
  customerName?: string;
  customerEmail?: string;
  createdAt?: string;
  statusHistory?: { status: string; changedAt: string }[];
  rating?: number;
  review?: string;
}

export interface DashboardPayment {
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

async function authFetch(path: string, init?: RequestInit) {
  const token = await getApiToken();
  if (!token) throw new Error("Your session has expired. Please sign in again.");
  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });
}

export async function fetchMyBookings(): Promise<DashboardBooking[]> {
  const res = await authFetch("/bookings/my");
  if (!res.ok) throw new Error("Could not load your bookings.");
  const json = (await res.json()) as { data: DashboardBooking[] };
  return json.data ?? [];
}

export async function fetchMyPayments(): Promise<DashboardPayment[]> {
  const res = await authFetch("/payments/my");
  if (!res.ok) throw new Error("Could not load your payments.");
  const json = (await res.json()) as { data: DashboardPayment[] };
  return json.data ?? [];
}

export { authFetch };

export function formatDate(value?: string): string {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

// ----- Technician services & job pipeline -------------------------------

export interface DashboardService {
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

export type ServiceInput = Pick<
  DashboardService,
  "title" | "category" | "description" | "basePrice" | "estimatedDuration" | "serviceMode" | "serviceArea"
> & { image?: string };

export async function fetchMyServices(): Promise<DashboardService[]> {
  const res = await authFetch("/services/my");
  if (!res.ok) throw new Error("Could not load your services.");
  const json = (await res.json()) as { data: DashboardService[] };
  return json.data ?? [];
}

export async function createService(input: ServiceInput): Promise<DashboardService> {
  const res = await authFetch("/services", { method: "POST", body: JSON.stringify(input) });
  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: DashboardService;
    message?: string;
  };
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.message ?? "Could not create the service.");
  }
  return json.data;
}

export async function updateService(id: string, input: Partial<ServiceInput>): Promise<DashboardService> {
  const res = await authFetch(`/services/${id}`, { method: "PATCH", body: JSON.stringify(input) });
  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: DashboardService;
    message?: string;
  };
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.message ?? "Could not update the service.");
  }
  return json.data;
}

export async function setServiceAvailability(id: string, isAvailable: boolean): Promise<DashboardService> {
  const res = await authFetch(`/services/${id}/availability`, {
    method: "PATCH",
    body: JSON.stringify({ isAvailable }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: DashboardService;
    message?: string;
  };
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.message ?? "Could not update availability.");
  }
  return json.data;
}

export async function deleteService(id: string): Promise<void> {
  const res = await authFetch(`/services/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const json = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(json.message ?? "Could not delete the service.");
  }
}

export async function fetchTechnicianBookings(status?: string): Promise<DashboardBooking[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  const res = await authFetch(`/bookings/technician${qs}`);
  if (!res.ok) throw new Error("Could not load your jobs.");
  const json = (await res.json()) as { data: DashboardBooking[] };
  return json.data ?? [];
}

export async function setBookingStatus(id: string, status: string, finalAmount?: number): Promise<DashboardBooking> {
  const body: Record<string, unknown> = { status };
  if (finalAmount !== undefined) body.finalAmount = finalAmount;
  const res = await authFetch(`/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify(body) });
  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: DashboardBooking;
    message?: string;
  };
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.message ?? "Could not update the booking status.");
  }
  return json.data;
}

// ----- Ratings & reviews --------------------------------------------------

export interface BookingRatingInfo {
  serviceId: string;
  rating: number;
  review?: string;
}

export async function fetchRatedBookings(): Promise<DashboardBooking[]> {
  const res = await authFetch("/bookings/ratings");
  if (!res.ok) throw new Error("Could not load ratings.");
  const json = (await res.json()) as { data: DashboardBooking[] };
  return json.data ?? [];
}

export async function setBookingRating(id: string, rating: number, review: string): Promise<DashboardBooking> {
  const res = await authFetch(`/bookings/${id}/rating`, {
    method: "PATCH",
    body: JSON.stringify({ rating, review }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: DashboardBooking;
    message?: string;
  };
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.message ?? "Could not save the rating.");
  }
  return json.data;
}
