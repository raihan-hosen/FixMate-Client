"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/auth-redirect";

/** /dashboard → the signed-in user's role dashboard (guard handles unauthenticated). */
export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(getDashboardPath(session.user.role));
    }
  }, [isPending, session, router]);

  return (
    <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label="Loading">
      <LoaderCircle className="h-8 w-8 animate-spin text-primary" aria-hidden />
    </div>
  );
}
