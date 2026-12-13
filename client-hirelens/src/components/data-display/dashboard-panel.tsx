import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function DashboardPanel({
  title,
  subtitle,
  badge,
  footerLink,
  children,
}: {
  title: string;
  subtitle: string;
  badge?: ReactNode;
  footerLink?: { to: string; label: string };
  children: ReactNode;
}) {
  return (
    <section className="flex h-full flex-col rounded-2xl border border-border bg-white shadow-2xs">
      <header className="flex min-h-[4.75rem] items-start justify-between gap-3 border-border border-b px-5 py-4">
        <div>
          <h2 className="font-semibold text-fg text-lg">{title}</h2>
          <p className="text-fg-muted text-sm">{subtitle}</p>
        </div>
        {badge}
      </header>
      <div className="flex-1">{children}</div>
      {footerLink ? (
        <footer className="border-border border-t px-5 py-3">
          <Link
            className="inline-flex items-center gap-1.5 font-medium text-brand-600 text-sm hover:text-brand-700"
            to={footerLink.to}
          >
            {footerLink.label}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </footer>
      ) : null}
    </section>
  );
}

export function PanelSkeleton() {
  return (
    <div className="space-y-3 p-5">
      {[0, 1, 2].map((i) => (
        <div className="h-12 animate-pulse rounded-lg bg-fg-muted/10" key={i} />
      ))}
    </div>
  );
}
