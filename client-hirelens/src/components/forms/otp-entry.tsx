import { Clock, RotateCw } from "lucide-react";
import { ErrorMessage } from "@/components/forms/error-message";
import { LinkButton } from "@/components/primitives/link-button";
import { OtpBoxes } from "@/components/primitives/ui-kit";
import { OTP_LENGTH } from "@/schemas/otp-page-otp-form-schema";

export interface OtpEntryResend {
  waiting: boolean;
  secondsLeft: number;
  disabled?: boolean;
  onResend: () => void;
}

export interface OtpEntryProps {
  value: string;
  onChange: (value: string) => void;
  onComplete: (code: string) => void;
  error?: string | null;
  disabled?: boolean;
  resend: OtpEntryResend;
  /** "page": full-width boxes for the standalone code page. */
  size?: "compact" | "page";
}

export function OtpEntry({
  value,
  onChange,
  onComplete,
  error,
  disabled = false,
  resend,
  size = "compact",
}: OtpEntryProps) {
  if (size === "page") {
    return (
      <PageOtpEntry
        disabled={disabled}
        error={error}
        onChange={onChange}
        onComplete={onComplete}
        resend={resend}
        value={value}
      />
    );
  }
  return (
    <div className="flex flex-col items-start gap-3">
      <OtpBoxes
        disabled={disabled}
        length={OTP_LENGTH}
        onChange={onChange}
        onComplete={onComplete}
        tone={error ? "error" : "default"}
        value={value}
      />
      <ErrorMessage message={error ?? undefined} type="error" />
      <p className="mt-1 text-fg-muted text-sm">
        Didn't get the code?{" "}
        {resend.waiting ? (
          <span>
            Resend in{" "}
            <span className="font-semibold text-brand-500">
              {resend.secondsLeft}s
            </span>
          </span>
        ) : (
          <LinkButton
            disabled={disabled || resend.disabled}
            onClick={resend.onResend}
          >
            Resend code
          </LinkButton>
        )}
      </p>
    </div>
  );
}

function formatCountdown(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function PageOtpEntry({
  value,
  onChange,
  onComplete,
  error,
  disabled = false,
  resend,
}: Omit<OtpEntryProps, "size">) {
  return (
    <div className="flex w-full flex-col gap-3">
      <OtpBoxes
        containerClassName="grid w-full grid-cols-4 gap-2.5 sm:gap-3"
        disabled={disabled}
        length={OTP_LENGTH}
        onChange={onChange}
        onComplete={onComplete}
        slotClassName="h-16 w-full! text-2xl sm:w-full!"
        tone={error ? "error" : "default"}
        value={value}
      />
      <ErrorMessage message={error ?? undefined} type="error" />
      <div className="flex items-center justify-between rounded-xl bg-surface-muted px-4 py-3 text-sm">
        <span className="text-fg-muted">Didn&apos;t get the code?</span>
        {resend.waiting ? (
          <span className="inline-flex items-center gap-2 font-medium text-fg-muted tabular-nums">
            <Clock aria-hidden="true" className="h-4 w-4" />
            Resend in {formatCountdown(resend.secondsLeft)}
          </span>
        ) : (
          <button
            className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700 disabled:opacity-50"
            disabled={disabled || resend.disabled}
            onClick={resend.onResend}
            type="button"
          >
            <RotateCw aria-hidden="true" className="h-4 w-4" />
            Resend code
          </button>
        )}
      </div>
    </div>
  );
}
