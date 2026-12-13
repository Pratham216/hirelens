import type { PaginationState } from "@tanstack/react-table";

export function parseIntOrDefault(
  value: string | null,
  defaultValue: number
): number {
  if (!value) {
    return defaultValue;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? defaultValue : parsed;
}

export function isSamePagination(
  a: PaginationState,
  b: PaginationState
): boolean {
  return a.pageIndex === b.pageIndex && a.pageSize === b.pageSize;
}
