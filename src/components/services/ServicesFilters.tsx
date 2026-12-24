"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

import { SERVICE_CATEGORIES } from "@/lib/serviceConstants";

const MODE_OPTIONS = [
  { value: "", label: "All Modes" },
  { value: "onsite", label: "Home Visit" },
  { value: "pickup", label: "Shop Drop-off" },
] as const;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
] as const;

interface ServicesFiltersProps {
  initialSearch: string;
  initialCategory: string;
  initialServiceMode: string;
  initialSort: string;
}

export default function ServicesFilters({
  initialSearch,
  initialCategory,
  initialServiceMode,
  initialSort,
}: ServicesFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(initialSearch);
  const firstRender = useRef(true);

  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  // Debounce search input → URL (skip the initial mount).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      if (search !== initialSearch) updateParams({ search: search.trim() });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const pillClass = (active: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
      active ? "bg-primary text-white" : "bg-white text-ink-soft ring-1 ring-slate-200 hover:text-primary hover:ring-primary/40"
    }`;

  return (
    <div className="card space-y-4 p-4 sm:p-5">
      <div className="relative">
        <label htmlFor="service-search" className="sr-only">Search services</label>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          id="service-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by service name or category..."
          className="input py-2.5 pl-11"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
        <button type="button" className={pillClass(!initialCategory)} onClick={() => updateParams({ category: "" })}>
          All
        </button>
        {SERVICE_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={pillClass(initialCategory === category)}
            onClick={() => updateParams({ category })}
            aria-pressed={initialCategory === category}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="service-mode" className="sr-only">Service mode</label>
          <select
            id="service-mode"
            className="input"
            value={initialServiceMode}
            onChange={(e) => updateParams({ serviceMode: e.target.value })}
          >
            {MODE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label htmlFor="service-sort" className="sr-only">Sort services</label>
          <select
            id="service-sort"
            className="input"
            value={initialSort}
            onChange={(e) => updateParams({ sort: e.target.value === "newest" ? "" : e.target.value })}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
