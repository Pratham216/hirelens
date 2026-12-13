import type { ColumnDef } from "@tanstack/react-table";
import { SkillsCellRenderer } from "@/components/data-display/skill-badge";
import type { Candidate, TableRow as TableRowType } from "@/types/candidate";

export function createExperienceColumn(
  allCandidates: Candidate[],
  onRowClick: (candidateId: string) => void
): ColumnDef<TableRowType> {
  return {
    accessorKey: "Experience",
    header: "Experience & Education",
    size: 580,
    minSize: 420,
    maxSize: 750,
    enableSorting: false,
    meta: { align: "center" as const, rightPadding: false },
    cell: ({ row }) => {
      const value = row.getValue("Experience") as string;
      const candidate = allCandidates.find((c) => c._id === row.original.id);
      if (!candidate) {
        return null;
      }
      return (
        <SkillsCellRenderer
          onRowClick={() => onRowClick(row.original.id)}
          value={value}
        />
      );
    },
  };
}
