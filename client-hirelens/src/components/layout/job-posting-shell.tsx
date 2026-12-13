import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { WizardProgress } from "@/components/feedback/wizard-progress";
import { Navbar } from "@/components/navigation/navbar";
import { paths } from "@/routes/route-paths";

/** Page frame shared by the three job-posting steps. */
export function JobPostingShell({
  step,
  title,
  subtitle,
  children,
}: {
  step: 1 | 2 | 3;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-surface-muted">
      <div className="mx-auto w-full max-w-7xl px-4 pt-22 pb-16 md:px-8">
        <div className="flex w-full items-center justify-between">
          <Navbar
            onNavigateToDashboard={() => navigate(paths.dashboard())}
            onPasswordChanged={() => navigate(paths.signIn())}
          />
        </div>
        <div>
          <WizardProgress successCount={step} />
        </div>
        <div className="mt-6 mb-5">
          <h1 className="font-bold text-2xl text-fg tracking-tight">{title}</h1>
          <p className="mt-1 text-fg-muted text-sm">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

/** White card used for each block on the job-posting pages. */
export function PostingCard({
  title,
  subtitle,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-border bg-white p-6 shadow-2xs ${className}`}
    >
      {title ? (
        <header className="mb-5">
          <h2 className="font-semibold text-fg text-lg">{title}</h2>
          {subtitle ? (
            <p className="mt-0.5 text-fg-muted text-sm">{subtitle}</p>
          ) : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}
