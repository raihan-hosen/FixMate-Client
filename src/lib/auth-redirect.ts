export type Role = "customer" | "technician" | "admin";

export function normalizeRole(role: unknown): Role {
  return role === "technician" || role === "admin" ? role : "customer";
}

export function getDashboardPath(role: unknown): string {
  return `/dashboard/${normalizeRole(role)}`;
}

/** Only allow same-site relative callback URLs (blocks open redirects). */
export function getSafeCallbackUrl(value: string | null | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
