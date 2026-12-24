import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { Logo } from "./Navbar";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Sign In", href: "/sign-in" },
  { label: "Sign Up", href: "/sign-up" },
] as const;

const CATEGORIES = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
] as const;

/** New X logo (X Corp brand mark). */
export function XLogo({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

const SOCIALS = [
  { label: "FixMate on X", href: "https://x.com", icon: <XLogo /> },
  { label: "FixMate on Facebook", href: "https://facebook.com", icon: <Facebook className="h-4 w-4" aria-hidden /> },
  { label: "FixMate on Instagram", href: "https://instagram.com", icon: <Instagram className="h-4 w-4" aria-hidden /> },
  { label: "FixMate on YouTube", href: "https://youtube.com", icon: <Youtube className="h-4 w-4" aria-hidden /> },
] as const;

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
            Trusted technicians for your phone, laptop and home appliances —
            booked in minutes, fixed with care.
          </p>
          <div className="flex gap-2">
            {SOCIALS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-ink-soft transition-colors hover:bg-primary hover:text-white"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Quick links">
          <h3 className="text-sm font-bold text-ink">Quick Links</h3>
          <ul className="mt-4 space-y-2.5">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-ink-soft transition-colors hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Popular categories">
          <h3 className="text-sm font-bold text-ink">Popular Categories</h3>
          <ul className="mt-4 space-y-2.5">
            {CATEGORIES.map((category) => (
              <li key={category}>
                <Link
                  href={`/services?category=${encodeURIComponent(category)}`}
                  className="text-sm text-ink-soft transition-colors hover:text-primary"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-bold text-ink">Get in Touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-ink-soft">
            <li>
              <a href="mailto:support@fixmate.com" className="flex items-center gap-2.5 transition-colors hover:text-primary">
                <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                support@fixmate.com
              </a>
            </li>
            <li>
              <a href="tel:+8801700000000" className="flex items-center gap-2.5 transition-colors hover:text-primary">
                <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                +880 1700-000000
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              <span>House 12, Road 5, Dhanmondi<br />Dhaka 1205, Bangladesh</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 text-center text-sm text-ink-soft sm:px-6">
          © {new Date().getFullYear()} FixMate. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
