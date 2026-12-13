import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import { OTPInput, REGEXP_ONLY_DIGITS, type SlotProps } from "input-otp";

const otpSlotVariants = cva(
  "relative flex h-14 w-12 cursor-text items-center justify-center rounded-xl border border-border bg-white text-center font-semibold text-fg text-xl shadow-2xs transition-all duration-200 sm:w-14",
  {
    variants: {
      tone: {
        default: "",
        error: "border-danger-500 bg-danger-50/40",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  }
);

export interface OtpBoxesProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  autoSubmit?: boolean;
  onComplete?: (value: string) => void;
  slotClassName?: string;
  containerClassName?: string;
  tone?: VariantProps<typeof otpSlotVariants>["tone"];
}

function OtpSlot({
  slotClassName = "",
  disabled = false,
  tone = "default",
  ...slot
}: SlotProps & {
  slotClassName?: string;
  disabled?: boolean;
  tone?: VariantProps<typeof otpSlotVariants>["tone"];
}) {
  return (
    <div
      className={cn(
        otpSlotVariants({ tone }),
        disabled && "cursor-not-allowed opacity-60",
        slot.isActive && "border-brand-500 outline-none ring-4 ring-signal-500/15",
        !slot.isActive &&
          "focus-within:border-signal-500 focus-within:outline-none focus-within:ring-4 focus-within:ring-signal-500/15",
        slotClassName
      )}
    >
      <div>{slot.char ?? slot.placeholderChar}</div>
      {slot.hasFakeCaret ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-6 w-px animate-pulse bg-inverted" />
        </div>
      ) : null}
    </div>
  );
}

export function OtpBoxes({
  value,
  onChange,
  length = 4,
  disabled = false,
  autoSubmit = true,
  onComplete,
  slotClassName = "",
  containerClassName,
  tone = "default",
}: OtpBoxesProps) {
  return (
    <OTPInput
      aria-label="Verification code"
      autoComplete="one-time-code"
      containerClassName={containerClassName ?? "flex gap-2 sm:gap-3"}
      disabled={disabled}
      inputMode="numeric"
      maxLength={length}
      onChange={(next) => {
        if (disabled) {
          return;
        }
        onChange(next);
        if (autoSubmit && next.length === length) {
          onComplete?.(next);
        }
      }}
      onComplete={() => {
        if (!autoSubmit && value.length === length) {
          onComplete?.(value);
        }
      }}
      pattern={REGEXP_ONLY_DIGITS}
      render={({ slots }) => (
        <>
          {slots.map((slot, index) => (
            <OtpSlot
              disabled={disabled}
              key={String(index)}
              slotClassName={slotClassName}
              tone={tone}
              {...slot}
            />
          ))}
        </>
      )}
      value={value}
    />
  );
}
