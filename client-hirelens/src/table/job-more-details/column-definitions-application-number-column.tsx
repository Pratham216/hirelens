import type { ColumnDef } from "@tanstack/react-table";
import type { ChangeEvent } from "react";
import { InlineCheckbox } from "@/components/primitives/inline-checkbox";
import { StatusBadge } from "@/components/primitives/ui-kit";
import { OptimisticCheckbox } from "@/table/job-more-details/column-definitions-optimistic-checkbox";
import type { TableRow as TableRowType } from "@/types/candidate";

export function createApplicationNumberColumn(): ColumnDef<TableRowType> {
  return {
    accessorKey: "ApplicationNumber",
    header: ({ table }) => {
      return (
        <div
          className="flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.stopPropagation();
            }
          }}
          role="none"
        >
          <InlineCheckbox
            checked={table.getIsAllPageRowsSelected()}
            label="Application Number"
            onCheckedChange={(next) => {
              table.getToggleAllPageRowsSelectedHandler()({
                target: { checked: next },
              } as unknown as ChangeEvent<HTMLInputElement>);
            }}
          />
          <span>Application Number</span>
        </div>
      );
    },
    enableSorting: true,
    sortingFn: "auto",
    meta: { align: "left" as const, rightPadding: false },
    cell: ({ row, getValue: getCellValue }) => {
      const value = getCellValue() as number | undefined;
      return (
        <div className="flex items-center justify-start gap-3">
          <OptimisticCheckbox
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            onClick={(e) => e.stopPropagation()}
          />
          <div className="flex items-center gap-1.5">
            <span>{value ?? ""}</span>
            {!row.original.isOpened && (
              <StatusBadge tone="success">NEW</StatusBadge>
            )}
          </div>
        </div>
      );
    },
  };
}
