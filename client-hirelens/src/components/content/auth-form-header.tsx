import { ArrowLeft, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { paths } from "@/routes/route-paths";

/** Icon, title and subtitle at the top of the smaller auth forms. */
export function AuthFormHeader({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: ReactNode;
}) {
  return (
    <div className="mb-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
        <Icon aria-hidden="true" className="h-6 w-6" />
      </span>
      <h1 className="mt-5 font-bold text-3xl text-fg tracking-tight">{title}</h1>
      <p className="mt-2 text-fg-muted text-sm leading-relaxed">{subtitle}</p>
    </div>
  );
}

export function BackToSignIn() {
  return (
    <Link
      className="group mt-8 inline-flex items-center gap-1.5 font-medium text-fg-muted text-sm hover:text-fg"
      to={paths.signIn()}
    >
      <ArrowLeft
        aria-hidden="true"
        className="h-4 w-4 transition-transform group-hover:-translate-x-0.5"
      />
      Back to sign in
    </Link>
  );
}
