import {
  buildClientNotShortlistedRejectReasons,
  HIRING_STAGES,
  LEGACY_HIRING_STAGES,
} from "@hirelens/contracts/hiring-stages";
import type {
  HandleHiringStageChange,
  OnClientColumnActionComplete,
} from "@/components/data-display/kanban-board-props";
import type { Candidate } from "@/types/candidate";
import {
  CLIENT_KANBAN_COLUMNS,
  getColumnIdForStage,
  getNotShortlistedSourceColumnId,
  getTargetStageForColumn,
  INTERVIEW_PIPELINE_COLUMN_ID,
  isClientKanbanVisibleCandidate,
  NOT_SHORTLISTED_FROM_IN_REVIEW_ID,
  NOT_SHORTLISTED_FROM_INTERVIEW_ID,
} from "@/utils/map/kanban";

function assignCandidateToColumn(
  data: Record<string, Candidate[]>,
  candidate: Candidate
): void {
  const stage = candidate.stage;
  if (
    stage === HIRING_STAGES.CLIENT_REVIEW ||
    stage === LEGACY_HIRING_STAGES.CLIENT_PIPELINE
  ) {
    data["In Review"].push(candidate);
    return;
  }
  if (stage === HIRING_STAGES.CLIENT_INTERVIEW) {
    data["Interview Pipeline"].push(candidate);
    return;
  }
  if (stage === HIRING_STAGES.HIRED) {
    data[HIRING_STAGES.HIRED].push(candidate);
    return;
  }
  if (
    stage === HIRING_STAGES.OFFER_SENT ||
    stage === HIRING_STAGES.JOINED ||
    stage === HIRING_STAGES.QUIT
  ) {
    data[HIRING_STAGES.OFFER_SENT].push(candidate);
    return;
  }
  if (stage === HIRING_STAGES.REJECTED) {
    if (!isClientKanbanVisibleCandidate(candidate)) {
      return;
    }
    const source = getNotShortlistedSourceColumnId(candidate.stageHistory);
    if (source === INTERVIEW_PIPELINE_COLUMN_ID) {
      data[NOT_SHORTLISTED_FROM_INTERVIEW_ID].push(candidate);
      return;
    }
    data[NOT_SHORTLISTED_FROM_IN_REVIEW_ID].push(candidate);
  }
}

export function buildKanbanColumnData(
  candidates: Candidate[]
): Record<string, Candidate[]> {
  const data: Record<string, Candidate[]> = {
    "In Review": [],
    "Interview Pipeline": [],
    [HIRING_STAGES.HIRED]: [],
    [HIRING_STAGES.OFFER_SENT]: [],
    [NOT_SHORTLISTED_FROM_IN_REVIEW_ID]: [],
    [NOT_SHORTLISTED_FROM_INTERVIEW_ID]: [],
  };

  for (const candidate of candidates) {
    assignCandidateToColumn(data, candidate);
  }

  return data;
}

export async function confirmNotShortlisted(params: {
  candidateId: string | null;
  feedback: string;
  handleHiringStageChange: HandleHiringStageChange;
  onSuccess: () => void;
  sourceColumnOrderedIds?: string[];
  onClientColumnActionComplete?: OnClientColumnActionComplete;
}): Promise<boolean> {
  const {
    candidateId,
    feedback,
    handleHiringStageChange,
    onSuccess,
    sourceColumnOrderedIds,
    onClientColumnActionComplete,
  } = params;
  if (!candidateId) {
    return false;
  }

  const trimmedFeedback = feedback.trim();
  if (!trimmedFeedback) {
    return false;
  }

  return await handleHiringStageChange(
    candidateId,
    HIRING_STAGES.REJECTED,
    buildClientNotShortlistedRejectReasons(trimmedFeedback)
  ).then(
    () => {
      onSuccess();
      if (sourceColumnOrderedIds && onClientColumnActionComplete) {
        onClientColumnActionComplete({
          actedOnCandidateId: candidateId,
          sourceColumnOrderedIds,
        });
      }
      return true;
    },
    () => false
  );
}

export interface KanbanDropEvent {
  preventDefault(): void;
  dataTransfer: { getData(type: string): string } | null;
}

export async function dropCandidateOnColumn(params: {
  event: KanbanDropEvent;
  columnId: string;
  candidates: Candidate[];
  handleHiringStageChange: HandleHiringStageChange;
  clearDragState: () => void;
}): Promise<string | null> {
  const {
    event,
    columnId,
    candidates,
    handleHiringStageChange,
    clearDragState,
  } = params;

  event.preventDefault();
  clearDragState();

  const candidateId = event.dataTransfer?.getData("text/plain");
  if (!candidateId) {
    return null;
  }

  const candidate = candidates.find((item) => item._id === candidateId);
  const currentColumnId = candidate
    ? getColumnIdForStage(candidate.stage, candidate.stageHistory)
    : null;
  if (currentColumnId === columnId) {
    return null;
  }

  const targetStage = getTargetStageForColumn(columnId);
  if (!targetStage) {
    return null;
  }

  const columnTitle =
    CLIENT_KANBAN_COLUMNS.find((column) => column.id === columnId)?.title ??
    columnId;

  await handleHiringStageChange(candidateId, targetStage);
  return columnTitle;
}
