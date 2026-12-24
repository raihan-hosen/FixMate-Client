import Link from "next/link";
import { ArrowRight, Home, Package, Star, UserRound, Video } from "lucide-react";

export type ServiceMode = "onsite" | "pickup" | "remote";

export interface Service {
  _id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: ServiceMode;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: string;
  isAvailable: boolean;
  createdAt: string;
}

const MODE_LABELS: Record<ServiceMode, { label: string; icon: typeof Home }> = {
  onsite: { label: "At Your Home", icon: Home },
  pickup: { label: "Pickup & Drop", icon: Package },
  remote: { label: "Remote", icon: Video },
};

export interface RatingSummary {
  average: number;
  count: number;
}

export default function ServiceCard({ service, ratingSummary }: { service: Service; ratingSummary?: RatingSummary }) {
  const mode = MODE_LABELS[service.serviceMode] ?? MODE_LABELS.onsite;
  const ModeIcon = mode.icon;

  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="aspect-[16/10] w-full shrink-0 bg-slate-100">
        {service.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={service.image} alt={service.title} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-soft">No image</div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge badge-technician">{service.category}</span>
          <span className="badge badge-neutral">
            <ModeIcon className="h-3 w-3" aria-hidden />
            {mode.label}
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-ink">{service.title}</h3>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft">
          <UserRound className="h-4 w-4 shrink-0" aria-hidden />
          <span className="truncate">{service.technicianName}</span>
        </p>

        {ratingSummary && ratingSummary.count > 0 ? (
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-amber-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden />
            {ratingSummary.average.toFixed(1)} ({ratingSummary.count} review{ratingSummary.count === 1 ? "" : "s"})
          </p>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="text-sm text-ink-soft">
            From{" "}
            <span className="text-lg font-extrabold text-ink">${service.basePrice}</span>
          </p>
          <Link href={`/services/${service._id}`} className="btn btn-primary shrink-0">
            View Details
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
