import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  iconClassName?: string;
}

export default function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  iconClassName = "bg-primary-light text-primary",
}: StatsCardProps) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconClassName}`}>
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink-soft">{title}</p>
        <p className="truncate text-2xl font-extrabold text-ink">{value}</p>
        {description && <p className="truncate text-xs text-ink-soft">{description}</p>}
      </div>
    </div>
  );
}
