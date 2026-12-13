import type React from "react";
import { ModalShell } from "@/components/primitives/modal-shell";
import { QuerySentSuccessIcon } from "./query-sent-success-icon";

export interface EmailSentDialogProps {
  open: boolean;
  onClose: () => void;
}

export const EmailSentDialog: React.FC<EmailSentDialogProps> = ({
  open,
  onClose,
}) => (
  <ModalShell
    description="Our team will connect with you within 48 hours."
    onOpenChange={(next) => {
      if (!next) {
        onClose();
      }
    }}
    open={open}
    size="md"
    title="Query Sent"
  >
    <div className="flex flex-col items-center">
      <div className="my-6">
        <QuerySentSuccessIcon />
      </div>
    </div>
  </ModalShell>
);
