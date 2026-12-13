import type React from "react";

import { useKanbanBoard } from "@/hooks/flow/use-kanban";
import type { KanbanBoardProps } from "./kanban-board-props";
import { KanbanBoardShell } from "./kanban-board-shell";

export const KanbanBoard: React.FC<KanbanBoardProps> = (props) => {
  const {
    notShortlistedCandidateId,
    notShortlistedFeedback,
    setNotShortlistedFeedback,
    closeNotShortlistedDialog,
    boardLists,
    renderColumn,
    renderNotShortlisted,
    handleNotShortlistedConfirm,
  } = useKanbanBoard(props);

  const {
    inReviewList,
    interviewList,
    hiredList,
    offerSentList,
    notShortlistedFromReview,
    notShortlistedFromInterview,
    hasAnyNotShortlisted,
    mainColumnMinHeight,
  } = boardLists;

  return (
    <KanbanBoardShell
      hasAnyNotShortlisted={hasAnyNotShortlisted}
      hiredList={hiredList}
      inReviewList={inReviewList}
      interviewList={interviewList}
      mainColumnMinHeight={mainColumnMinHeight}
      notShortlistedCandidateId={notShortlistedCandidateId}
      notShortlistedFeedback={notShortlistedFeedback}
      notShortlistedFromInterview={notShortlistedFromInterview}
      notShortlistedFromReview={notShortlistedFromReview}
      offerSentList={offerSentList}
      onCloseNotShortlisted={closeNotShortlistedDialog}
      onConfirmNotShortlisted={() => {
        handleNotShortlistedConfirm();
      }}
      onFeedbackChange={setNotShortlistedFeedback}
      renderColumn={renderColumn}
      renderNotShortlisted={renderNotShortlisted}
    />
  );
};
