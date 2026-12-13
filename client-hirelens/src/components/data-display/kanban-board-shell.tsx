import type React from "react";
import { KanbanNotShortlistedDialog } from "@/components/overlays/kanban-not-shortlisted-dialog";
import type { Candidate } from "@/types/candidate";
import type { ClientKanbanColumn } from "@/utils/map/kanban";
import { KanbanBoardGrid } from "./kanban-board-grid";
import type { KanbanColumnOptions } from "./kanban-column-options";
import { KanbanNotShortlistedRow } from "./kanban-not-shortlisted-row";
export interface KanbanBoardShellProps {
  inReviewList: Candidate[];
  interviewList: Candidate[];
  hiredList: Candidate[];
  offerSentList: Candidate[];
  mainColumnMinHeight: string;
  hasAnyNotShortlisted: boolean;
  notShortlistedFromReview: Candidate[];
  notShortlistedFromInterview: Candidate[];
  notShortlistedFeedback: string;
  notShortlistedCandidateId: string | null;
  renderColumn: (
    column: ClientKanbanColumn,
    list: Candidate[],
    options?: KanbanColumnOptions
  ) => React.ReactNode;
  renderNotShortlisted: (
    columnId: string,
    list: Candidate[]
  ) => React.ReactNode;
  onCloseNotShortlisted: () => void;
  onConfirmNotShortlisted: () => void;
  onFeedbackChange: (value: string) => void;
}

export function KanbanBoardShell({
  inReviewList,
  interviewList,
  hiredList,
  offerSentList,
  mainColumnMinHeight,
  hasAnyNotShortlisted,
  notShortlistedFromReview,
  notShortlistedFromInterview,
  notShortlistedFeedback,
  notShortlistedCandidateId,
  renderColumn,
  renderNotShortlisted,
  onCloseNotShortlisted,
  onConfirmNotShortlisted,
  onFeedbackChange,
}: KanbanBoardShellProps) {
  return (
    <div className="relative mt-3 flex w-full flex-1 flex-col">
      <KanbanBoardGrid
        hiredList={hiredList}
        inReviewList={inReviewList}
        interviewList={interviewList}
        mainColumnMinHeight={mainColumnMinHeight}
        offerSentList={offerSentList}
        renderColumn={renderColumn}
      />

      {hasAnyNotShortlisted ? (
        <KanbanNotShortlistedRow
          fromInterview={notShortlistedFromInterview}
          fromReview={notShortlistedFromReview}
          renderNotShortlisted={renderNotShortlisted}
        />
      ) : null}

      <KanbanNotShortlistedDialog
        feedback={notShortlistedFeedback}
        isOpen={Boolean(notShortlistedCandidateId)}
        onClose={onCloseNotShortlisted}
        onConfirm={onConfirmNotShortlisted}
        onFeedbackChange={onFeedbackChange}
      />
    </div>
  );
}
