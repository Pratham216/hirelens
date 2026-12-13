import type { PaginationState } from "@tanstack/react-table";
import { useUrlState } from "../nav/use-url-state";
import type { UseDataTablePaginationOptions } from "./table-pagination-helpers";

import { isSamePagination, parseIntOrDefault } from "./table-pagination-search";

export function useDataTablePagination(
  options: UseDataTablePaginationOptions = {}
) {
  const { initialPageSize = 25, initialFromUrl = false } = options;

  const [pagination, setPagination] = useUrlState<PaginationState>({
    parse: (params) =>
      initialFromUrl
        ? getPaginationFromUrl(params)
        : { pageIndex: 0, pageSize: initialPageSize },
    serialize: (next) => ({
      page: next.pageIndex === 0 ? null : String(next.pageIndex),
      rowsPerPage: next.pageSize === 25 ? null : String(next.pageSize),
    }),
    isEqual: isSamePagination,
  });

  return [pagination, setPagination] as const;
}

export const VALID_ROWS_PER_PAGE = [25, 50, 100] as const;

function getPaginationFromUrl(searchParams: URLSearchParams): PaginationState {
  const urlPage = parseIntOrDefault(searchParams.get("page"), 0);
  const urlRowsPerPage = parseIntOrDefault(searchParams.get("rowsPerPage"), 25);

  const validPage = urlPage >= 0 ? urlPage : 0;
  const validRowsPerPage = VALID_ROWS_PER_PAGE.includes(
    urlRowsPerPage as (typeof VALID_ROWS_PER_PAGE)[number]
  )
    ? urlRowsPerPage
    : 25;

  return { pageIndex: validPage, pageSize: validRowsPerPage };
}
