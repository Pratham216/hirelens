import type React from "react";
import { StatusBlockButton } from "@/components/primitives/status-block-button";

interface UploadProcessActionsProps {
  onCancel: () => void;
  onContinueBackground: () => void;
  isCancelling?: boolean;
}

export const UploadProcessActions: React.FC<UploadProcessActionsProps> = ({
  onCancel,
  onContinueBackground,
  isCancelling = false,
}) => (
  <div className="mt-4 flex w-full gap-4">
    <StatusBlockButton disabled={isCancelling} onClick={onCancel} tone="danger">
      {isCancelling ? "Cancelling..." : "Cancel Grading"}
    </StatusBlockButton>

    <StatusBlockButton onClick={onContinueBackground} tone="success">
      Continue In Background
    </StatusBlockButton>
  </div>
);
