import type { ColumnDef } from "@tanstack/react-table";
import { NameCellRenderer3 as NameCellRenderer } from "@/components/data-display/cell-renderers-name";
import type { NameCellData, TableRow as TableRowType } from "@/types/candidate";
import { matchesNameCell } from "@/utils/map/filters";
export function createNameColumn(): ColumnDef<TableRowType> {
  return {
    accessorKey: "Name",
    header: "Name",
    enableSorting: true,
    sortingFn: (a, b) =>
      a.original.Name.displayName.localeCompare(b.original.Name.displayName),
    filterFn: (row, columnId, filterValue) =>
      matchesNameCell(row.getValue<NameCellData>(columnId), filterValue),
    meta: { align: "left" as const, rightPadding: true },
    cell: ({ getValue: getCellValue }) => (
      <NameCellRenderer value={getCellValue() as NameCellData} />
    ),
  };
}
