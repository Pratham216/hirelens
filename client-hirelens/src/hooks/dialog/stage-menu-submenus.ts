import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import { useState } from "react";
import { reasonsForCurrentStage } from "@/utils/filter/counts-stage";

export interface UseStageMenuSubmenusParams {
  stageValue: string;
  existingReasons: string[];
  setSelectedReasons: (reasons: string[]) => void;
  restoreDraftFromPersisted: () => void;
}

export interface StageSubmenuCloseFns {
  rejected: () => void;
  resumeReject: () => void;
  callReject: () => void;
  quit: () => void;
}

export function useStageMenuSubmenus({
  stageValue,
  existingReasons,
  setSelectedReasons,
  restoreDraftFromPersisted,
}: UseStageMenuSubmenusParams) {
  const [isRejectionSubmenuOpen, setIsRejectionSubmenuOpen] = useState(false);
  const [isResumeRejectSubmenuOpen, setIsResumeRejectSubmenuOpen] =
    useState(false);
  const [isCallRejectSubmenuOpen, setIsCallRejectSubmenuOpen] = useState(false);
  const [isQuitSubmenuOpen, setIsQuitSubmenuOpen] = useState(false);

  const closeAllSubmenus = () => {
    setIsRejectionSubmenuOpen(false);
    setIsResumeRejectSubmenuOpen(false);
    setIsCallRejectSubmenuOpen(false);
    setIsQuitSubmenuOpen(false);
  };

  const createSubmenuOpenChangeHandler =
    (targetStage: string, setSubmenuOpen: (open: boolean) => void) =>
    (open: boolean) => {
      setSubmenuOpen(open);
      if (open) {
        if (stageValue === targetStage) {
          setSelectedReasons(
            reasonsForCurrentStage(targetStage, existingReasons || [])
          );
        } else {
          setSelectedReasons([]);
        }
        return;
      }
      restoreDraftFromPersisted();
    };

  const handleRejectionSubmenuOpenChange = createSubmenuOpenChangeHandler(
    HIRING_STAGES.REJECTED,
    setIsRejectionSubmenuOpen
  );
  const handleResumeRejectSubmenuOpenChange = createSubmenuOpenChangeHandler(
    HIRING_STAGES.RESUME_REJECT,
    setIsResumeRejectSubmenuOpen
  );
  const handleCallRejectSubmenuOpenChange = createSubmenuOpenChangeHandler(
    HIRING_STAGES.SCREENING_REJECT,
    setIsCallRejectSubmenuOpen
  );
  const handleQuitSubmenuOpenChange = createSubmenuOpenChangeHandler(
    HIRING_STAGES.QUIT,
    setIsQuitSubmenuOpen
  );

  const closeSubmenuFns: StageSubmenuCloseFns = {
    rejected: () => setIsRejectionSubmenuOpen(false),
    resumeReject: () => setIsResumeRejectSubmenuOpen(false),
    callReject: () => setIsCallRejectSubmenuOpen(false),
    quit: () => setIsQuitSubmenuOpen(false),
  };

  return {
    isRejectionSubmenuOpen,
    isResumeRejectSubmenuOpen,
    isCallRejectSubmenuOpen,
    isQuitSubmenuOpen,
    closeAllSubmenus,
    closeSubmenuFns,
    handleRejectionSubmenuOpenChange,
    handleResumeRejectSubmenuOpenChange,
    handleCallRejectSubmenuOpenChange,
    handleQuitSubmenuOpenChange,
  };
}
