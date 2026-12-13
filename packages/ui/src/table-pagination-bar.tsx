export interface TablePaginationBarProps {
  total: number;
  limit: number;
  page: number;
  totalPages: number;
  onLimitChange: (limit: number) => void;
  onPageChange: (page: number) => void;

  showOnlyFavorites?: boolean;
  filteredCount?: number;
  pageSizeOptions?: number[];
  emptyWhenZero?: boolean;
}

export function TablePaginationBar({
  total,
  limit,
  page,
  totalPages,
  onLimitChange,
  onPageChange,
  showOnlyFavorites = false,
  filteredCount = 0,
  pageSizeOptions = [25, 50, 100],
  emptyWhenZero = true,
}: TablePaginationBarProps) {
  if (emptyWhenZero && total <= 0) {
    return null;
  }

  const displayTotal = showOnlyFavorites ? filteredCount : total;

  return (
    <div className="flex items-center justify-between border-border border-t bg-surface px-6 py-4">
      <div className="flex items-center gap-2">
        <span className="font-medium text-fg-muted text-sm">
          Rows per page:
        </span>
        <select
          className="rounded border border-border-strong px-2 py-1 text-sm focus:border-signal-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-signal-500"
          onChange={(e) => {
            onLimitChange(Number.parseInt(e.target.value, 10));
            onPageChange(1);
          }}
          value={limit}
        >
          {pageSizeOptions.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>

      <div className="font-medium text-fg-muted text-sm">
        {Math.min(displayTotal, (page - 1) * limit + 1)}-
        {Math.min(displayTotal, page * limit)} of {displayTotal}
      </div>

      <div className="flex items-center gap-2">
        <button
          className="rounded border border-border-strong px-3 py-1 text-sm hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={page === 1}
          onClick={() => onPageChange(1)}
          type="button"
        >
          First
        </button>
        <button
          className="rounded border border-border-strong px-3 py-1 text-sm hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          type="button"
        >
          Previous
        </button>
        <button
          className="rounded border border-border-strong px-3 py-1 text-sm hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={page === totalPages}
          onClick={() => onPageChange(page + 1)}
          type="button"
        >
          Next
        </button>
        <button
          className="rounded border border-border-strong px-3 py-1 text-sm hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={page === totalPages}
          onClick={() => onPageChange(totalPages)}
          type="button"
        >
          Last
        </button>
      </div>
    </div>
  );
}
