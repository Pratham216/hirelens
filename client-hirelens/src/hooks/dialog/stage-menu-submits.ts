import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import { notify } from "@/services/notify";
import type { StageSubmenuCloseFns } from "./stage-menu-submenus";

export interface UseStageMenuReasonSubmitsParams {
  selectedReasons: string[];
  onStageChange: (newStage: string, reasons?: string[]) => Promise<void>;
  showToast: boolean;
  setIsOpen: (open: boolean) => void;
  closeSubmenuFns: StageSubmenuCloseFns;
}

export function useStageMenuReasonSubmits({
  selectedReasons,
  onStageChange,
  showToast,
  setIsOpen,
  closeSubmenuFns,
}: UseStageMenuReasonSubmitsParams) {
  const createReasonSubmitHandler = (options: {
    stage: string;
    closeSubmenu: () => void;
    toastMessage: (reasonsText: string) => string;
    errorMessage: string;
    logLabel: string;
  }) => {
    return async () => {
      const reasonsText =
        selectedReasons.length > 0
          ? selectedReasons.join(", ")
          : "No specific reason provided";

      try {
        await onStageChange(options.stage, selectedReasons);
        options.closeSubmenu();
        setIsOpen(false);
        if (showToast) {
          notify.success(options.toastMessage(reasonsText));
        }
      } catch {
        if (showToast) {
          notify.error(options.errorMessage);
        }
      }
    };
  };

  const handleRejectedSubmit = createReasonSubmitHandler({
    stage: HIRING_STAGES.REJECTED,
    closeSubmenu: closeSubmenuFns.rejected,
    toastMessage: (reasonsText) =>
      `Candidate Rejected. Reasons: ${reasonsText}`,
    errorMessage: "Failed to reject candidate",
    logLabel: "Error rejecting candidate:",
  });

  const handleResumeRejectSubmit = createReasonSubmitHandler({
    stage: HIRING_STAGES.RESUME_REJECT,
    closeSubmenu: closeSubmenuFns.resumeReject,
    toastMessage: (reasonsText) =>
      `Candidate Resume Rejected. Reasons: ${reasonsText}`,
    errorMessage: "Failed to reject candidate resume",
    logLabel: "Error rejecting candidate resume:",
  });

  const handleCallRejectSubmit = createReasonSubmitHandler({
    stage: HIRING_STAGES.SCREENING_REJECT,
    closeSubmenu: closeSubmenuFns.callReject,
    toastMessage: (reasonsText) =>
      `Candidate Screening Rejected. Reasons: ${reasonsText}`,
    errorMessage: "Failed to reject candidate call",
    logLabel: "Error rejecting candidate call:",
  });

  const handleQuitSubmit = createReasonSubmitHandler({
    stage: HIRING_STAGES.QUIT,
    closeSubmenu: closeSubmenuFns.quit,
    toastMessage: (reasonsText) => `Candidate Quit. Reasons: ${reasonsText}`,
    errorMessage: "Failed to change stage to Quit",
    logLabel: "Error setting candidate to Quit:",
  });

  return {
    handleRejectedSubmit,
    handleResumeRejectSubmit,
    handleCallRejectSubmit,
    handleQuitSubmit,
  };
}
