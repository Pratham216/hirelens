import { useMemo } from "react";
import {
  RankingTableHeader,
  TableBody,
} from "@/components/data-display/ranking-table";
import { TablePagination } from "@/components/navigation/pagination";
import { SkeletonList } from "@/components/primitives/ui-kit";
import { useCandidateReactTableConfig } from "@/hooks/table/use-data-table";
import type { RankingTableProps } from "@/table/ranking-table";
import {
  getColumnWidth as getAdaptersColumnWidth,
  getColumnMinWidths,
  getColumnRatios,
  isAIInterviewVisible,
} from "@/utils/map/table-columns-layout";

import { useRejectionReasons } from "../../hooks/mutation/job-mutations-helpers";
import { DataTableToolbar } from "./data-table-toolbar";

interface RankingTableToolbarProps {
  tableTitle?: string;
}

function RankingTableToolbar(props: RankingTableToolbarProps) {
  const { tableTitle } = props;
  if (!tableTitle) {
    return null;
  }
  return (
    <div className="px-2 py-2 sm:px-4">
      <DataTableToolbar
        title={
          <h2 className="font-semibold text-xl" id="tableTitle">
            {tableTitle}
          </h2>
        }
      />
    </div>
  );
}

export function ReactRankingTable({
  rows,
  allCandidates,
  filters,
  tableTitle,
  handleHiringStageChange,
  openCandidateProfile,
  jobDetails,
  isDrawerOpen = false,
  pagination,
  setPagination,
  sorting,
  setSorting,
  pageCount,
  totalFilteredCount,
  loading,
  rowSelection,
  setRowSelection,
  showOnlyFavorites = false,
}: RankingTableProps) {
  const {
    rejectionReasonsMapping,
    setRejectionReasonsMapping,
    hasRejectedReasons,
  } = useRejectionReasons(allCandidates, rows);

  const columnRatios = useMemo(
    () => getColumnRatios(isDrawerOpen, hasRejectedReasons),
    [isDrawerOpen, hasRejectedReasons]
  );

  const columnMinWidths = useMemo(
    () => getColumnMinWidths(isDrawerOpen, hasRejectedReasons),
    [isDrawerOpen, hasRejectedReasons]
  );

  const reactTableConfig = useCandidateReactTableConfig({
    data: rows,
    allCandidates,
    jobDetails,
    filters,
    onHiringStageChange: handleHiringStageChange,
    onRowClick: openCandidateProfile,
    onRejectionReasonsUpdate: (candidateId, reasons) => {
      setRejectionReasonsMapping((prevMapping) => ({
        ...prevMapping,
        [candidateId]: reasons,
      }));
    },
    rejectionReasonsMapping,
    hasRejectedReasons,
    isDrawerOpen,
    pagination,
    setPagination,
    sorting,
    setSorting,
    pageCount,
    rowSelection,
    setRowSelection,
    showOnlyFavorites,
  });

  const { table } = reactTableConfig;

  const aiInterviewVisible = useMemo(
    () => isAIInterviewVisible(jobDetails),
    [jobDetails]
  );

  const calculateColumnWidth = (columnId: string) =>
    getAdaptersColumnWidth(columnId, table, columnRatios, aiInterviewVisible);

  if (loading) {
    return (
      <SkeletonList density="table" message="Loading candidates..." rows={5} />
    );
  }

  return (
    <div className="mb-4 box-border w-full max-w-full">
      <div className="w-full max-w-full overflow-hidden rounded-2xl border border-border bg-white shadow-2xs">
        <RankingTableToolbar tableTitle={tableTitle} />
        <div className="box-border w-full max-w-full overflow-x-auto overflow-y-visible [scrollbar-width:thin]">
          <table
            aria-labelledby="tableTitle"
            className="box-border w-full max-w-full table-fixed"
          >
            <RankingTableHeader
              aiInterviewVisible={aiInterviewVisible}
              calculateColumnWidth={calculateColumnWidth}
              columnMinWidths={columnMinWidths}
              table={table}
            />
            <TableBody
              aiInterviewVisible={aiInterviewVisible}
              calculateColumnWidth={calculateColumnWidth}
              columnMinWidths={columnMinWidths}
              onRowClick={openCandidateProfile}
              table={table}
            />
          </table>
        </div>
        <TablePagination table={table} totalCount={totalFilteredCount} />
      </div>
    </div>
  );
}
