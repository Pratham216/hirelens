import type { ColumnDef } from "@tanstack/react-table";
import type { HiringStageColumnData } from "@/table/job-more-details/column-definitions-hiring-stage-column.types";
import type { TableRow as TableRowType } from "@/types/candidate";
import { StageCellRenderer } from "../../components/data-display/cell-renderers-stage";
export function createHiringStageColumn(
  data: HiringStageColumnData,
  hasRejectedReasons: boolean,
  isDrawerOpen: boolean
): ColumnDef<TableRowType> {
  return {
    accessorKey: "HiringStage",
    header: "Hiring Stage",
    enableSorting: true,
    sortingFn: "auto",
    size: 220,
    minSize: 196,
    maxSize: 320,
    meta: { align: "center" as const, rightPadding: false },
    cell: ({ row }) => (
      <StageCellRenderer
        allCandidates={data.allCandidates}
        hasRejectedReasons={hasRejectedReasons}
        isDrawerOpen={isDrawerOpen}
        onRejectionReasonsUpdate={(candidateId, reasons) =>
          data.onRejectionReasonsUpdate(candidateId, reasons)
        }
        onStageChange={(candidateUserId, newStage, reasons) =>
          data.onHiringStageChange(candidateUserId, newStage, reasons)
        }
        rejectionReasonsMapping={data.rejectionReasonsMapping}
        row={row.original}
      />
    ),
  };
}
