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
  const skip = Number(first(params.skip));

  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (category) query.set("category", category);
  if (serviceMode) query.set("serviceMode", serviceMode);
  if (sort !== "newest") query.set("sort", sort);
  if (Number.isInteger(skip) && skip >= 0) query.set("skip", String(skip));

  return { search, category, serviceMode, sort, skip, queryString: query.toString() };
}

function ServicesSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading services" aria-busy="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl bg-slate-100/80 backdrop-blur p-4 animate-pulse">
          <div className="h-36 rounded-xl bg-slate-100" />
          <div className="h-4 w-1/3 rounded bg-slate-100" />
          <div className="h-5 w-3/4 rounded bg-slate-100" />
          <div className="h-4 w-1/2 rounded bg-slate-100" />
          <div className="h-9 w-2/5 rounded-lg bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

async function getRatingSummaries(): Promise<Record<string, { average: number; count: number }>> {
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
    return Object.fromEntries(
      Object.entries(map).map(([id, v]) => [id, { average: v.sum / v.count, count: v.count }]),
    );
  } catch {
    return {};
  }
}

async function ServicesResults({ queryString }: { queryString: string }) {
  let services: Awaited<ReturnType<typeof fetchServices>> = [];
  try {
    services = await fetchServices(queryString);
  } catch {
    services = [];
  }
  const ratingSummaries = await getRatingSummaries();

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
          <ServiceCard key={service._id} service={service} ratingSummary={ratingSummaries[service._id]} />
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

/** Pagination component for services browse. */
function ServicesPagination({ skip, total }: { skip: number; total: number }) {
  const pageSize = 6;
  const totalPages = Math.ceil(total / pageSize);
  const currentPage = Math.floor(skip / pageSize) + 1;

  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <nav aria-label="Services pagination" className="mt-6">
      {hasPrev && (
        <Link
          href={`/services?${new URLSearchParams({
            search: first(params.search),
            category: first(params.category),
            serviceMode: first(params.serviceMode),
            sort: first(params.sort),
            skip: String(Math.max(0, skip - pageSize)),
          })}`}
          className="btn btn-ghost text-sm">
            Previous
        </Link>
      )}
      {hasNext && (
        <Link
          href={`/services?${new URLSearchParams({
            search: first(params.search),
            category: first(params.category),
            serviceMode: first(params.serviceMode),
            sort: first(params.sort),
            skip: String(skip + pageSize),
          })}`}
          className="btn btn-ghost text-sm">
            Next
        </Link>
      )}
    </nav>
  );
}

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
