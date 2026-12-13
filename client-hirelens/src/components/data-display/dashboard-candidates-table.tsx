import type React from "react";

import { TableHeadCell, TableHeadRow } from "@/components/primitives/ui-kit";
import type { StageCandidate } from "@/types/dashboard";
import { DashboardCandidateRow } from "./dashboard-candidate-row";

export interface DashboardCandidatesTableProps {
  candidates: StageCandidate[];
  onStageChange: (
    candidateId: string,
    jobId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  onRowClick: (candidateId: string) => void;
  onJobClick: (jobId: string) => void;
}

export const DashboardCandidatesTable: React.FC<
  DashboardCandidatesTableProps
> = ({ candidates, onStageChange, onRowClick, onJobClick }) => {
  return (
    <div className="overflow-x-auto">
      <table
        aria-label="Dashboard candidates"
        className="w-full border-collapse text-left font-medium"
      >
        <thead>
          <TableHeadRow>
            <TableHeadCell className="w-2/5" scope="col">
              Name
            </TableHeadCell>
            <TableHeadCell className="w-2/5" scope="col">
              Job Applied
            </TableHeadCell>
            <TableHeadCell align="center" className="w-1/5" scope="col">
              Hiring Stage
            </TableHeadCell>
          </TableHeadRow>
        </thead>
        <tbody className="divide-y divide-border">
          {candidates.map((c) => (
            <DashboardCandidateRow
              candidate={c}
              key={c._id}
              onJobClick={onJobClick}
              onRowClick={onRowClick}
              onStageChange={onStageChange}
            />
          ))}
          {candidates.length === 0 && (
            <tr>
              <td
                className="px-6 py-12 text-center font-medium text-fg-muted"
                colSpan={4}
              >
                No candidates found matching the search criteria.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
