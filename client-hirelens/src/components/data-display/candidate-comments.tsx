import { Notebook } from "lucide-react";
import type React from "react";
import { useCandidateComments } from "@/hooks/flow/candidate-comments";
import type { Comment } from "@/types/candidate-profile";
import { CommentInput } from "../forms/comment-input";
import { PreviousComments } from "../forms/previous-comments";

export interface CandidateCommentsProps {
  candidateId: string | null;
  comments: Comment[];
}

export const CandidateComments: React.FC<CandidateCommentsProps> = ({
  candidateId,
  comments: sourceComments,
}) => {
  const panel = useCandidateComments({ candidateId, sourceComments });

  return (
    <div className="my-1 w-full rounded-2xl border border-border bg-white p-4 shadow-2xs">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Notebook size={15} />
        </span>
        <h3 className="font-semibold text-base text-fg">Screening comments</h3>
      </div>

      <div className="space-y-2">
        <CommentInput
          commentLength={panel.draft.length}
          comments={panel.draft}
          isCommentValid={panel.canSave}
          isSavingComment={panel.isWorking}
          onCommentsChange={panel.setDraft}
          onSave={() => {
            panel.saveNew();
          }}
        />

        <div className="mt-2.5">
          <h4 className="mb-1.5 font-semibold text-fg-muted text-xs uppercase tracking-wide">
            Previous comments
          </h4>
          <PreviousComments
            comments={panel.comments}
            deletingId={panel.deletingId}
            editingId={panel.editingId}
            editText={panel.editText}
            isWorking={panel.isWorking}
            onCancelEdit={panel.cancelEdit}
            onDelete={(commentId) => {
              panel.remove(commentId);
            }}
            onEditTextChange={panel.setEditText}
            onSaveEdit={() => {
              panel.saveEdit();
            }}
            onStartEdit={panel.startEdit}
          />
        </div>
      </div>
    </div>
  );
};
