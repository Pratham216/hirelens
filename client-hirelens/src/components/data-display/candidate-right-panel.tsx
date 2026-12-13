import { useMemo } from "react";
import { CandidateUploadedFiles } from "@/components/media/resume-viewer";
import { useClientColumnActions } from "@/hooks/flow/use-client-column-actions";
import type {
  CandidateData,
  HiringStage,
  RejectionReasonsMapping,
} from "@/types/candidate-profile";
import { getClientActionVisibility } from "@/utils/map/hiring-stage";
import { useCandidateRightPanelState } from "../../hooks/flow/candidate-panel-state";
import { getStageMenuExistingReasons } from "../../hooks/flow/candidate-table-columns";
import { CandidateComments } from "./candidate-comments";
import { CandidateRightPanelDialogs } from "./candidate-right-panel-dialogs";
import {
  CandidateActionBar,
  CandidateRightPanelHeader,
} from "./candidate-right-panel-header";
import { CandidateRightPanelResume } from "./candidate-right-panel-resume";
import { ClientColumnActions } from "./client-column-actions";

export interface CandidateRightPanelProps {
  candidateData: CandidateData;
  candidateId: string | null;
  isDownloadingReport: boolean;
  rejectionReasonsMapping: RejectionReasonsMapping;
  getCurrentStage: () => HiringStage;
  handleStageChange: (newStage: string, reasons?: string[]) => Promise<void>;
  handleDownloadReport: () => Promise<void>;
  onClose: () => void;
  columnCandidateIds?: string[];
  onClientColumnActionComplete?: (params: {
    actedOnCandidateId: string;
    sourceColumnOrderedIds: string[];
  }) => void;
}

export function CandidateRightPanel({
  candidateData,
  candidateId,
  isDownloadingReport,
  rejectionReasonsMapping,
  getCurrentStage,
  handleStageChange,
  handleDownloadReport,
  onClose,
  columnCandidateIds,
  onClientColumnActionComplete,
}: CandidateRightPanelProps) {
  const panelState = useCandidateRightPanelState({
    candidateData,
    candidateId,
  });


  const currentStage = getCurrentStage();
  const stageMenuExistingReasons = useMemo(() => {
    const fromMapping = getStageMenuExistingReasons(
      candidateId,
      rejectionReasonsMapping
    );
    if (fromMapping.length > 0) {
      return fromMapping;
    }
    return candidateData?.rejectReason ?? [];
  }, [candidateId, rejectionReasonsMapping, candidateData?.rejectReason]);
  const { showInReviewActions, showInterviewActions } =
    getClientActionVisibility(panelState.isClient, currentStage);

  const {
    handleNotShortlistedConfirm,
    handleMoveToInterview,
    handleMoveToHired,
  } = useClientColumnActions({
    candidateId,
    columnCandidateIds,
    onClientColumnActionComplete,
    handleStageChange,
    setIsNotShortlistedDialogOpen: panelState.setIsNotShortlistedDialogOpen,
    setNotShortlistedFeedback: panelState.setNotShortlistedFeedback,
    notShortlistedFeedback: panelState.notShortlistedFeedback,
  });

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-white">
      <CandidateActionBar
        canFlagCandidates={panelState.canFlagCandidates}
        candidateData={candidateData}
        isClient={panelState.isClient}
        isDownloadingReport={isDownloadingReport}
        isFav={panelState.isFav}
        onClose={() => onClose()}
        onDownloadReport={handleDownloadReport}
        onFavoriteToggle={panelState.handleFavoriteToggle}
        onOpenFlagModal={() => panelState.setIsFlagModalOpen(true)}
      />
      <div className="flex flex-col gap-5 p-6 *:shrink-0">
      <CandidateRightPanelHeader
        candidateData={candidateData}
        candidateId={candidateId}
        currentStage={currentStage}
        isClient={panelState.isClient}
        isFav={panelState.isFav}
        onStageChange={handleStageChange}
        stageMenuExistingReasons={stageMenuExistingReasons}
      />

      <ClientColumnActions
        onMoveToHired={handleMoveToHired}
        onMoveToInterview={handleMoveToInterview}
        onOpenNotShortlisted={() => {
          panelState.setNotShortlistedFeedback("");
          panelState.setIsNotShortlistedDialogOpen(true);
        }}
        showInReviewActions={showInReviewActions}
        showInterviewActions={showInterviewActions}
      />

      <CandidateRightPanelResume
        candidateData={candidateData}
        isClient={panelState.isClient}
      />

      <CandidateUploadedFiles
        candidateId={candidateId}
        files={panelState.uploadedFiles}
        onFilesChange={panelState.setUploadedFiles}
      />
      <CandidateComments
        candidateId={candidateId}
        comments={candidateData.comments ?? []}
      />

      <CandidateRightPanelDialogs
        candidateData={candidateData}
        candidateId={candidateId}
        isFlagModalOpen={panelState.isFlagModalOpen}
        isNotShortlistedDialogOpen={panelState.isNotShortlistedDialogOpen}
        notShortlistedFeedback={panelState.notShortlistedFeedback}
        onCloseFlag={() => panelState.setIsFlagModalOpen(false)}
        onCloseNotShortlisted={() =>
          panelState.setIsNotShortlistedDialogOpen(false)
        }
        onConfirmNotShortlisted={() => {
          handleNotShortlistedConfirm();
        }}
        onFeedbackChange={panelState.setNotShortlistedFeedback}
      />
      </div>
    </div>
  );
}
