import type React from "react";
import { ConfirmAction } from "@/components/primitives/confirm-action";

interface LogoutDialogProps {
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const LogoutDialog: React.FC<LogoutDialogProps> = ({
  open,
  onClose,
  onLogout,
}) => (
  <ConfirmAction
    cancelText="Cancel"
    confirmText="Log Out"
    description="You will be signed out of your account on this device."
    logoSrc="/hirelens-logo.svg"
    onConfirm={onLogout}
    onOpenChange={(next) => {
      if (!next) {
        onClose();
      }
    }}
    open={open}
    showClose
    title="Do you want to logout?"
    tone="brand"
  />
);

export { LogoutDialog };
