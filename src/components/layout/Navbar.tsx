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
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/70 shadow-[0_1px_24px_rgba(15,23,42,0.04)] backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/75">
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6" aria-label="Main">
        <div className="flex items-center gap-8">
          <Logo />
          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass(link.href)} aria-current={isActive(link.href) ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <DarkModeToggle />
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" aria-hidden />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/70 py-1 pl-1 pr-2.5 shadow-sm transition-all hover:border-primary/30 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/70"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="h-8 w-8 rounded-full object-cover ring-2 ring-white dark:ring-slate-800" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-cyan-500 text-xs font-bold text-white ring-2 ring-white dark:ring-slate-800">
                    {initials(user.name ?? "F")}
                  </span>
                )}
                <span className="hidden max-w-28 truncate text-sm font-semibold text-ink dark:text-slate-100 lg:block">
                  {user.name?.split(" ")[0]}
                </span>
                <ChevronDown className="h-4 w-4 text-ink-soft dark:text-slate-400" aria-hidden />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-slate-200/70 bg-white/95 p-2 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95" role="menu">
                  <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                    <p className="truncate text-sm font-bold text-ink dark:text-slate-100">{user.name}</p>
                    <p className="truncate text-xs text-ink-soft dark:text-slate-400">{user.email}</p>
                    {role && (
                      <span className={`badge mt-2 ${ROLE_BADGE_CLASS[role]}`}>{ROLE_LABELS[role]}</span>
                    )}
                  </div>
                  <Link
                    href={role ? DASHBOARD_HREF[role] : "/dashboard"}
                    role="menuitem"
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <LayoutDashboard className="h-4 w-4 text-ink-soft dark:text-slate-400" aria-hidden />
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <UserRound className="h-4 w-4 text-ink-soft dark:text-slate-400" aria-hidden />
                    Update Profile
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-danger transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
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
              <Link href="/sign-up" className="btn btn-primary shadow-sm shadow-primary/20">Sign Up</Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <DarkModeToggle />
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/70 bg-white/70 text-ink transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:bg-slate-800"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-slate-100/80 bg-white/95 px-4 pb-5 pt-3 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass(link.href)} aria-current={isActive(link.href) ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-slate-50/80 px-3 py-3 dark:bg-slate-900/60">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-slate-800" />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-cyan-500 text-xs font-bold text-white ring-2 ring-white dark:ring-slate-800">
                      {initials(user.name ?? "F")}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink dark:text-slate-100">{user.name}</p>
                    <p className="truncate text-xs text-ink-soft dark:text-slate-400">{user.email}</p>
                  </div>
                  {role && <span className={`badge ${ROLE_BADGE_CLASS[role]}`}>{ROLE_LABELS[role]}</span>}
                </div>
                <Link href={role ? DASHBOARD_HREF[role] : "/dashboard"} className="btn btn-outline w-full justify-start">
                  <LayoutDashboard className="h-4 w-4" aria-hidden /> Dashboard
                </Link>
                <Link href="/dashboard/profile" className="btn btn-outline w-full justify-start">
                  <UserRound className="h-4 w-4" aria-hidden /> Update Profile
                </Link>
                <button type="button" onClick={handleSignOut} className="btn w-full justify-start text-danger hover:bg-red-50 dark:hover:bg-red-950/30">
                  <LogOut className="h-4 w-4" aria-hidden /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link href="/sign-in" className="btn btn-outline flex-1">Sign In</Link>
                <Link href="/sign-up" className="btn btn-primary flex-1">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
