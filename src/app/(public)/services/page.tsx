import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SearchX } from "lucide-react";
import ServiceCard from "@/components/services/ServiceCard";
import ServicesFilters from "@/components/services/ServicesFilters";
import { SERVICE_CATEGORIES } from "@/lib/serviceConstants";
import { apiFetch } from "@/lib/api";

export const metadata: Metadata = {
  title: "Services — FixMate",
  description: "Browse verified repair services and book a technician near you.",
};

type SearchParams = Record<string, string | string[] | undefined>;

const MODES = ["onsite", "pickup", "remote"] as const;
const SORTS = ["newest", "price_asc", "price_desc"] as const;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function sanitize(params: SearchParams) {
  const search = first(params.search).trim();
  const categoryRaw = first(params.category);
  const category = (SERVICE_CATEGORIES as readonly string[]).includes(categoryRaw) ? categoryRaw : "";
  const modeRaw = first(params.serviceMode);
  const serviceMode = (MODES as readonly string[]).includes(modeRaw) ? modeRaw : "";
  const sortRaw = first(params.sort);
  const sort = (SORTS as readonly string[]).includes(sortRaw) ? sortRaw : "newest";

  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (category) query.set("category", category);
  if (serviceMode) query.set("serviceMode", serviceMode);
  if (sort !== "newest") query.set("sort", sort);

  return { search, category, serviceMode, sort, queryString: query.toString() };
}

function ServicesSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading services" aria-busy="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="card animate-pulse space-y-3 overflow-hidden p-5">
          <div className="h-36 rounded-xl bg-slate-200" />
          <div className="h-4 w-1/3 rounded bg-slate-200" />
          <div className="h-5 w-3/4 rounded bg-slate-200" />
          <div className="h-4 w-1/2 rounded bg-slate-200" />
          <div className="h-9 w-2/5 rounded-lg bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

async function ServicesResults({ queryString }: { queryString: string }) {
  let services: Awaited<ReturnType<typeof fetchServices>> = [];
  try {
    services = await fetchServices(queryString);
  } catch {
    services = [];
  }

  if (services.length === 0) {
    return (
      <div className="card px-6 py-16 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
          <SearchX className="h-7 w-7" aria-hidden />
        </span>
        <h2 className="mt-4 text-lg font-bold text-ink">No services found</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink-soft">
          Nothing matches your current search and filters. Try a different term, or clear everything and start over.
        </p>
        <Link href="/services" className="btn btn-primary mt-5">
          Reset Filters
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-5 text-sm text-ink-soft" aria-live="polite">
        {services.length} {services.length === 1 ? "service" : "services"} found
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <ServiceCard key={service._id} service={service} />
        ))}
      </div>
    </>
  );
}

async function fetchServices(queryString: string) {
  const res = await apiFetch<{ success: boolean; data: import("@/components/services/ServiceCard").Service[] }>(
    `/services${queryString ? `?${queryString}` : ""}`,
    { cache: "no-store" },
  );
  return res.data ?? [];
}

export default async function ServicesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = sanitize(await searchParams);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Browse services</h1>
      <p className="mt-2 text-ink-soft">Verified technicians, upfront prices, pay after completion.</p>

      <div className="mt-8">
        <Suspense fallback={null}>
          <ServicesFilters
            initialSearch={params.search}
            initialCategory={params.category}
            initialServiceMode={params.serviceMode}
            initialSort={params.sort}
          />
        </Suspense>
      </div>

      <div className="mt-8">
        <Suspense fallback={<ServicesSkeleton />}>
          <ServicesResults queryString={params.queryString} />
        </Suspense>
      </div>
    </section>
  );
}
