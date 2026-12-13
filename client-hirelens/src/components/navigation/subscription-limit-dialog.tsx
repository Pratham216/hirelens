import type React from "react";
import { ModalShell } from "@/components/primitives/modal-shell";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SubscriptionLimitWarningIcon } from "./subscription-limit-warning-icon";

export interface SubscriptionLimitDialogProps {
  open: boolean;
  onClose: () => void;
  onConnectWithTeam: () => void;
}

export const SubscriptionLimitDialog: React.FC<
  SubscriptionLimitDialogProps
> = ({ open, onClose, onConnectWithTeam }) => (
  <ModalShell
    description="Seems like you're finding great talent! You have exhausted your free 3 job posting. To get access to more job posting, connect with our team."
    footer={
      <PrimaryButton
        fullWidth
        onClick={onConnectWithTeam}
        size="sm"
        type="button"
      >
        Connect With Team
      </PrimaryButton>
    }
    onOpenChange={(next) => {
      if (!next) {
        onClose();
      }
    }}
    open={open}
    size="md"
    title="Limit Exhausted"
  >
    <div className="flex flex-col items-center">
      <div className="my-6">
        <SubscriptionLimitWarningIcon />
      </div>
    </div>
  </ModalShell>
);
