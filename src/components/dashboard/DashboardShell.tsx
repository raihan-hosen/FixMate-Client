"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Plus,
  ClipboardList,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeft,
  UserRound,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { signOut, useSession } from "@/lib/auth-client";
import { normalizeRole, type Role } from "@/lib/auth-redirect";
import { Logo } from "@/components/layout/Navbar";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

const ROLE_LINKS: Record<Role, NavItem[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "My Bookings", href: "/dashboard/customer/bookings", icon: ClipboardList },
    { label: "Payment History", href: "/dashboard/customer/payments", icon: CreditCard },
  ],
  technician: [
    { label: "Overview", href: "/dashboard/technician", icon: LayoutDashboard },
    { label: "Add Service", href: "/dashboard/technician/add-service", icon: Plus },
    { label: "My Services", href: "/dashboard/technician/my-services", icon: Wrench },
    { label: "Manage Requests", href: "/dashboard/technician/requests", icon: ClipboardList },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Services", href: "/dashboard/admin/services", icon: Wrench },
    { label: "Bookings", href: "/dashboard/admin/bookings", icon: ClipboardList },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
  ],
};

const ROLE_LABELS: Record<Role, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
};

const ROLE_BADGE_CLASS: Record<Role, string> = {
  customer: "badge-customer",
  technician: "badge-technician",
  admin: "badge-admin",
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

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;
  const role: Role = normalizeRole(user?.role);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const links: NavItem[] = [
    ...ROLE_LINKS[role],
    { label: "Update Profile", href: "/dashboard/profile", icon: UserRound },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  async function handleSignOut() {
    await signOut();
    toast.success("Signed out. See you soon!");
    router.push("/");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
        <Logo compact={collapsed} />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft hover:bg-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setMobileOpen(false)}
            title={collapsed ? link.label : undefined}
            aria-current={isActive(link.href) ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              collapsed ? "justify-center" : ""
            } ${
              isActive(link.href)
                ? "bg-primary-light text-primary-dark"
                : "text-ink-soft hover:bg-slate-100 hover:text-ink"
            }`}
          >
            <link.icon className="h-5 w-5 shrink-0" aria-hidden />
            {!collapsed && <span>{link.label}</span>}
          </Link>
        ))}
      </nav>

      <div className="space-y-1 border-t border-slate-100 p-3">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          title={collapsed ? "Back to Home" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:bg-slate-100 hover:text-ink ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <Home className="h-5 w-5 shrink-0" aria-hidden />
          {!collapsed && <span>Back to Home</span>}
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          title={collapsed ? "Sign Out" : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-red-50 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="h-5 w-5 shrink-0" aria-hidden />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden border-r border-slate-200/70 bg-white transition-all lg:block ${
          collapsed ? "w-20" : "w-64 transition-colors"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">{sidebarContent}</aside>
        </div>
      )}

      <div className={`transition-all ${collapsed ? "lg:pl-20" : "lg:pl-64"}`}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/70 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-6 w-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden h-10 w-10 items-center justify-center rounded-lg text-ink-soft hover:bg-slate-100 hover:text-ink lg:flex"
            >
              <PanelLeft className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/" className="btn btn-ghost hidden sm:inline-flex">
              <Home className="h-4 w-4" aria-hidden />
              Home
            </Link>
            {user && (
              <div className="flex items-center gap-2.5">
                <div className="text-right">
                  <p className="max-w-36 truncate text-sm font-bold leading-tight text-ink">{user.name}</p>
                  <span className={`badge mt-0.5 ${ROLE_BADGE_CLASS[role]}`}>{ROLE_LABELS[role]}</span>
                </div>
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    {initials(user.name ?? "F")}
                  </span>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
