import DashboardShell from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/dashboard/RoleGuard";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={["customer", "technician", "admin"]}>
      <DashboardShell>{children}</DashboardShell>
    </RoleGuard>
  );
}
