"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, LoaderCircle, UserRound, Wrench, X } from "lucide-react";
import { toast } from "sonner";
import { signUp, useSession } from "@/lib/auth-client";
import { getDashboardPath, isValidEmail, type Role } from "@/lib/auth-redirect";

type SignupRole = Exclude<Role, "admin">;

const PASSWORD_RULES = [
  { label: "At least 6 characters", test: (p: string) => p.length >= 6 },
  { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
] as const;

const ROLE_OPTIONS: { value: SignupRole; label: string; description: string; icon: typeof UserRound }[] = [
  { value: "customer", label: "Customer", description: "I need help fixing things", icon: UserRound },
  { value: "technician", label: "Technician", description: "I offer repair services", icon: Wrench },
];

export default function SignUpPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<SignupRole>("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Already logged in → go to dashboard.
  useEffect(() => {
    if (session?.user) router.replace(getDashboardPath(session.user.role));
  }, [session, router]);

  const passwordErrors = PASSWORD_RULES.filter((r) => !r.test(password)).map((r) => r.label);
  const showPasswordErrors = touched || password.length > 0;
  const fieldError = (msg?: string) => (touched && msg ? <p className="mt-1.5 text-sm text-danger">{msg}</p> : null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!name.trim()) return toast.error("Please enter your full name.");
    if (!isValidEmail(email)) return toast.error("Please enter a valid email address.");
    if (passwordErrors.length > 0)
      return toast.error(`Password needs: ${passwordErrors.join(", ")}.`);

    setSubmitting(true);
    const { error } = await signUp.email({ name: name.trim(), email: email.trim(), password, role });
    setSubmitting(false);
    if (error) {
      toast.error(error.message || "Could not create your account. Please try again.");
      return;
    }
    toast.success("Account created — welcome to FixMate!");
    router.push(getDashboardPath(role));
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
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Create your account</h1>
        <p className="mt-1.5 text-sm text-ink-soft">Book repairs or offer your skills — it takes a minute.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-ink">Full Name</label>
            <input id="name" className="input" placeholder="e.g. Nusrat Jahan" autoComplete="name"
              value={name} onChange={(e) => setName(e.target.value)} required />
            {fieldError(!name.trim() ? "Name is required." : undefined)}
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink">Email</label>
            <input id="email" type="email" className="input" placeholder="you@example.com" autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} required />
            {fieldError(email && !isValidEmail(email) ? "Enter a valid email address." : !email ? "Email is required." : undefined)}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink">Password</label>
            <div className="relative">
              <input id="password" type={showPassword ? "text" : "password"} className="input pr-11" placeholder="Create a password"
                autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink">
                {showPassword ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
              </button>
            </div>
            {showPasswordErrors && (
              <ul className="mt-2 space-y-1">
                {PASSWORD_RULES.map((rule) => (
                  <li key={rule.label} className={`flex items-center gap-1.5 text-xs ${rule.test(password) ? "text-success" : "text-danger"}`}>
                    {rule.test(password) ? <Check className="h-3.5 w-3.5" aria-hidden /> : <X className="h-3.5 w-3.5" aria-hidden />}
                    {rule.label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-ink">I am joining as</legend>
            <div className="grid grid-cols-2 gap-3">
              {ROLE_OPTIONS.map((option) => (
                <label key={option.value} className="cursor-pointer">
                  <input type="radio" name="role" value={option.value} checked={role === option.value}
                    onChange={() => setRole(option.value)} className="peer sr-only" />
                  <span className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 px-3 py-4 text-center transition-colors peer-checked:border-primary peer-checked:bg-primary-light peer-checked:text-primary-dark hover:border-slate-300">
                    <option.icon className="h-6 w-6" aria-hidden />
                    <span className="text-sm font-bold">{option.label}</span>
                    <span className="text-xs text-ink-soft">{option.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="submit" disabled={submitting} className="btn btn-primary w-full py-3 text-base">
            {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : null}
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-soft">
          Already have an account?{" "}
          <Link href="/sign-in" className="font-semibold text-primary hover:underline">Sign In</Link>
        </p>
      </div>
    </section>
  );
}
