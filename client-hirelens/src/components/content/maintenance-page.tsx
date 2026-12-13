import type React from "react";

export const MaintenancePage: React.FC = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-fg px-4 text-surface-muted">
      <div className="max-w-md text-center">
        <h1 className="mb-3 font-semibold text-3xl tracking-tight">
          HireLens is under maintenance
        </h1>
        <p className="mb-6 text-border-strong text-sm">
          We&apos;re performing some scheduled updates to improve your
          experience. Your data is safe, and the app will be back online
          shortly.
        </p>
        <p className="text-fg-muted text-xs">
          Please check back in a few minutes. Thanks for your patience.
        </p>
      </div>
    </div>
  );
};
