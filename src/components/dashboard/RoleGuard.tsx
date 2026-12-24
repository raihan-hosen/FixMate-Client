"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getDashboardPath, normalizeRole, type Role } from "@/lib/auth-redirect";

export default function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: Role[];
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = user ? normalizeRole(user.role) : null;

  const forbidden = Boolean(user && role && !allowedRoles.includes(role));

  useEffect(() => {
    // Never redirect while the session is still resolving (e.g. on reload) —
    // that would bounce logged-in users to /sign-in on every refresh.
    if (isPending) return;
    if (!user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname)}`);
    } else if (forbidden) {
      router.replace(getDashboardPath(role));
    }
  }, [isPending, user, forbidden, role, pathname, router]);

  if (isPending || !user || forbidden) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Checking your session">
        <LoaderCircle className="h-8 w-8 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  return <>{children}</>;
}
