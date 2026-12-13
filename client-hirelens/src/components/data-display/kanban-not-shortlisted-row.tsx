import type React from "react";
import type { Candidate } from "@/types/candidate";
import {
  NOT_SHORTLISTED_FROM_IN_REVIEW_ID,
  NOT_SHORTLISTED_FROM_INTERVIEW_ID,
} from "@/utils/map/kanban";
export interface KanbanNotShortlistedRowProps {
  fromReview: Candidate[];
  fromInterview: Candidate[];
  renderNotShortlisted: (
    columnId: string,
    list: Candidate[]
  ) => React.ReactNode;
}

export function KanbanNotShortlistedRow({
  fromReview,
  fromInterview,
  renderNotShortlisted,
}: KanbanNotShortlistedRowProps) {
  return (
    <div className="mt-4 grid grid-cols-1 gap-x-6 md:grid-cols-4 md:items-start">
      <div>
        {fromReview.length > 0
          ? renderNotShortlisted(NOT_SHORTLISTED_FROM_IN_REVIEW_ID, fromReview)
          : null}
      </div>
      <div>
        {fromInterview.length > 0
          ? renderNotShortlisted(
              NOT_SHORTLISTED_FROM_INTERVIEW_ID,
              fromInterview
            )
          : null}
      </div>
      <div />
      <div />
    </div>
  );
}
