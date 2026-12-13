import type {
  ColumnFiltersState,
  PaginationState,
  RowSelectionState,
  SortingState,
  Updater,
} from "@tanstack/react-table";
import { getCoreRowModel } from "@tanstack/react-table";
import { useMemo } from "react";
import { buildCandidateColumnFilters } from "@/table/job-more-details/column-definitions-build-candidate-column-filters.util";
import type {
  AllFilters,
  Candidate,
  TableRow as TableRowType,
} from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import { useCandidateTableColumns } from "../flow/candidate-table-columns";

import { useDataTable } from "./data-table-helpers";

interface UseCandidateReactTableProps {
  data: TableRowType[];
  allCandidates: Candidate[];
  jobDetails: JobDetails | null;
  filters: AllFilters;
  onHiringStageChange: (
    candidateUserId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  onRowClick: (candidateId: string) => void;
  onRejectionReasonsUpdate: (candidateId: string, reasons: string[]) => void;
  rejectionReasonsMapping: Record<string, string[]>;
  hasRejectedReasons?: boolean;
  isDrawerOpen?: boolean;
  pagination: PaginationState;
  setPagination: (updater: Updater<PaginationState>) => void;
  sorting: SortingState;
  setSorting: (updater: Updater<SortingState>) => void;
  pageCount: number;
  rowSelection?: RowSelectionState;
  setRowSelection?: (updater: Updater<RowSelectionState>) => void;
  showOnlyFavorites?: boolean;
}

export const useCandidateReactTableConfig = ({
  data,
  allCandidates,
  jobDetails,
  isDrawerOpen = false,
  filters,
  onHiringStageChange,
  onRowClick,
  onRejectionReasonsUpdate,
  rejectionReasonsMapping,
  hasRejectedReasons = false,
  pagination,
  setPagination,
  sorting,
  setSorting,
  pageCount,
  rowSelection = {},
  setRowSelection,
}: UseCandidateReactTableProps) => {
  const columnFilters = useMemo<ColumnFiltersState>(
    () => buildCandidateColumnFilters(filters),
    [filters]
  );

  const columns = useCandidateTableColumns({
    jobDetails,
    allCandidates,
    hasRejectedReasons,
    isDrawerOpen,
    onHiringStageChange,
    onRowClick,
    onRejectionReasonsUpdate,
    rejectionReasonsMapping,
  });

  return useDataTable({
    data,
    columns,
    pagination,
    setPagination,
    sorting,
    setSorting,
    columnFilters,
    rowSelection,
    setRowSelection,
    getRowId: (row) => row.id,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    pageCount,
    enableRowSelection: true,
    rowModels: { getCoreRowModel: getCoreRowModel() },
  });
};
