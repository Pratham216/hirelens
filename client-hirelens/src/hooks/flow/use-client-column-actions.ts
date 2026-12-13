import {
  buildClientNotShortlistedRejectReasons,
  HIRING_STAGES,
} from "@hirelens/contracts/hiring-stages";
import { useNotify } from "@/hooks/feedback/use-notify";

export interface UseClientColumnActionsOptions {
  candidateId: string | null;
  columnCandidateIds?: string[];
  onClientColumnActionComplete?: (params: {
    actedOnCandidateId: string;
    sourceColumnOrderedIds: string[];
  }) => void;
  handleStageChange: (newStage: string, reasons?: string[]) => Promise<void>;
  setIsNotShortlistedDialogOpen: (open: boolean) => void;
  setNotShortlistedFeedback: (feedback: string) => void;
  notShortlistedFeedback: string;
}

export function useClientColumnActions({
  candidateId,
  columnCandidateIds,
  onClientColumnActionComplete,
  handleStageChange,
  setIsNotShortlistedDialogOpen,
  setNotShortlistedFeedback,
  notShortlistedFeedback,
}: UseClientColumnActionsOptions) {
  const notify = useNotify();
  const finishClientColumnAction = () => {
    if (!(candidateId && onClientColumnActionComplete)) {
      return;
    }
    onClientColumnActionComplete({
      actedOnCandidateId: candidateId,
      sourceColumnOrderedIds: columnCandidateIds ?? [candidateId],
    });
  };

  const handleNotShortlistedConfirm = async () => {
    if (!candidateId) {
      return;
    }

    const feedback = notShortlistedFeedback.trim();
    if (!feedback) {
      notify.error("Please enter your feedback.");
      return;
    }
    const reasons = buildClientNotShortlistedRejectReasons(feedback);

    await handleStageChange(HIRING_STAGES.REJECTED, reasons).then(
      () => {
        setIsNotShortlistedDialogOpen(false);
        setNotShortlistedFeedback("");
        finishClientColumnAction();
        notify.success("Candidate marked as not shortlisted.", {
          id: "profile-not-shortlisted",
        });
      },
      (err: unknown) => {
        const message =
          err instanceof Error ? err.message : "Failed to save feedback.";
        notify.error(message);
      }
    );
  };

  const handleMoveToInterview = async () => {
    notify.success("Candidate moved to Interview Pipeline.", {
      id: "profile-move-interview",
    });
    await handleStageChange(HIRING_STAGES.CLIENT_INTERVIEW).then(
      () => {
        finishClientColumnAction();
      },
      (err: unknown) => {
        const message =
          err instanceof Error ? err.message : "Failed to move candidate.";
        notify.error(message);
      }
    );
  };

  const handleMoveToHired = async () => {
    notify.success("Candidate moved to Hired.", {
      id: "profile-move-hired",
    });
    await handleStageChange(HIRING_STAGES.HIRED).then(
      () => {
        finishClientColumnAction();
      },
      (err: unknown) => {
        const message =
          err instanceof Error ? err.message : "Failed to move candidate.";
        notify.error(message);
      }
    );
  };

  return {
    handleNotShortlistedConfirm,
    handleMoveToInterview,
    handleMoveToHired,
  };
}
