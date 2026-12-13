import { useOtpTimer } from "@hirelens/client-utils/use-otp-timer";
import { useState } from "react";
import { INVALID_OTP_MESSAGE } from "@/constants/otp-entry.constants";
import {
  confirmSignInApi,
  requestSessionSwitchOtpApi,
  type SessionConflictResult,
} from "@/services/sign-in-auth-api";
import type { AuthResponse } from "@/types/auth";
import { extractApiErrorMessage } from "@/utils/error/extract";

const PENDING_EXPIRED_CODE = "PENDING_SESSION_EXPIRED";

const errorCodeOf = (err: unknown): unknown =>
  (err as { response?: { data?: { code?: unknown } } })?.response?.data?.code;

export type SessionSwitchStep = "confirm" | "otp";

type PendingSwitch = Pick<SessionConflictResult, "otpRequired" | "reason"> & {
  token: string;
};

export interface SessionSwitchState {
  open: boolean;
  otpRequired: boolean;
  reason: SessionConflictResult["reason"];
  step: SessionSwitchStep;
  otp: string;
  otpError: string | null;
  isBusy: boolean;
  resendWaiting: boolean;
  resendSecondsLeft: number;
  onOtpChange: (value: string) => void;
  onConfirm: (code?: string) => void;
  onResend: () => void;
  onCancel: () => void;
}

interface UseSessionSwitchConfig {
  complete: (response: AuthResponse) => Promise<void>;
  fail: (err: unknown) => void;
}

export function useSessionSwitch({ complete, fail }: UseSessionSwitchConfig) {
  const [pending, setPending] = useState<PendingSwitch | null>(null);
  const [step, setStep] = useState<SessionSwitchStep>("confirm");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const { timer, isResend, startTimer } = useOtpTimer();

  const reset = () => {
    setPending(null);
    setStep("confirm");
    setOtp("");
    setOtpError(null);
    setIsBusy(false);
  };

  const abort = (err: unknown) => {
    reset();
    fail(err);
  };

  const sendOtp = (token: string) => {
    setIsBusy(true);
    setOtpError(null);
    requestSessionSwitchOtpApi(token).then(
      () => {
        setStep("otp");
        setIsBusy(false);
        startTimer();
      },
      (err: unknown) => {
        if (step === "otp") {
          setOtpError(extractApiErrorMessage(err));
          setIsBusy(false);
          return;
        }
        abort(err);
      }
    );
  };

  const confirm = (token: string, code?: string) => {
    setIsBusy(true);
    setOtpError(null);
    confirmSignInApi(token, code).then(
      (response) =>
        complete(response).then(() => {
          reset();
        }, abort),
      (err: unknown) => {
        if (code && errorCodeOf(err) !== PENDING_EXPIRED_CODE) {
          setOtpError(INVALID_OTP_MESSAGE);
          setIsBusy(false);
          return;
        }
        abort(err);
      }
    );
  };

  const onConfirm = (code?: string) => {
    if (!pending || isBusy) {
      return;
    }
    if (!pending.otpRequired) {
      confirm(pending.token);
      return;
    }
    if (step === "confirm") {
      sendOtp(pending.token);
      return;
    }
    confirm(pending.token, code ?? otp);
  };

  const state: SessionSwitchState = {
    open: pending !== null,
    otpRequired: pending?.otpRequired ?? false,
    reason: pending?.reason ?? "active_session",
    step,
    otp,
    otpError,
    isBusy,
    resendWaiting: isResend,
    resendSecondsLeft: timer,
    onOtpChange: setOtp,
    onConfirm,
    onResend: () => {
      if (pending && !isBusy) {
        sendOtp(pending.token);
      }
    },
    onCancel: reset,
  };

  return {
    start: (next: PendingSwitch) => {
      reset();
      setPending(next);
    },
    state,
  };
}
