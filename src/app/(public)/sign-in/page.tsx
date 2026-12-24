"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { signIn, useSession } from "@/lib/auth-client";
import { getDashboardPath, getSafeCallbackUrl, isValidEmail } from "@/lib/auth-redirect";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));

  // Already logged in → callback URL or role dashboard.
  useEffect(() => {
    if (session?.user) {
      router.replace(callbackUrl ?? getDashboardPath(session.user.role));
    }
  }, [session, callbackUrl, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!isValidEmail(email)) return toast.error("Please enter a valid email address.");
    if (!password) return toast.error("Please enter your password.");

    setSubmitting(true);
    const { data, error } = await signIn.email({ email: email.trim(), password });
    setSubmitting(false);
    if (error) {
      toast.error(error.message || "Invalid email or password.");
      return;
    }
    toast.success("Welcome back!");
    router.push(callbackUrl ?? getDashboardPath(data?.user?.role));
    router.refresh();
  }

  if (isPending || session?.user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
        <LoaderCircle className="h-8 w-8 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  return (
    <section className="mx-auto w-full max-w-md px-4 py-14 sm:px-6">
      <div className="card p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Welcome back</h1>
        <p className="mt-1.5 text-sm text-ink-soft">Sign in to book, track and manage your repairs.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink">Email</label>
            <input id="email" type="email" className="input" placeholder="you@example.com" autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} required />
            {touched && !isValidEmail(email) && (
              <p className="mt-1.5 text-sm text-danger">{email ? "Enter a valid email address." : "Email is required."}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink">Password</label>
            <div className="relative">
              <input id="password" type={showPassword ? "text" : "password"} className="input pr-11" placeholder="Your password"
                autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink">
                {showPassword ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
              </button>
            </div>
            {touched && !password && <p className="mt-1.5 text-sm text-danger">Password is required.</p>}
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary w-full py-3 text-base">
            {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : null}
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-soft">
          New to FixMate?{" "}
          <Link href="/sign-up" className="font-semibold text-primary hover:underline">Create an account</Link>
        </p>
      </div>
    </section>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
          <LoaderCircle className="h-8 w-8 animate-spin text-primary" aria-hidden />
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
