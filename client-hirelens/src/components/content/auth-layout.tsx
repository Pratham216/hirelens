import type React from "react";
import { useInAuthShell } from "@/components/content/auth-shell";

export interface AuthLayoutProps {
  children: React.ReactNode;
  banner: React.ReactNode;
}

/** Split screen: brand panel on the left, the form on the right. */
export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, banner }) => {
  // Inside AuthShell the frame and brand panel already exist.
  if (useInAuthShell()) {
    return <>{children}</>;
  }
  return (
  <div className="grid min-h-screen bg-white md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
    {banner}
    <main className="relative flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md [&_form]:w-full">{children}</div>
      <p className="absolute bottom-6 text-center text-fg-muted text-xs">
        Decision support only. HireLens never rejects a candidate on its own.
      </p>
    </main>
  </div>
  );
};
