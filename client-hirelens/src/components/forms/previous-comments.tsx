import { cn } from "@hirelens/client-utils/cn";
import { Notebook } from "lucide-react";
import type { CommentView } from "@/hooks/flow/candidate-comments";
import { CommentItem } from "./comment-item";

export function PreviousComments({
  comments,
  editingId,
  editText,
  isWorking,
  deletingId,
  onEditTextChange,
  onCancelEdit,
  onSaveEdit,
  onStartEdit,
  onDelete,
}: PreviousCommentsProps) {
  if (comments.length === 0) {
    return (
      <div className="flex h-31.25 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-muted p-4">
        <div className="text-center text-fg-muted">
          <Notebook className="mx-auto mb-2 opacity-50" size={24} />
          <p className="text-sm">Comment history will appear here</p>
        </div>
      </div>
    );
  }

  const isSingleColumn = comments.length <= 2;

  return (
    <div
      className={cn(
        "grid h-40 content-start items-start gap-1.5 overflow-y-auto rounded-xl border border-border bg-surface-muted p-1.5",
        isSingleColumn ? "grid-cols-1" : "grid-cols-2"
      )}
    >
      {comments.map((comment) => (
        <CommentItem
          comment={comment}
          deletingId={deletingId}
          editingId={editingId}
          editText={editText}
          isWorking={isWorking}
          key={comment.id}
          onCancelEdit={onCancelEdit}
          onDelete={onDelete}
          onEditTextChange={onEditTextChange}
          onSaveEdit={onSaveEdit}
          onStartEdit={onStartEdit}
        />
      ))}
    </div>
  );
}

export interface PreviousCommentsProps {
  comments: CommentView[];
  editingId: string | null;
  editText: string;
  isWorking: boolean;
  deletingId: string | null;
  onEditTextChange: (value: string) => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onStartEdit: (comment: CommentView) => void;
  onDelete: (commentId: string) => void;
}
