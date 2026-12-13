import { StageDecisionButton } from "@/components/primitives/stage-decision-button";

export interface ClientColumnActionsProps {
  showInReviewActions: boolean;
  showInterviewActions: boolean;
  onOpenNotShortlisted: () => void;
  onMoveToInterview: () => Promise<void>;
  onMoveToHired: () => Promise<void>;
}

export function ClientColumnActions({
  showInReviewActions,
  showInterviewActions,
  onOpenNotShortlisted,
  onMoveToInterview,
  onMoveToHired,
}: ClientColumnActionsProps) {
  if (!(showInReviewActions || showInterviewActions)) {
    return null;
  }

  return (
    <div className="mb-4 flex items-center gap-2">
      <StageDecisionButton onClick={onOpenNotShortlisted} tone="danger">
        Not Shortlisted
      </StageDecisionButton>
      {showInReviewActions ? (
        <StageDecisionButton
          onClick={() => {
            onMoveToInterview();
          }}
          tone="warning"
        >
          Move to Interview
        </StageDecisionButton>
      ) : (
        <StageDecisionButton
          onClick={() => {
            onMoveToHired();
          }}
          tone="success"
        >
          Move to Hired
        </StageDecisionButton>
      )}
    </div>
  );
}
