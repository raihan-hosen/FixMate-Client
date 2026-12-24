import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Clock3,
  Home,
  MapPin,
  Package,
  ShieldCheck,
  UserRound,
  Video,
  Wallet,
} from "lucide-react";
import { API_URL } from "@/lib/api";
import type { Service } from "@/components/services/ServiceCard";
import RequestRepairModal from "@/components/services/RequestRepairModal";

interface ServiceDetails extends Service {
  technician: {
    name: string;
    image: string;
    area: string;
    bio: string;
  };
}

async function getService(id: string): Promise<ServiceDetails | null> {
  try {
    const res = await fetch(`${API_URL}/services/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { success: boolean; data: ServiceDetails };
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const service = await getService(id);
  return {
    title: service ? `${service.title} — FixMate` : "Service — FixMate",
    description: service?.description,
  };
}

const MODE_LABELS: Record<Service["serviceMode"], { label: string; icon: typeof Home }> = {
  onsite: { label: "At Your Home", icon: Home },
  pickup: { label: "Pickup & Drop-off", icon: Package },
  remote: { label: "Remote Session", icon: Video },
};

export default async function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = await getService(id);
  if (!service) notFound();

  const mode = MODE_LABELS[service.serviceMode] ?? MODE_LABELS.onsite;
  const ModeIcon = mode.icon;
  const technician = service.technician;

  const facts = [
    { icon: Wallet, label: "Starting price", value: `$${service.basePrice}` },
    { icon: Clock3, label: "Estimated duration", value: service.estimatedDuration },
    { icon: ModeIcon, label: "Service mode", value: mode.label },
    { icon: MapPin, label: "Service area", value: service.serviceArea },
  ];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Link href="/services" className="btn btn-ghost -ml-2">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to Services
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl bg-slate-100">
          {service.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={service.image} alt={service.title} className="aspect-[16/11] w-full object-cover" />
          ) : (
            <div className="flex aspect-[16/11] w-full items-center justify-center text-ink-soft">No image available</div>
          )}
        </div>

        <div>
          <span className="badge badge-technician">{service.category}</span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{service.title}</h1>
          <p className="mt-4 leading-relaxed text-ink-soft">{service.description}</p>

          <dl className="mt-8 grid grid-cols-2 gap-4">
            {facts.map((fact) => (
              <div key={fact.label} className="card px-4 py-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                  <fact.icon className="h-4 w-4 text-primary" aria-hidden />
                  {fact.label}
                </dt>
                <dd className="mt-1 font-bold text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8">
            <RequestRepairModal serviceId={service._id} serviceTitle={service.title} />
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm font-medium text-ink-soft">
            <ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden />
            Pay only after the repair is complete.
          </p>
        </div>
      </div>

      <div className="card mt-10 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:gap-6">
        {technician.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={technician.image} alt="" className="h-20 w-20 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
            <UserRound className="h-9 w-9" aria-hidden />
          </span>
        )}
        <div>
          <p className="text-sm font-bold text-primary">Your technician</p>
          <h2 className="mt-0.5 text-xl font-extrabold text-ink">{technician.name}</h2>
          {technician.area && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
              <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              {technician.area}
            </p>
          )}
          {technician.bio && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{technician.bio}</p>}
        </div>
      </div>
    </section>
  );
}
