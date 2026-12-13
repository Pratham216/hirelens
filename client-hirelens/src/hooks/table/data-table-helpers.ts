import type {
  ColumnDef,
  ColumnFiltersState,
  PaginationState,
  RowSelectionState,
  SortingState,
  Updater,
} from "@tanstack/react-table";
import {
  getCoreRowModel,
  type getFilteredRowModel,
  type getPaginationRowModel,
  type getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { UseTablePageControlsOptions } from "@/hooks/nav/use-page-param";
import {
  useNoopColumnFilterSetter,
  useTablePageControls,
} from "@/hooks/nav/use-page-param";

interface DataTableRowModels {
  getCoreRowModel: ReturnType<typeof getCoreRowModel>;
  getPaginationRowModel?: ReturnType<typeof getPaginationRowModel>;
  getSortedRowModel?: ReturnType<typeof getSortedRowModel>;
  getFilteredRowModel?: ReturnType<typeof getFilteredRowModel>;
}

export interface UseDataTableOptions<TData> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  pagination: PaginationState;
  setPagination: (updater: Updater<PaginationState>) => void;
  sorting: SortingState;
  setSorting: (updater: Updater<SortingState>) => void;
  columnFilters: ColumnFiltersState;
  setColumnFilters?: (updater: Updater<ColumnFiltersState>) => void;
  rowSelection?: RowSelectionState;
  setRowSelection?: (updater: Updater<RowSelectionState>) => void;
  getRowId?: (row: TData) => string;
  manualPagination?: boolean;
  manualSorting?: boolean;
  manualFiltering?: boolean;
  pageCount?: number;
  enableRowSelection?: boolean;
  rowModels: DataTableRowModels;
  pageControlsOptions?: UseTablePageControlsOptions;
  autoResetAll?: boolean;
}

export function useDataTable<TData>({
  data,
  columns,
  pagination,
  setPagination,
  sorting,
  setSorting,
  columnFilters,
  setColumnFilters: externalSetColumnFilters,
  rowSelection,
  setRowSelection,
  getRowId,
  manualPagination = false,
  manualSorting = false,
  manualFiltering = false,
  pageCount,
  enableRowSelection = false,
  rowModels,
  pageControlsOptions,
  autoResetAll,
}: UseDataTableOptions<TData>) {
  const noopSetColumnFilters = useNoopColumnFilterSetter();
  const setColumnFilters = externalSetColumnFilters ?? noopSetColumnFilters;

  const table = useReactTable({
    data,
    columns,
    ...rowModels,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      pagination,
      sorting,
      columnFilters,
      ...(enableRowSelection ? { rowSelection: rowSelection ?? {} } : {}),
    },
    ...(enableRowSelection
      ? {
          enableRowSelection: true,
          onRowSelectionChange: setRowSelection,
        }
      : {}),
    getRowId,
    manualPagination,
    manualSorting,
    manualFiltering,
    pageCount,
    autoResetPageIndex: false,
    ...(autoResetAll === undefined ? {} : { autoResetAll }),
  });

  const paginationControls = useTablePageControls(
    table,
    pagination,
    pageControlsOptions
  );

  return {
    table,
    columns,
    pagination: paginationControls,
    sorting: { state: sorting, setSorting },
    columnFilters: { state: columnFilters, setColumnFilters },
  };
}

