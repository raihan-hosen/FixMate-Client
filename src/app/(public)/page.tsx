import Link from "next/link";
import { ArrowRight, ShieldCheck, Wrench } from "lucide-react";

export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
        <Wrench className="h-8 w-8" aria-hidden />
      </span>
      <h1 className="mt-6 max-w-2xl text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        Home repairs, booked simply.
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
        From a cracked phone screen to a silent AC — verified local technicians,
        upfront prices, and repairs backed by FixMate.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/services" className="btn btn-primary px-6 py-3 text-base">
          Browse Services
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
        <Link href="/about" className="btn btn-outline px-6 py-3 text-base">
          How FixMate Works
        </Link>
      </div>
      <p className="mt-8 flex items-center gap-2 text-sm text-ink-soft">
        <ShieldCheck className="h-4 w-4 text-success" aria-hidden />
        Every technician is identity-checked and every booking is guaranteed.
      </p>
    </section>
  );
}
