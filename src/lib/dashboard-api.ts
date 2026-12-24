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
  createdAt?: string;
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
