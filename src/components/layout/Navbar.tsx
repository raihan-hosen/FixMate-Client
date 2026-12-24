"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { DarkModeToggle } from "@/components/layout/DarkModeToggle";
import { toast } from "sonner";
import { signOut, useSession } from "@/lib/auth-client";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
] as const;

type Role = "customer" | "technician" | "admin";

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

const DASHBOARD_HREF: Record<Role, string> = {
  customer: "/dashboard/customer",
  technician: "/dashboard/technician",
  admin: "/dashboard/admin",
};

function normalizeRole(role: unknown): Role {
  return role === "technician" || role === "admin" ? role : "customer";
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="FixMate home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
        <Wrench className="h-5 w-5" aria-hidden />
      </span>
      {!compact && (
        <span className="text-lg font-extrabold tracking-tight text-ink">
          Fix<span className="text-primary">Mate</span>
        </span>
      )}
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const user = session?.user;
  const role = user ? normalizeRole(user.role) : null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function handleSignOut() {
    await signOut();
    toast.success("Signed out. See you soon!");
    router.push("/");
    router.refresh();
  }

  const linkClass = (href: string) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive(href) ? "bg-primary-light text-primary-dark" : "text-ink-soft hover:bg-slate-100 hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur md:backdrop-blur">
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6" aria-label="Main">
        <Logo />

        <DarkModeToggle />

        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)} aria-current={isActive(link.href) ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-100" aria-hidden />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <DarkModeToggle />
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-slate-100"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    {initials(user.name ?? "F")}
                  </span>
                )}
                <span className="hidden max-w-28 truncate text-sm font-semibold text-ink lg:block">
                  {user.name?.split(" ")[0]}
                </span>
                <ChevronDown className="h-4 w-4 text-ink-soft" aria-hidden />
              </button>

              {menuOpen && (
                <div className="card absolute right-0 top-full mt-2 w-64 p-2 shadow-lg" role="menu">
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-ink-soft">{user.email}</p>
                    {role && (
                      <span className={`badge mt-2 ${ROLE_BADGE_CLASS[role]}`}>{ROLE_LABELS[role]}</span>
                    )}
                  </div>
                  <Link
                    href={role ? DASHBOARD_HREF[role] : "/dashboard"}
                    role="menuitem"
                    className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-slate-100"
                  >
                    <LayoutDashboard className="h-4 w-4 text-ink-soft" aria-hidden />
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-slate-100"
                  >
                    <UserRound className="h-4 w-4 text-ink-soft" aria-hidden />
                    Update Profile
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-danger hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/sign-in" className="btn btn-ghost">Sign In</Link>
              <Link href="/sign-up" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-slate-100 md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 pb-5 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass(link.href)} aria-current={isActive(link.href) ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-1">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="h-9 w-9 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                      {initials(user.name ?? "F")}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-ink-soft">{user.email}</p>
                  </div>
                  {role && <span className={`badge ${ROLE_BADGE_CLASS[role]}`}>{ROLE_LABELS[role]}</span>}
                </div>
                <Link href={role ? DASHBOARD_HREF[role] : "/dashboard"} className="btn btn-outline w-full justify-start">
                  <LayoutDashboard className="h-4 w-4" aria-hidden /> Dashboard
                </Link>
                <Link href="/dashboard/profile" className="btn btn-outline w-full justify-start">
                  <UserRound className="h-4 w-4" aria-hidden /> Update Profile
                </Link>
                <button type="button" onClick={handleSignOut} className="btn w-full justify-start text-danger hover:bg-red-50">
                  <LogOut className="h-4 w-4" aria-hidden /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link href="/sign-in" className="btn btn-outline flex-1">Sign In</Link>
                <Link href="/sign-up" className="btn btn-primary flex-1">Sign Up</Link>
                <DarkModeToggle />
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
