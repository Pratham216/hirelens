
export interface KanbanScreeningComment {
  id: string;
  text: string;
  hrUserName?: string;
  authorType: "recruiter" | "interviewer";
}

interface KanbanComment {
  _id?: string;
  text?: string;
  comment?: string;
  timestamp?: string;
  hrUserName?: string;
  authorType?: "recruiter" | "interviewer";
}

function getCommentText(comment: KanbanComment): string {
  return (comment.text || comment.comment || "").trim();
}

export function getKanbanScreeningComments(
  comments: KanbanComment[] | undefined
): KanbanScreeningComment[] {
  if (!comments || comments.length === 0) {
    return [];
  }

  return [...comments]
    .map((comment, index) => ({
      id:
        (comment as { _id?: string })._id ||
        comment.timestamp ||
        `comment-${index}`,
      text: getCommentText(comment),
      hrUserName: comment.hrUserName,
      authorType:
        comment.authorType === "interviewer" ? "interviewer" : "recruiter",
      timestamp: comment.timestamp
        ? new Date(comment.timestamp).getTime()
        : index,
    }))
    .filter((comment) => comment.text.length > 0)
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(({ id, text, hrUserName, authorType }) => ({
      id,
      text,
      hrUserName,
      authorType: authorType as "recruiter" | "interviewer",
    }));
}

export function groupKanbanScreeningComments(
  comments: KanbanScreeningComment[]
): {
  recruiterComments: KanbanScreeningComment[];
  interviewerComments: KanbanScreeningComment[];
} {
  const recruiterComments: KanbanScreeningComment[] = [];
  const interviewerComments: KanbanScreeningComment[] = [];

  for (const comment of comments) {
    if (comment.authorType === "interviewer") {
      interviewerComments.push(comment);
    } else {
      recruiterComments.push(comment);
    }
  }

  return { recruiterComments, interviewerComments };
}
