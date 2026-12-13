import {
  CLIENT_NOT_SHORTLISTED_MARKER,
  HIRING_STAGES,
  LEGACY_HIRING_STAGES,
} from "@hirelens/contracts/hiring-stages";
import type { Candidate } from "@/types/candidate";
import type { ClientKanbanColumn } from "@/utils/map/kanban";
import {
  CLIENT_KANBAN_COLUMNS,
  NOT_SHORTLISTED_COLUMN,
  NOT_SHORTLISTED_FROM_IN_REVIEW_ID,
  NOT_SHORTLISTED_FROM_INTERVIEW_ID,
} from "@/utils/map/kanban";
export function getOfferSentColumnBadge(candidate: {
  stage: string;
  rejectReason?: string[];
}): string | null {
  if (candidate.stage === HIRING_STAGES.JOINED) {
    return HIRING_STAGES.JOINED;
  }
  if (candidate.stage === HIRING_STAGES.QUIT) {
    const reasons = (candidate.rejectReason || []).filter(Boolean);
    if (reasons.length > 0) {
      return reasons.join(", ");
    }
    return HIRING_STAGES.QUIT;
  }
  return null;
}

export function getClientKanbanColumnForStage(
  stage: string
): ClientKanbanColumn | null {
  if (stage === HIRING_STAGES.REJECTED) {
    return NOT_SHORTLISTED_COLUMN;
  }

  return (
    CLIENT_KANBAN_COLUMNS.find((column) => column.stages.includes(stage)) ??
    null
  );
}

export function getNotShortlistedReason(
  rejectReason: string[] | undefined
): string {
  if (!rejectReason || rejectReason.length === 0) {
    return "";
  }
  return rejectReason
    .filter((r) => r && r !== CLIENT_NOT_SHORTLISTED_MARKER)
    .join(", ");
}

export function resolveCardNotShortlistedReason(
  columnId: string,
  rejectReason: Candidate["rejectReason"]
): string | undefined {
  const isNotShortlistedColumn =
    columnId === NOT_SHORTLISTED_COLUMN.id ||
    columnId.startsWith(LEGACY_HIRING_STAGES.NOT_SHORTLISTED);
  if (!isNotShortlistedColumn) {
    return undefined;
  }
  return getNotShortlistedReason(rejectReason) || undefined;
}

export function resolveCardStatusBadge(
  columnId: string,
  candidate: Candidate
): string | undefined {
  if (columnId !== HIRING_STAGES.OFFER_SENT) {
    return undefined;
  }
  return getOfferSentColumnBadge(candidate) || undefined;
}

export function resolveColumnClassName(
  bgColor: string,
  acceptDrop: boolean,
  isOver: boolean,
  isSameColumnDrop: boolean
): string {
  if (acceptDrop && isOver && !isSameColumnDrop) {
    return "scale-[1.01] border-brand-400 bg-brand-50/70 shadow-md ring-2 ring-brand-200";
  }
  if (acceptDrop && isSameColumnDrop) {
    return "border-border-strong bg-surface-muted/60";
  }
  return bgColor;
}

export function resolveHeightClass(
  fitContentHeight: boolean,
  fillHeight: boolean,
  minHeightClass: string
): string {
  if (fitContentHeight) {
    return "h-fit";
  }
  if (fillHeight) {
    return `h-full ${minHeightClass}`;
  }
  return minHeightClass;
}

export function columnMinHeightClass(
  listLength: number,
  mainColumnMinHeight: string
): string {
  if (listLength > 0) {
    return "min-h-0";
  }
  return mainColumnMinHeight;
}

export function resolveDropEffect(
  sourceColumnId: string | null,
  columnId: string
): "none" | "move" {
  if (sourceColumnId && sourceColumnId === columnId) {
    return "none";
  }
  return "move";
}

export function shouldClearDragOver(
  currentTarget: EventTarget | null,
  relatedTarget: EventTarget | null
): boolean {
  if (!(currentTarget instanceof Element)) {
    return true;
  }
  if (!(relatedTarget instanceof Node)) {
    return true;
  }
  return !currentTarget.contains(relatedTarget);
}

export function getKanbanCandidateName(candidate: Candidate): string {
  return (
    [candidate.firstName, candidate.middleName, candidate.lastName]
      .filter(Boolean)
      .join(" ") || "Unnamed Candidate"
  );
}

export function getKanbanBoardLists(columnData: Record<string, Candidate[]>) {
  const inReviewList = columnData["In Review"] || [];
  const interviewList = columnData["Interview Pipeline"] || [];
  const hiredList = columnData[HIRING_STAGES.HIRED] || [];
  const offerSentList = columnData[HIRING_STAGES.OFFER_SENT] || [];
  const notShortlistedFromReview =
    columnData[NOT_SHORTLISTED_FROM_IN_REVIEW_ID] || [];
  const notShortlistedFromInterview =
    columnData[NOT_SHORTLISTED_FROM_INTERVIEW_ID] || [];

  const hasAnyMainCards =
    inReviewList.length > 0 ||
    interviewList.length > 0 ||
    hiredList.length > 0 ||
    offerSentList.length > 0;
  const hasAnyNotShortlisted =
    notShortlistedFromReview.length > 0 ||
    notShortlistedFromInterview.length > 0;

  return {
    inReviewList,
    interviewList,
    hiredList,
    offerSentList,
    notShortlistedFromReview,
    notShortlistedFromInterview,
    hasAnyNotShortlisted,
    mainColumnMinHeight: hasAnyMainCards ? "min-h-0" : "min-h-112.5",
  };
}
