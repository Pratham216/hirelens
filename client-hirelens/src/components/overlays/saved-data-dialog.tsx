import type React from "react";
import { ModalShell } from "@/components/primitives/modal-shell";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";

interface SavedDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStartFresh: () => void;
  onContinueWithPrevious: () => void;
}

const SavedDataDialog: React.FC<SavedDataDialogProps> = ({
  open,
  onOpenChange,
  onStartFresh,
  onContinueWithPrevious,
}) => {
  const handleStartFresh = () => {
    onOpenChange(false);
    onStartFresh();
  };

  const handleContinueWithPrevious = () => {
    onOpenChange(false);
    onContinueWithPrevious();
  };

  return (
    <ModalShell
      description="Do you want to continue with the saved data or start fresh?"
      footer={
        <>
          <div className="flex-1">
            <PrimaryButton
              className="whitespace-nowrap"
              fullWidth
              onClick={handleStartFresh}
              size="sm"
            >
              Start Fresh
            </PrimaryButton>
          </div>
          <div className="flex-1">
            <SecondaryButton
              className="whitespace-nowrap"
              fullWidth
              onClick={handleContinueWithPrevious}
            >
              Continue with Previous
            </SecondaryButton>
          </div>
        </>
      }
      onOpenChange={onOpenChange}
      open={open}
      size="lg"
      title="You were already entering a job post."
    />
  );
};

export { SavedDataDialog };
