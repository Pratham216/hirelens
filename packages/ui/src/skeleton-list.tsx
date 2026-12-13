import { cn } from "@hirelens/client-utils/cn";

export type SkeletonListDensity = "page" | "table" | "cards";

export interface SkeletonListProps {
  density?: SkeletonListDensity;
  rows?: number;
  className?: string;
  message?: string;
}

export function SkeletonList({
  density = "page",
  rows = 5,
  className,
  message = "Loading…",
}: SkeletonListProps) {
  if (density === "table") {
    return (
      <div
        aria-busy="true"
        aria-label={message}
        className={cn("w-full", className)}
        role="status"
      >
        <span className="sr-only">{message}</span>
        <div className="border-border border-b bg-brand-50 px-4 py-3">
          <div className="h-4 w-1/3 animate-pulse rounded bg-surface-muted" />
        </div>
        {Array.from(
          { length: rows },
          (_, index) => `skeleton-row-${index}`
        ).map((rowKey) => (
          <div
            className="flex items-center gap-4 border-border border-b px-4 py-4"
            key={rowKey}
          >
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-surface-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 animate-pulse rounded bg-surface-muted" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-surface-muted" />
            </div>
            <div className="h-6 w-16 animate-pulse rounded-full bg-surface-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (density === "cards") {
    return (
      <div
        aria-busy="true"
        aria-label={message}
        className={cn(
          "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
          className
        )}
        role="status"
      >
        <span className="sr-only">{message}</span>
        {Array.from(
          { length: rows },
          (_, index) => `skeleton-card-${index}`
        ).map((cardKey) => (
          <div
            className="animate-pulse rounded-xl border border-border bg-white p-4"
            key={cardKey}
          >
            <div className="mb-3 h-4 w-1/2 rounded bg-surface-muted" />
            <div className="mb-2 h-8 w-1/3 rounded bg-surface-muted" />
            <div className="h-3 w-full rounded bg-surface-muted" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      aria-label={message}
      className={cn("flex min-h-screen flex-1 flex-col gap-4 p-6", className)}
      role="status"
    >
      <p className="text-fg-muted text-sm">{message}</p>
      <div className="h-8 w-56 animate-pulse rounded-lg bg-surface-muted" />
      <div className="h-48 w-full animate-pulse rounded-xl bg-surface-muted" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="h-28 animate-pulse rounded-xl bg-surface-muted" />
        <div className="h-28 animate-pulse rounded-xl bg-surface-muted" />
        <div className="h-28 animate-pulse rounded-xl bg-surface-muted" />
      </div>
    </div>
  );
}
