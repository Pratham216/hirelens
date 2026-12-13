import type { ColumnDef } from "@tanstack/react-table";
import { StatusBadge } from "@/components/primitives/ui-kit";
import type { TableRow as TableRowType } from "@/types/candidate";
import { ScoreCellRenderer } from "../../components/data-display/cell-renderers-score";
export function createResumeScoreColumn(): ColumnDef<TableRowType> {
  return {
    accessorKey: "aiScore",
    header: "Resume Score",
    enableSorting: true,
    sortingFn: "auto",
    meta: { align: "center" as const, rightPadding: false },
    cell: ({ row, getValue: getCellValue }) =>
      row.original.needsManualReview ? (
        <span title="The resume could not be read automatically. Open it and review it manually.">
          <StatusBadge tone="warning">Needs review</StatusBadge>
        </span>
      ) : (
        <ScoreCellRenderer value={getCellValue() as number} />
      ),
  };
}

