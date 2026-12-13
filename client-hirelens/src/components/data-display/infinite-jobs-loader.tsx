import { SecondaryButton } from "@/components/primitives/secondary-button";
import { useInfiniteScrollRef } from "@/hooks/device/use-view";

export interface ClientJobsInfiniteState {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}

export function InfiniteJobsLoader({
  total,
  loaded,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: ClientJobsInfiniteState & { total: number; loaded: number }) {
  const sentinelRef = useInfiniteScrollRef({
    isLoading: isFetchingNextPage,
    hasNextPage,
    fetchNextPage: onLoadMore,
  });

  return (
    <div className="flex flex-col items-center gap-2 py-6">
      {hasNextPage ? (
        <div aria-hidden="true" className="h-px w-full" ref={sentinelRef} />
      ) : null}
      {isFetchingNextPage ? (
        <div className="flex items-center gap-2 text-fg-muted text-sm">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          Loading more jobs…
        </div>
      ) : null}
      {!isFetchingNextPage && hasNextPage ? (
        <>
          <SecondaryButton onClick={onLoadMore} type="button">
            Load more jobs
          </SecondaryButton>
          <p className="text-fg-muted text-xs">
            Showing {loaded} of {total}
          </p>
        </>
      ) : null}
      {isFetchingNextPage || hasNextPage ? null : (
        <p className="text-center text-fg-muted text-sm">
          Showing {loaded} of {total} jobs
        </p>
      )}
    </div>
  );
}
