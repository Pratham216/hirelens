import { FlagCandidateModal } from "@/components/overlays/flag-candidate-modal";
import { KanbanNotShortlistedDialog } from "@/components/overlays/kanban-not-shortlisted-dialog";
import type { CandidateData } from "@/types/candidate-profile";

export interface CandidateRightPanelDialogsProps {
  candidateData: CandidateData;
  candidateId: string | null;
  isNotShortlistedDialogOpen: boolean;
  notShortlistedFeedback: string;
  isFlagModalOpen: boolean;
  onCloseNotShortlisted: () => void;
  onConfirmNotShortlisted: () => void;
  onFeedbackChange: (value: string) => void;
  onCloseFlag: () => void;
}

export function CandidateRightPanelDialogs({
  candidateData,
  candidateId,
  isNotShortlistedDialogOpen,
  notShortlistedFeedback,
  isFlagModalOpen,
  onCloseNotShortlisted,
  onConfirmNotShortlisted,
  onFeedbackChange,
  onCloseFlag,
}: CandidateRightPanelDialogsProps) {
  return (
    <>
      <KanbanNotShortlistedDialog
        feedback={notShortlistedFeedback}
        isOpen={isNotShortlistedDialogOpen}
        onClose={onCloseNotShortlisted}
        onConfirm={onConfirmNotShortlisted}
        onFeedbackChange={onFeedbackChange}
      />

      <FlagCandidateModal
        candidateId={candidateId}
        candidateName={candidateData?.name}
        isOpen={isFlagModalOpen}
        onClose={onCloseFlag}
      />
    </>
  );
}
