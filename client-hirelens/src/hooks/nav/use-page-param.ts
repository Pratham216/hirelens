import type { PaginationState, Table } from "@tanstack/react-table";
import { useCallback } from "react";

interface UseTablePageControlsOptions {
  resetIndexOnPageSizeChange?: boolean;
}

export type { UseTablePageControlsOptions };

export function useTablePageControls<T>(
  table: Table<T>,
  pagination: PaginationState,
  options: UseTablePageControlsOptions = {}
) {
  const { resetIndexOnPageSizeChange = false } = options;

  const setPageIndex = useCallback(
    (pageIndex: number) => {
      table.setPageIndex(pageIndex);
    },
    [table]
  );

  const setPageSize = useCallback(
    (pageSize: number) => {
      table.setPageSize(pageSize);
      if (resetIndexOnPageSizeChange) {
        table.setPageIndex(0);
      }
    },
    [resetIndexOnPageSizeChange, table]
  );

  const resetPage = useCallback(() => {
    table.setPageIndex(0);
  }, [table]);

  return {
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    setPageIndex,
    setPageSize,
    resetPage,
  };
}

export function useNoopColumnFilterSetter() {
  return useCallback(() => undefined, []);
}
