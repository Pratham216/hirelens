import { Flag, X } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { ModalFrame } from "@/components/primitives/modal-frame";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { TextareaField } from "@/components/primitives/textarea-field";
import { useNotify } from "@/hooks/feedback/use-notify";
import { useFlagCandidateMutation } from "@/hooks/mutation/flag-candidate-mutation";

export interface FlagCandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateId: string | null;
  candidateName?: string;
}

export function FlagCandidateModal({
  isOpen,
  onClose,
  candidateId,
  candidateName,
}: FlagCandidateModalProps) {
  const [reason, setReason] = useState("");
  const [isFlagSubmitting, setIsFlagSubmitting] = useState(false);
  const notify = useNotify();
  const flagMutation = useFlagCandidateMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!candidateId) {
      notify.error("Invalid candidate.");
      return;
    }

    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      notify.error("Please enter a reason for flagging this candidate.");
      return;
    }

    setIsFlagSubmitting(true);
    await flagMutation
      .mutateAsync({
        candidateId,
        reason: trimmedReason,
      })
      .then(
        () => {
          setReason("");
          onClose();
          setIsFlagSubmitting(false);
        },
        () => {
          setIsFlagSubmitting(false);
        }
      );
  };

  return (
    <ModalFrame
      className="max-w-lg"
      description={
        candidateName
          ? `Flag ${candidateName} for review`
          : "Flag candidate for review"
      }
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      open={isOpen}
      title="Flag Candidate"
    >
      <div className="p-6">
        <div className="flex items-center justify-between border-border border-b pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-danger-500/10 text-danger-600">
              <Flag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-fg text-lg">Flag Candidate</h3>
              {candidateName && (
                <p className="text-fg-muted text-sm">
                  Target: <span className="font-semibold">{candidateName}</span>
                </p>
              )}
            </div>
          </div>
          <IconButton
            disabled={isFlagSubmitting}
            label="Close flag candidate dialog"
            onClick={onClose}
            shape="rounded"
            size="xs"
          >
            <X className="h-5 w-5" />
          </IconButton>
        </div>

        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-1.5 block font-semibold text-fg text-xs uppercase tracking-wider"
              htmlFor="flag-reason"
            >
              Reason for Flagging <span className="text-danger-600">*</span>
            </label>
            <TextareaField
              autoFocus
              disabled={isFlagSubmitting}
              id="flag-reason"
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Experience is wrong, wrong contact details, name incorrect, suspicious details..."
              rows={4}
              value={reason}
              variant="default"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <SecondaryButton
              disabled={isFlagSubmitting}
              onClick={onClose}
              type="button"
            >
              Cancel
            </SecondaryButton>
            <SecondaryButton
              disabled={isFlagSubmitting}
              tone="danger-outline"
              type="submit"
            >
              {isFlagSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Flag className="h-4 w-4" />
                  <span>Send</span>
                </>
              )}
            </SecondaryButton>
          </div>
        </form>
      </div>
    </ModalFrame>
  );
}
