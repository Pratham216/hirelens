import type { Table } from "@tanstack/react-table";
import type { TableRow } from "@/types/candidate";

export interface TableHeaderProps {
  table: Table<TableRow>;
  calculateColumnWidth: (columnId: string) => string;
  columnMinWidths: Record<string, string>;
  aiInterviewVisible: boolean;
}

export interface HeaderWidthStyle {
  width: string;
  minWidth?: string;
  maxWidth?: string;
}

export function buildHeaderWidthStyle(
  columnId: string,
  calculateColumnWidth: (columnId: string) => string,
  columnMinWidths: Record<string, string>
): HeaderWidthStyle {
  const width = calculateColumnWidth(columnId);
  const minWidth = columnMinWidths[columnId] || undefined;

  if (columnId === "Experience") {
    return {
      width,
      minWidth,
      maxWidth: width,
    };
  }

  if (columnId === "HiringStage") {
    return {
      width,
      minWidth: "208px",
      maxWidth: width,
    };
  }

  return {
    width,
    minWidth,
  };
}

