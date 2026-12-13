import type React from "react";
import { OtpEntry } from "@/components/forms/otp-entry";
import { ConfirmAction } from "@/components/primitives/confirm-action";
import { ModalShell } from "@/components/primitives/modal-shell";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SESSION_CONFLICT_COPY } from "@/constants/session-conflict.constants";
import type { SessionSwitchState } from "@/hooks/form/use-session-switch";
import { OTP_LENGTH } from "@/schemas/otp-page-otp-form-schema";

const SessionSwitchOtpStep: React.FC<{ state: SessionSwitchState }> = ({
  state,
}) => (
  <ModalShell
    description="We emailed a sign-in code to your account email. Enter it to continue."
    onOpenChange={(isOpen) => {
      if (!isOpen) {
        state.onCancel();
      }
    }}
    open={state.open}
    size="sm"
    title="Enter sign-in code"
  >
    <div className="flex flex-col items-center gap-4 pt-2">
      <OtpEntry
        disabled={state.isBusy}
        error={state.otpError}
        onChange={state.onOtpChange}
        onComplete={state.onConfirm}
        resend={{
          waiting: state.resendWaiting,
          secondsLeft: state.resendSecondsLeft,
          onResend: state.onResend,
        }}
        value={state.otp}
      />
      <PrimaryButton
        disabled={state.otp.length !== OTP_LENGTH}
        fullWidth
        isLoading={state.isBusy}
        loadingText="Verifying..."
        onClick={() => state.onConfirm()}
      >
        Verify and continue
      </PrimaryButton>
    </div>
  </ModalShell>
);

const SessionConflictDialog: React.FC<{ state: SessionSwitchState }> = ({
  state,
}) => {
  if (state.open && state.step === "otp") {
    return <SessionSwitchOtpStep state={state} />;
  }
  const copy = SESSION_CONFLICT_COPY[state.reason];
  return (
    <ConfirmAction
      cancelText="Cancel"
      confirmText={state.isBusy ? "Please wait..." : copy.confirmText}
      description={copy.description}
      isLoading={state.isBusy}
      onConfirm={state.onConfirm}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          state.onCancel();
        }
      }}
      open={state.open}
      showClose
      title={copy.title}
      tone="brand"
    />
  );
};

export { SessionConflictDialog };
