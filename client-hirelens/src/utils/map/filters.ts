import type { NameCellData } from "@/types/candidate";

export function matchesNameCell(
  cell: NameCellData,
  filterValue: unknown
): boolean {
  const haystack =
    `${cell.displayName} ${cell.experienceSummary} ${cell.id} ${cell.sourceTag} ${cell.score} ${cell.appliedDate} ${cell.email}`.toLowerCase();
  return haystack.includes(String(filterValue).toLowerCase());
}
