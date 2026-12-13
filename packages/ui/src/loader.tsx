import { Loader2 } from "lucide-react";

export interface LoaderProps {
  message?: string;
  className?: string;
  fullPage?: boolean;
  overlay?: boolean;
}

export function Loader({
  message = "Loading...",
  className = "",
  fullPage = true,
  overlay = false,
}: LoaderProps) {
  if (overlay) {
    return (
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-overlay/50 p-4 ${className}`}
      >
        <div className="rounded-xl bg-surface p-8 shadow-2xl">
          <div className="text-center">
            <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-brand-500" />
            <p className="font-medium text-fg-muted text-lg">{message}</p>
          </div>
        </div>
      </div>
    );
  }

  const containerClasses = fullPage
    ? "min-h-screen w-full flex items-center justify-center py-12"
    : "w-full flex items-center justify-center py-12 min-h-100";

  return (
    <div className={`${containerClasses} ${className}`}>
      <div className="text-center">
        <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-brand-500" />
        <p className="text-fg text-lg">{message}</p>
      </div>
    </div>
  );
}
