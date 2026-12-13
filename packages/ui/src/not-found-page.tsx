import type { ReactNode } from "react";

export interface NotFoundPageProps {
  homeLink: ReactNode;
}

export function NotFoundPage({ homeLink }: NotFoundPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-muted p-4">
      <p className="font-bold text-7xl text-fg">404</p>
      <p className="mt-2 text-fg-muted text-lg">Page not found</p>
      <div className="mt-6">{homeLink}</div>
    </div>
  );
}

export const notFoundHomeLinkClassName =
  "inline-flex items-center justify-center rounded-lg bg-brand-500 px-6 py-2.5 font-semibold text-sm text-white shadow-sm transition-colors hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2";
