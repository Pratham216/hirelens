import { Check, X } from "lucide-react";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";

export function CommentEditActions({
  canSave,
  isSaving,
  onCancelEdit,
  onSaveEdit,
}: {
  canSave: boolean;
  isSaving: boolean;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <SecondaryButton
        className="h-8 gap-1 px-3 py-1.5 text-xs"
        onClick={onCancelEdit}
        tone="neutral"
        type="button"
      >
        <X className="h-3.5 w-3.5 shrink-0" />
        Cancel
      </SecondaryButton>
      <PrimaryButton
        className="h-8 gap-1 px-3 py-1.5 text-xs"
        disabled={!canSave}
        onClick={onSaveEdit}
        size="xs"
        type="button"
      >
        <Check className="h-3.5 w-3.5 shrink-0" />
        {isSaving ? "Saving..." : "Save"}
      </PrimaryButton>
    </div>
  );
}
