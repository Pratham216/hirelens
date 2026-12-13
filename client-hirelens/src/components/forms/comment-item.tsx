import { Edit2, Trash2 } from "lucide-react";
import { IconButton } from "@/components/primitives/icon-button";
import { TextareaField } from "@/components/primitives/textarea-field";
import { COMMENTS_CONFIG } from "@/constants/candidate-profile.constants";
import type { CommentView } from "@/hooks/flow/candidate-comments";
import { CommentEditActions } from "./comment-edit-actions";

export function CommentItem({
  comment,
  editingId,
  editText,
  isWorking,
  deletingId,
  onEditTextChange,
  onCancelEdit,
  onSaveEdit,
  onStartEdit,
  onDelete,
}: CommentItemProps) {
  const isEditing = editingId === comment.id;
  const canSave = editText.trim().length > 0 && !isWorking;
  const isDeleting = deletingId === comment.id;

  return (
    <div className="rounded-xl border-brand-500 border-l-4 bg-white px-2 py-1 shadow-sm">
      {isEditing ? (
        <div className="space-y-1.5">
          <span className="font-medium text-fg-muted text-xs uppercase tracking-wide">
            {comment.authorLabel}
          </span>
          <TextareaField
            maxLength={COMMENTS_CONFIG.maxLength}
            onChange={(e) => onEditTextChange(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
            }}
            rows={2}
            value={editText}
            variant="compact"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-left text-fg-muted text-xs">
              {editText.length}/{COMMENTS_CONFIG.maxLength} characters
            </span>
            <CommentEditActions
              canSave={canSave}
              isSaving={isWorking}
              onCancelEdit={onCancelEdit}
              onSaveEdit={onSaveEdit}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium text-fg-muted text-xs uppercase tracking-wide">
            {comment.authorLabel}
          </span>
          <p className="wrap-break-word text-left text-fg text-sm">
            {comment.text}
          </p>
          <div className="mt-0.5 flex items-center justify-between border-border border-t pt-0.5">
            <span className="text-fg-muted text-xs">
              {!!comment.timestamp &&
                new Date(comment.timestamp).toLocaleString(
                  COMMENTS_CONFIG.locale,
                  {
                    timeZone: COMMENTS_CONFIG.timeZone,
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }
                )}
            </span>
            <div className="flex items-center gap-1">
              <IconButton
                label="Edit comment"
                onClick={() => onStartEdit(comment)}
                size="xs"
              >
                <Edit2 size={13} />
              </IconButton>
              <IconButton
                disabled={isDeleting || isWorking}
                label="Delete comment"
                onClick={() => onDelete(comment.id)}
                size="xs"
              >
                <Trash2 size={13} />
              </IconButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export interface CommentItemProps {
  comment: CommentView;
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
