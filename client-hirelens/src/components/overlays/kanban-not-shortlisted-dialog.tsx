import { X } from "lucide-react";
import type React from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { ModalFrame } from "@/components/primitives/modal-frame";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { TextareaField } from "@/components/primitives/textarea-field";

export interface KanbanNotShortlistedDialogProps {
  isOpen: boolean;
  feedback: string;
  onClose: () => void;
  onConfirm: () => void;
  onFeedbackChange: (feedback: string) => void;
}

export const KanbanNotShortlistedDialog: React.FC<
  KanbanNotShortlistedDialogProps
> = ({ isOpen, feedback, onClose, onConfirm, onFeedbackChange }) => {
  return (
    <ModalFrame
      description="Enter your feedback before saving this decision"
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      open={isOpen}
      title="Not Shortlisted"
    >
      <div className="p-6">
        <div className="flex items-center justify-between border-border border-b pb-3">
          <h3 className="font-semibold text-fg text-lg">Not Shortlisted</h3>
          <IconButton
            label="Close dialog"
            onClick={onClose}
            shape="circle"
            size="xs"
            tone="muted"
          >
            <X className="h-5 w-5" />
          </IconButton>
        </div>

        <p className="mt-3 text-fg-muted text-sm">
          Enter your feedback before saving this decision.
        </p>

        <div className="mt-4">
          <label
            className="mb-2 block font-semibold text-fg-muted text-xs"
            htmlFor="not-shortlisted-feedback"
          >
            Your Feedback
          </label>
          <TextareaField
            id="not-shortlisted-feedback"
            onChange={(e) => onFeedbackChange(e.target.value)}
            placeholder="Enter your feedback"
            rows={4}
            value={feedback}
            variant="default"
          />
        </div>

        <div className="mt-6 flex justify-end gap-3 border-border border-t pt-4">
          <SecondaryButton onClick={onClose} type="button">
            Cancel
          </SecondaryButton>
          <SecondaryButton
            onClick={onConfirm}
            tone="danger-outline"
            type="button"
          >
            Save Feedback
          </SecondaryButton>
        </div>
      </div>
    </ModalFrame>
  );
};
