import RoleGuard from "@/components/dashboard/RoleGuard";

export default function TechnicianLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={["technician"]}>{children}</RoleGuard>;
}
