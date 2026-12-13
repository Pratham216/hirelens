import type React from "react";
import { ProgressItemRow } from "@/components/feedback/progress-item-row";
import type { ImportCandidatePreview } from "@/types/job-more-details";
import { formatCandidateProgressLabel } from "@/utils/filter/job-match-filters";

interface ImportCandidateItemProps {
  candidate: ImportCandidatePreview;
  progress: number;
  done: boolean;
}

export const ImportCandidateItem: React.FC<ImportCandidateItemProps> = ({
  candidate,
  progress,
  done,
}) => {
  const name =
    [candidate.firstName, candidate.lastName].filter(Boolean).join(" ") ||
    candidate.email ||
    "Unknown Candidate";

  return (
    <ProgressItemRow
      done={done}
      progress={progress}
      progressLabel={formatCandidateProgressLabel(progress)}
      title={name}
    />
  );
};
