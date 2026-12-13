import type React from "react";

import { StageDecisionButton } from "@/components/primitives/stage-decision-button";

import {
  IN_REVIEW_COLUMN_ID,
  INTERVIEW_PIPELINE_COLUMN_ID,
} from "@/utils/map/kanban";

export function buildKanbanCardFooter(params: {
  columnId: string;
  candidateId: string;
  onNotShortlisted: (event: React.MouseEvent, candidateId: string) => void;
  onMoveToInterview: (candidateId: string) => void;
  onMoveToHired: (candidateId: string) => void;
  onMoveToStage?: (candidateId: string, columnId: string) => void;
}): React.ReactNode | undefined {
  const {
    columnId,
    candidateId,
    onNotShortlisted,
    onMoveToInterview,
    onMoveToHired,
  } = params;

  if (columnId === IN_REVIEW_COLUMN_ID) {
    return (
      <div className="flex items-center justify-between gap-2">
        <StageDecisionButton
          onClick={(event) => onNotShortlisted(event, candidateId)}
          tone="danger"
        >
          Not Shortlisted
        </StageDecisionButton>
        <StageDecisionButton
          onClick={(event) => {
            event.stopPropagation();
            onMoveToInterview(candidateId);
          }}
          tone="warning"
        >
          Move to Interview
        </StageDecisionButton>
      </div>
    );
  }

  if (columnId === INTERVIEW_PIPELINE_COLUMN_ID) {
    return (
      <div className="flex items-center justify-between gap-2">
        <StageDecisionButton
          onClick={(event) => onNotShortlisted(event, candidateId)}
          tone="danger"
        >
          Not Shortlisted
        </StageDecisionButton>
        <StageDecisionButton
          onClick={(event) => {
            event.stopPropagation();
            onMoveToHired(candidateId);
          }}
          tone="success"
        >
          Move to Hired
        </StageDecisionButton>
      </div>
    );
  }

  return undefined;
}
