import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  ClipboardList,
  LayoutDashboard,
  ShieldCheck,
  UserRound,
  Wrench,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About — FixMate",
  description: "FixMate connects you with verified local technicians and lets you pay only after the repair is done.",
};

const WORKFLOW = [
  {
    icon: ClipboardList,
    title: "Book in a minute",
    text: "Find a service, pick a time that suits you, and describe the problem. Your request goes straight to a verified technician.",
  },
  {
    icon: Wrench,
    title: "The repair gets done",
    text: "The technician diagnoses the issue, agrees the final price with you before starting, and fixes it on the spot wherever possible.",
  },
  {
    icon: BadgeDollarSign,
    title: "Pay after completion",
    text: "Nothing is charged upfront. You pay only when the job is finished and you're happy with the result — no surprises, no pressure.",
  },
] as const;

const ROLES = [
  {
    icon: UserRound,
    title: "For Customers",
    points: [
      "Verified technicians across 7 repair categories",
      "Upfront starting prices before you book",
      "Pay only after the repair is complete",
      "Track every booking from request to done",
    ],
  },
  {
    icon: Wrench,
    title: "For Technicians",
    points: [
      "List your services and set your own prices",
      "Steady stream of jobs in your area",
      "Manage availability and requests in one dashboard",
      "Get paid reliably after every completed job",
    ],
  },
  {
    icon: LayoutDashboard,
    title: "For Admins",
    points: [
      "Approve services before they go live",
      "Oversee bookings, technicians and payments",
      "Keep quality high across the whole platform",
    ],
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto w-full max-w-4xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Repairs you can trust, without the runaround.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">
          FixMate was built on a simple frustration: getting anything fixed meant
          calling around, haggling over price, and paying before anyone showed up.
          We connect you with verified local technicians for phones, laptops and
          home appliances — with honest pricing and a simple promise: you pay only
          after the job is done properly.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/services" className="btn btn-primary px-6 py-3 text-base">
            Browse Services
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link href="/sign-up" className="btn btn-outline px-6 py-3 text-base">
            Join FixMate
          </Link>
        </div>
      </section>

      <section className="border-t border-slate-200/70 bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-ink">
            Pay after the service, not before
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-ink-soft">
            The workflow is deliberately simple — and it protects everyone.
          </p>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {WORKFLOW.map((step, i) => (
              <div key={step.title} className="text-center md:text-left">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary md:mx-0">
                  <step.icon className="h-6 w-6" aria-hidden />
                </span>
                <p className="mt-3 text-xs font-bold text-primary">Step {i + 1}</p>
                <h3 className="mt-1 text-lg font-bold text-ink">{step.title}</h3>
                <p className="mt-1.5 leading-relaxed text-ink-soft">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-ink">
          One platform, built for everyone
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {ROLES.map((role) => (
            <article key={role.title} className="card flex h-full flex-col p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
                <role.icon className="h-6 w-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-bold text-ink">{role.title}</h3>
              <ul className="mt-3 space-y-2.5">
                {role.points.map((point) => (
                  <li key={point} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <p className="mx-auto mt-16 max-w-2xl text-center leading-relaxed text-ink-soft">
          Whether your screen just cracked, your AC stopped cooling, or you fix
          appliances for a living — FixMate keeps the trust part handled, so the
          repair part is all that&apos;s left.
        </p>
      </section>
    </>
  );
}
