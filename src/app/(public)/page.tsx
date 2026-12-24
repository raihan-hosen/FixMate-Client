import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  ClipboardList,
  Laptop,
  Refrigerator,
  Search,
  ShieldCheck,
  Smartphone,
  Snowflake,
  Tv,
  WashingMachine,
  Wrench,
  Zap,
} from "lucide-react";
import ServiceCard, { type Service } from "@/components/services/ServiceCard";
import { apiFetch } from "@/lib/api";

async function getFeaturedServices(): Promise<Service[]> {
  try {
    const res = await apiFetch<{ success: boolean; data: Service[] }>(
      "/services?sort=newest&limit=6",
      { cache: "no-store" },
    );
    return res.data ?? [];
  } catch {
    return [];
  }
}

const STEPS = [
  { icon: Search, title: "Find a Service", text: "Search by problem or browse categories to find the right repair." },
  { icon: ClipboardList, title: "Send a Request", text: "Pick a time, describe the issue, and book in under a minute." },
  { icon: Wrench, title: "Technician Fixes It", text: "A verified technician arrives, diagnoses, and repairs it properly." },
  { icon: BadgeDollarSign, title: "Pay After Completion", text: "You only pay once the job is done and you're happy with it." },
] as const;

const CATEGORIES = [
  { name: "Smartphone", icon: Smartphone },
  { name: "Laptop & PC", icon: Laptop },
  { name: "AC", icon: Snowflake },
  { name: "Refrigerator", icon: Refrigerator },
  { name: "TV", icon: Tv },
  { name: "Washing Machine", icon: WashingMachine },
  { name: "Electrical", icon: Zap },
] as const;

const STATS = [
  { value: "7", label: "repair categories" },
  { value: "100%", label: "pay after completion" },
  { value: "Verified", label: "technicians only" },
  { value: "7 days", label: "a week support" },
] as const;

export default async function HomePage() {
  const featured = await getFeaturedServices();
  let ratingSummaries: Record<string, { average: number; count: number }> = {};
  try {
    const res = await apiFetch<{
      success: boolean;
      data: Array<{ serviceId: string; rating: number }>;
    }>("/bookings/ratings", { cache: "no-store" });
    const map: Record<string, { sum: number; count: number }> = {};
    for (const item of res.data ?? []) {
      if (typeof item.rating !== "number") continue;
      const entry = map[item.serviceId] ?? { sum: 0, count: 0 };
      entry.sum += item.rating;
      entry.count += 1;
      map[item.serviceId] = entry;
    }
    ratingSummaries = Object.fromEntries(
      Object.entries(map).map(([id, v]) => [id, { average: v.sum / v.count, count: v.count }]),
    );
  } catch {
    ratingSummaries = {};
  }

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-amber-300/10 blur-3xl" />
        </div>
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-2 lg:pt-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-3 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur-sm dark:border-cyan-400/20 dark:bg-slate-900/60 dark:text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Trusted local repair, on your schedule
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Broken something?{" "}
            <span className="bg-gradient-to-r from-primary to-cyan-500 bg-clip-text text-transparent dark:from-cyan-300 dark:to-teal-300">
              We&apos;ll fix it.
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">
            Book a verified technician for phones, laptops and home appliances — pay only after the job is done.
          </p>

          <form action="/services" method="get" className="mt-8 flex max-w-lg gap-2" role="search">
            <label htmlFor="hero-search" className="sr-only">Search services</label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                id="hero-search"
                name="search"
                type="search"
                placeholder="Search services — try “AC repair”"
                className="input py-3 pl-11"
              />
            </div>
            <button type="submit" className="btn btn-primary px-5 py-3 text-base">Search</button>
          </form>

          <Link href="/services" className="btn btn-outline mt-4">
            Browse all services
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>

          <p className="mt-6 flex items-center gap-2 text-sm font-medium text-ink-soft">
            <ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden />
            Identity-checked technicians with upfront, honest pricing.
          </p>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-primary/20 via-transparent to-amber-300/20 blur-2xl" />
          <div className="overflow-hidden rounded-[2rem] border border-white/60 bg-slate-100 shadow-[0_20px_60px_rgba(15,23,42,0.12)] dark:border-slate-700/60 dark:bg-slate-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=1200&auto=format&fit=crop"
              alt="A FixMate technician repairing home electrical equipment"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
        </div>
      </section>

      {/* Featured services */}
      <section className="border-t border-slate-200/70 bg-white/60 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-ink">Featured services</h2>
              <p className="mt-2 text-ink-soft">The latest approved services from verified technicians.</p>
            </div>
            <Link href="/services" className="btn btn-ghost text-primary hover:text-primary-dark">
              View all services
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((service) => (
                <ServiceCard key={service._id} service={service} ratingSummary={ratingSummaries[service._id]} />
              ))}
            </div>
          ) : (
            <div className="card mt-10 px-6 py-14 text-center">
              <p className="font-semibold text-ink">No featured services right now</p>
              <p className="mt-1 text-sm text-ink-soft">New services are added every day — check back soon.</p>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-ink">How FixMate works</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-ink-soft">
          Four simple steps from broken to fixed.
        </p>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative text-center lg:text-left">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary lg:mx-0">
                <step.icon className="h-6 w-6" aria-hidden />
              </span>
              <p className="mt-1 text-xs font-bold text-primary">Step {i + 1}</p>
              <h3 className="mt-1 font-bold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Categories + Why choose us */}
      <section className="border-t border-slate-200/70 bg-white/60 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink">Popular categories</h2>
          <p className="mt-2 text-ink-soft">Whatever&apos;s broken, there&apos;s a specialist for it.</p>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            {CATEGORIES.map((category) => (
              <Link
                key={category.name}
                href={`/services?category=${encodeURIComponent(category.name)}`}
                className="card flex flex-col items-center gap-2.5 px-3 py-6 text-center transition-colors hover:border-primary/40 hover:bg-primary-light/50"
              >
                <category.icon className="h-7 w-7 text-primary" aria-hidden />
                <span className="text-sm font-bold text-ink">{category.name}</span>
              </Link>
            ))}
          </div>

          <div className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-ink">Why choose FixMate?</h2>
              <p className="mt-3 leading-relaxed text-ink-soft">
                No haggling, no guessing, no paying upfront for a promise. Every booking is
                handled by an identity-checked technician, priced before work begins, and
                paid for only when the repair is complete.
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-4">
              {STATS.map((stat) => (
                <div key={stat.label} className="card px-5 py-4 text-center sm:text-left">
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="text-2xl font-extrabold text-primary">{stat.value}</dd>
                  <dd className="mt-0.5 text-sm text-ink-soft">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
