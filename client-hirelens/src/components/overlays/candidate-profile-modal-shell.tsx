import type React from "react";
import { useCallback } from "react";
import { useCandidateProfileKeyboard } from "@/hooks/device/use-keyboard";
import { CandidateLeftPanel } from "../data-display/candidate-left-panel";
import { CandidateRightPanel } from "../data-display/candidate-right-panel";
import { ModalFrame } from "../primitives/modal-frame";
import type { CandidateProfileModalProps } from "./candidate-profile-modal-props";

export function CandidateProfileModal({
  candidate,
  navigation,
  status,
  hiring,
  actions,
  column,
}: CandidateProfileModalProps) {
  const { candidateData } = candidate;
  const { onClose } = actions;
  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);
  useCandidateProfileKeyboard(
    handleClose,
    navigation.onPrevious,
    navigation.onNext
  );

  return (
    <>
      <ModalFrame
        className="max-w-none"
        description={`Review profile, hiring stage, and actions for ${candidateData?.name || "candidate"}`}
        drawer
        onOpenChange={(open) => {
          if (!open) {
            handleClose();
          }
        }}
        open
        title={`Candidate profile for ${candidateData?.name || "candidate"}`}
      >
        <div className="flex h-full flex-col">
          <div
            className="flex min-h-0 flex-1 overflow-hidden"
            onClick={(e: React.MouseEvent<HTMLDivElement>) =>
              e.stopPropagation()
            }
            role="none"
          >
            <CandidateLeftPanel
              allCandidates={navigation.allCandidates}
              candidateData={candidateData}
              currentCandidateIndex={navigation.currentCandidateIndex}
              globalCandidatePosition={navigation.globalCandidatePosition}
              onNext={navigation.onNext}
              onPrevious={navigation.onPrevious}
              totalCount={navigation.totalCount}
            />
            <CandidateRightPanel
              candidateData={candidateData}
              candidateId={candidate.candidateId}
              columnCandidateIds={column.columnCandidateIds}
              getCurrentStage={hiring.getCurrentStage}
              handleDownloadReport={actions.handleDownloadReport}
              handleStageChange={hiring.handleStageChange}
              isDownloadingReport={status.isDownloadingReport}
              onClientColumnActionComplete={column.onClientColumnActionComplete}
              onClose={handleClose}
              rejectionReasonsMapping={hiring.rejectionReasonsMapping}
            />
          </div>
        </div>
      </ModalFrame>
    </>
  );
}
