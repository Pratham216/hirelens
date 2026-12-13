import type { KanbanScreeningComment } from "@/utils/map/kanban-screening";
import { groupKanbanScreeningComments } from "@/utils/map/kanban-screening";

function ScreeningCommentList({
  comments,
}: {
  comments: KanbanScreeningComment[];
}) {
  return (
    <div
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.stopPropagation();
        }
      }}
      role="none"
    >
      <ul className="mt-1 list-disc space-y-1 pl-4 text-brand-500 text-xs">
        {comments.map((comment) => (
          <li className="whitespace-pre-wrap break-words" key={comment.id}>
            {comment.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ScreeningCommentsSection({
  comments,
}: {
  comments: KanbanScreeningComment[];
}) {
  const { recruiterComments, interviewerComments } =
    groupKanbanScreeningComments(comments);

  return (
    <div className="mt-3">
      <div className="font-semibold text-fg text-xs uppercase tracking-wide">
        Screening Comments
      </div>
      {comments.length === 0 ? (
        <p className="mt-1 text-fg-muted text-xs">No screening comments</p>
      ) : (
        <div className="mt-1 space-y-2">
          {recruiterComments.length > 0 ? (
            <div>
              <div className="font-medium text-fg-muted text-xs uppercase tracking-wide">
                Recruiter Comments
              </div>
              <ScreeningCommentList comments={recruiterComments} />
            </div>
          ) : null}
          {interviewerComments.length > 0 ? (
            <div>
              <div className="font-medium text-fg-muted text-xs uppercase tracking-wide">
                Interviewer Comments
              </div>
              <ScreeningCommentList comments={interviewerComments} />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
