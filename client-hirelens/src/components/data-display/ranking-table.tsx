import { cn } from "@hirelens/client-utils/cn";
import type { Table } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import type React from "react";
import { TableHeadCell, TableHeadRow } from "@/components/primitives/ui-kit";
import type { TableRow } from "@/types/candidate";
import {
  getAlignClass,
  getCellAlign,
  getCellPaddingClass,
  getCellVerticalPaddingClass,
  getHeaderAlign,
  getHeaderPaddingClass,
} from "@/utils/format/table";
import type { TableHeaderProps } from "@/utils/map/table";
import { buildHeaderWidthStyle } from "@/utils/map/table";
export interface TableBodyProps {
  table: Table<TableRow>;
  calculateColumnWidth: (columnId: string) => string;
  columnMinWidths: Record<string, string>;
  onRowClick: (candidateId: string) => void;
  aiInterviewVisible: boolean;
}

function renderTableRow(
  row: ReturnType<Table<TableRow>["getPaginationRowModel"]>["rows"][number],
  calculateColumnWidth: (columnId: string) => string,
  columnMinWidths: Record<string, string>,
  onRowClick: (candidateId: string) => void,
  aiInterviewVisible: boolean
) {
  return (
    <tr
      className="cursor-pointer border-border/70 border-b transition-colors last:border-b-0 hover:bg-brand-50/40"
      key={row.id}
      onClick={() => onRowClick(row.original.id)}
    >
      {row.getVisibleCells().map((cell) => {
        const columnId = cell.column.id;
        const align = getCellAlign(columnId, cell.column.columnDef.meta?.align);
        const widthStyle: React.CSSProperties = {
          width: calculateColumnWidth(columnId),
          minWidth: columnMinWidths[columnId] || undefined,
        };

        const shouldShiftResumeScore =
          columnId === "aiScore" && !aiInterviewVisible;
        const cellContent = flexRender(
          cell.column.columnDef.cell,
          cell.getContext()
        );

        const isAppNumber = columnId === "ApplicationNumber";

        const interactiveProps = isAppNumber
          ? {
              onClick: (e: React.MouseEvent) => {
                e.stopPropagation();
                row.toggleSelected(!row.getIsSelected());
              },
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  row.toggleSelected(!row.getIsSelected());
                }
              },
              role: "button",
              tabIndex: 0,
            }
          : {};

        const overflowClass =
          columnId === "Experience" ? "overflow-hidden" : "";

        return (
          <td
            className={cn(
              getAlignClass(align),
              getCellPaddingClass(columnId),
              getCellVerticalPaddingClass(columnId),
              overflowClass
            )}
            key={cell.id}
            style={widthStyle}
            {...interactiveProps}
          >
            {shouldShiftResumeScore ? (
              <div className="ml-10">{cellContent}</div>
            ) : (
              cellContent
            )}
          </td>
        );
      })}
    </tr>
  );
}

export function TableBody({
  table,
  calculateColumnWidth,
  columnMinWidths,
  onRowClick,
  aiInterviewVisible,
}: TableBodyProps) {
  const rows = table.getPaginationRowModel().rows;
  const columnCount = table.getAllColumns().length;

  if (rows.length === 0) {
    return (
      <tbody>
        <tr>
          <td
            className="px-4 py-8 text-center text-fg-muted"
            colSpan={columnCount}
          >
            No candidates found
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {rows.map((row) =>
        renderTableRow(
          row,
          calculateColumnWidth,
          columnMinWidths,
          onRowClick,
          aiInterviewVisible
        )
      )}
    </tbody>
  );
}

export function RankingTableHeader({
  table,
  calculateColumnWidth,
  columnMinWidths,
  aiInterviewVisible,
}: TableHeaderProps) {
  return (
    <thead>
      <TableHeadRow>
        {table.getHeaderGroups().map((headerGroup) =>
          headerGroup.headers.map((header) => {
            const columnId = header.column.id;
            const align = getHeaderAlign(
              columnId,
              header.column.columnDef.meta?.align
            );
            const widthStyle = buildHeaderWidthStyle(
              columnId,
              calculateColumnWidth,
              columnMinWidths
            );

            const shouldShiftResumeScoreHeader =
              columnId === "aiScore" && !aiInterviewVisible;
            const headerContent = flexRender(
              header.column.columnDef.header,
              header.getContext()
            );

            return (
              <TableHeadCell
                className={cn(
                  getAlignClass(align),
                  getHeaderPaddingClass(columnId),
                  "py-3",
                  columnId === "Experience" && "overflow-hidden"
                )}
                key={header.id}
                scope="col"
                style={widthStyle}
              >
                {shouldShiftResumeScoreHeader ? (
                  <div className="ml-10">{headerContent}</div>
                ) : (
                  headerContent
                )}
              </TableHeadCell>
            );
          })
        )}
      </TableHeadRow>
    </thead>
  );
}
