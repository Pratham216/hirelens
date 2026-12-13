export function RouteLoadingFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page content"
      className="flex min-h-screen flex-1 flex-col gap-4 p-6"
      role="status"
    >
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
