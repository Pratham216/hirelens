import { cn } from "@hirelens/client-utils/cn";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

export interface NumberedPaginationControlsProps {
  variant?: "numbered";
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  maxVisiblePages?: number;
}

export interface SimplePaginationControlsProps {
  variant: "simple";
  currentPage: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export type PaginationControlsProps =
  | NumberedPaginationControlsProps
  | SimplePaginationControlsProps;

function NumberedPaginationControls({
  currentPage,
  totalPages,
  onPageChange,
  isLoading,
  maxVisiblePages = 5,
}: NumberedPaginationControlsProps) {
  const total = Math.max(1, totalPages);
  const windowSize = Math.max(1, Math.floor(maxVisiblePages));
  const halfWindow = Math.floor(windowSize / 2);

  let startPage = Math.max(1, currentPage - halfWindow);
  const endPage = Math.min(total, startPage + windowSize - 1);

  if (endPage - startPage < windowSize - 1) {
    startPage = Math.max(1, endPage - (windowSize - 1));
  }

  const pages = Array.from(
    { length: endPage - startPage + 1 },
    (_, i) => startPage + i
  );

  return (
    <div className="flex items-center gap-1.5">
      <button
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface p-0 transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-30"
        disabled={currentPage === 1 || isLoading}
        onClick={() => onPageChange(1)}
        title="First Page"
        type="button"
      >
        <ChevronsLeft className="h-4 w-4 text-fg" />
      </button>

      <button
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface p-0 transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-30"
        disabled={currentPage === 1 || isLoading}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        title="Previous Page"
        type="button"
      >
        <ChevronLeft className="h-4 w-4 text-fg" />
      </button>

      <div className="mx-1 flex items-center gap-1.5">
        {pages.map((pageNum) => (
          <button
            className={cn(
              "flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 font-bold text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-signal-500/40",
              currentPage === pageNum
                ? "border-brand-500 bg-brand-500 text-white shadow-sm"
                : "cursor-pointer border-border bg-surface text-fg hover:border-brand-300 hover:bg-brand-50",
              isLoading && "cursor-not-allowed opacity-50"
            )}
            disabled={isLoading}
            key={`page-${pageNum}`}
            onClick={() => onPageChange(pageNum)}
            type="button"
          >
            {pageNum}
          </button>
        ))}
      </div>

      <button
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface p-0 transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-30"
        disabled={currentPage === total || isLoading}
        onClick={() => onPageChange(Math.min(total, currentPage + 1))}
        title="Next Page"
        type="button"
      >
        <ChevronRight className="h-4 w-4 text-fg" />
      </button>

      <button
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface p-0 transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-30"
        disabled={currentPage === total || isLoading}
        onClick={() => onPageChange(total)}
        title="Last Page"
        type="button"
      >
        <ChevronsRight className="h-4 w-4 text-fg" />
      </button>
    </div>
  );
}

function SimplePaginationControls({
  currentPage,
  totalPages,
  hasPrev,
  hasNext,
  onPrevious,
  onNext,
}: SimplePaginationControlsProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Pagination navigation"
      className="mt-6 flex justify-center"
    >
      <div className="flex space-x-2">
        <button
          aria-disabled={!hasPrev}
          aria-label={`Go to previous page, page ${currentPage - 1}`}
          className="rounded bg-surface-muted px-3 py-2 text-fg-muted text-sm transition-colors hover:bg-border-strong focus:outline-none focus:ring-2 focus:ring-signal-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!hasPrev}
          onClick={onPrevious}
          type="button"
        >
          Previous
        </button>
        <output
          aria-atomic="true"
          aria-live="polite"
          className="flex items-center rounded bg-brand-500 px-3 py-2 text-sm text-white"
        >
          <span>
            {currentPage} of {totalPages}
          </span>
        </output>
        <button
          aria-disabled={!hasNext}
          aria-label={`Go to next page, page ${currentPage + 1}`}
          className="rounded bg-surface-muted px-3 py-2 text-fg-muted text-sm transition-colors hover:bg-border-strong focus:outline-none focus:ring-2 focus:ring-signal-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!hasNext}
          onClick={onNext}
          type="button"
        >
          Next
        </button>
      </div>
    </nav>
  );
}

export function PaginationControls(props: PaginationControlsProps) {
  if (props.variant === "simple") {
    return <SimplePaginationControls {...props} />;
  }
  return <NumberedPaginationControls {...props} />;
}
