import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { createApplicationNumberColumn } from "@/table/job-more-details/column-definitions-application-number-column";
import { createExperienceColumn } from "@/table/job-more-details/column-definitions-experience-column";
import { createHiringStageColumn } from "@/table/job-more-details/column-definitions-hiring-stage-column";
import { createNameColumn } from "@/table/job-more-details/column-definitions-name-column";
import {
  createResumeScoreColumn,
} from "@/table/job-more-details/column-definitions-score-columns";
import type { Candidate, TableRow as TableRowType } from "@/types/candidate";
import type { JobDetails } from "@/types/job";

export interface UseCandidateTableColumnsOptions {
  jobDetails: JobDetails | null;
  allCandidates: Candidate[];
  hasRejectedReasons?: boolean;
  isDrawerOpen?: boolean;
  onHiringStageChange: (
    candidateUserId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  onRowClick: (candidateId: string) => void;
  onRejectionReasonsUpdate: (candidateId: string, reasons: string[]) => void;
  rejectionReasonsMapping: Record<string, string[]>;
}

export function useCandidateTableColumns({
  jobDetails,
  allCandidates,
  hasRejectedReasons = false,
  isDrawerOpen = false,
  onHiringStageChange,
  onRowClick,
  onRejectionReasonsUpdate,
  rejectionReasonsMapping,
}: UseCandidateTableColumnsOptions) {
  return useMemo<ColumnDef<TableRowType>[]>(() => {
    const cols: ColumnDef<TableRowType>[] = [
      createApplicationNumberColumn(),
      createNameColumn(),
      createResumeScoreColumn(),
    ];

    cols.push(
      createExperienceColumn(allCandidates, onRowClick),
      createHiringStageColumn(
        {
          allCandidates,
          onHiringStageChange,
          onRejectionReasonsUpdate,
          rejectionReasonsMapping,
        },
        hasRejectedReasons,
        isDrawerOpen
      )
    );

    return cols;
  }, [
    jobDetails,
    hasRejectedReasons,
    isDrawerOpen,
    allCandidates,
    onHiringStageChange,
    onRowClick,
    onRejectionReasonsUpdate,
    rejectionReasonsMapping,
  ]);
}

export function getStageMenuExistingReasons(
  candidateId: string | null,
  rejectionReasonsMapping: Record<string, string[]>
): string[] {
  if (!candidateId) {
    return [];
  }
  return rejectionReasonsMapping[candidateId] ?? [];
}
