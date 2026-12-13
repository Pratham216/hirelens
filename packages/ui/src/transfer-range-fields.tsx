import { cn } from "@hirelens/client-utils/cn";

export interface TransferRangeFieldsProps {
  rangeFrom: number | string;
  rangeTo: number | string;
  error?: string | null;
  onMinChange: (valStr: string) => void;
  onMaxChange: (valStr: string) => void;
  onBlur?: () => void;
  autoFocusMin?: boolean;
  minId?: string;
  maxId?: string;
  label?: string;
}

function sanitizeDigits(val: string): string {
  return val.replace(/[^0-9]/g, "");
}

function getRangeInputClassName(hasError: boolean): string {
  if (hasError) {
    return "border-danger-500 focus:border-danger-500 focus:ring-danger-500";
  }
  return "border-border focus:border-brand-400 focus:ring-brand-100";
}

export function TransferRangeFields({
  rangeFrom,
  rangeTo,
  error,
  onMinChange,
  onMaxChange,
  onBlur,
  autoFocusMin = false,
  minId,
  maxId,
  label = "Candidate Range:",
}: TransferRangeFieldsProps) {
  const hasError = Boolean(error);
  return (
    <div className="relative z-10 mt-2 flex flex-col items-start gap-1">
      <div className="flex items-center gap-2">
        <span className="whitespace-nowrap font-semibold text-fg-muted text-sm">
          {label}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-fg-muted text-xs">From</span>
          <input
            autoFocus={autoFocusMin}
            className={cn(
              "w-18 rounded-lg border bg-white px-2 py-1 text-center font-bold text-sm outline-none focus:ring-1",
              getRangeInputClassName(hasError)
            )}
            id={minId}
            onBlur={onBlur}
            onChange={(e) => onMinChange(sanitizeDigits(e.target.value))}
            placeholder=""
            type="text"
            value={rangeFrom || ""}
          />
          <span className="text-fg-muted text-xs">to</span>
          <input
            className={cn(
              "w-18 rounded-lg border bg-white px-2 py-1 text-center font-bold text-sm outline-none focus:ring-1",
              getRangeInputClassName(hasError)
            )}
            id={maxId}
            onBlur={onBlur}
            onChange={(e) => onMaxChange(sanitizeDigits(e.target.value))}
            placeholder=""
            type="text"
            value={rangeTo || ""}
          />
        </div>
      </div>
      {hasError ? (
        <span className="font-semibold text-danger-600 text-xs leading-none">
          {error}
        </span>
      ) : null}
    </div>
  );
}
