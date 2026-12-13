import type { Table } from "@tanstack/react-table";
import type React from "react";
import { TablePaginationBar } from "@/components/primitives/ui-kit";
import type { TableRow } from "@/types/candidate";

interface TablePaginationPassthroughProps {
  total: number;
  limit: number;
  setLimit: (limit: number) => void;
  page: number;
  setPage: (page: number) => void;
  totalPages: number;
  showOnlyFavorites: boolean;
  filteredCount: number;
}

const TablePaginationPassthrough: React.FC<TablePaginationPassthroughProps> = (
  props
) => (
  <TablePaginationBar
    filteredCount={props.filteredCount}
    limit={props.limit}
    onLimitChange={props.setLimit}
    onPageChange={props.setPage}
    page={props.page}
    showOnlyFavorites={props.showOnlyFavorites}
    total={props.total}
    totalPages={props.totalPages}
  />
);

const DashboardPagination = TablePaginationPassthrough;

export { DashboardPagination };

interface TablePaginationProps {
  table: Table<TableRow>;
  totalCount: number;
}

export function TablePagination({ table, totalCount }: TablePaginationProps) {
  const { pageIndex, pageSize } = table.getState().pagination;
  return (
    <TablePaginationBar
      limit={pageSize}
      onLimitChange={table.setPageSize}
      onPageChange={(page) => table.setPageIndex(page - 1)}
      page={pageIndex + 1}
      total={totalCount}
      totalPages={Math.max(1, table.getPageCount())}
    />
  );
}

const TalentPoolPagination = TablePaginationPassthrough;

export { TalentPoolPagination };
