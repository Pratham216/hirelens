import type React from "react";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { TextareaField } from "@/components/primitives/textarea-field";
import { COMMENTS_CONFIG } from "@/constants/candidate-profile.constants";

export function CommentInput({
  comments,
  commentLength,
  isSavingComment,
  isCommentValid,
  onCommentsChange,
  onSave,
}: CommentInputProps) {
  return (
    <div className="flex flex-col space-y-1.5">
      <div className="relative overflow-hidden rounded-xl border border-border-strong bg-white">
        <TextareaField
          maxLength={COMMENTS_CONFIG.maxLength}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onCommentsChange(e.target.value)
          }
          onKeyDown={(e) => {
            e.stopPropagation();
          }}
          placeholder={COMMENTS_CONFIG.placeholder}
          rows={2}
          value={comments}
        />
        <div className="flex items-center justify-between border-border border-t bg-surface-muted px-2 py-1">
          <span className="text-fg-muted text-xs">
            {commentLength}/{COMMENTS_CONFIG.maxLength} characters
          </span>
          <SecondaryButton
            className="border-none px-3 py-1 text-xs shadow-none"
            disabled={isSavingComment || !isCommentValid}
            onClick={() => {
              onSave();
            }}
            type="button"
          >
            {isSavingComment ? "Saving..." : "Save"}
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
}

export interface CommentInputProps {
  comments: string;
  commentLength: number;
  isSavingComment: boolean;
  isCommentValid: boolean;
  onCommentsChange: (value: string) => void;
  onSave: () => void;
}
