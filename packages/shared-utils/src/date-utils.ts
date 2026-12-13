import { format, formatDistanceToNow } from "date-fns";
import { CTC_FALLBACK } from "./money.js";

export type DateInput = string | number | Date | null | undefined;

export type DateFormatStyle =
  | "short"
  | "medium"
  | "long"
  | "longDayFirst"
  | "monthYear"
  | "numeric"
  | "ordinal"
  | "datetime";

const STYLE_PATTERNS: Record<DateFormatStyle, string> = {
  short: "dd MMM yy",
  medium: "dd MMM yyyy",
  long: "MMMM d, yyyy",
  longDayFirst: "d MMMM yyyy",
  monthYear: "MMM yyyy",
  numeric: "dd/MM/yyyy",
  ordinal: "do MMM yyyy",
  datetime: "MMM d, yyyy, hh:mm a",
};

function toValidDate(dateInput: DateInput): Date | null {
  if (dateInput == null || dateInput === "") {
    return null;
  }
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(
  dateInput: DateInput,
  style: DateFormatStyle = "short"
): string {
  const date = toValidDate(dateInput);
  if (!date) {
    return "N/A";
  }
  return format(date, STYLE_PATTERNS[style]);
}

export type RelativeAppliedDateStyle = "applied" | "suffixed";

export function formatRelativeAppliedDate(
  dateInput: string | Date,
  style: RelativeAppliedDateStyle = "applied"
): string {
  const date = new Date(dateInput);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - targetDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (style === "suffixed") {
    const dateString = date.toDateString();
    if (diffDays === 0) {
      return `${dateString} (Today)`;
    }
    if (diffDays === 1) {
      return `${dateString} (Yesterday)`;
    }
    if (diffDays > 1) {
      return `${dateString} (${diffDays} days ago)`;
    }
    return dateString;
  }

  if (diffDays === 0) {
    return "Applied Today";
  }
  if (diffDays === 1) {
    return "Applied Yesterday";
  }
  if (diffDays > 1) {
    return `Applied ${diffDays} days ago`;
  }
  return `Applied on ${date.toDateString()}`;
}

export interface PostedOnDisplay {
  text: string;
  datePart: string;
  timePart: string;
}

export function formatPostedOnDisplay(createdAt: DateInput): PostedOnDisplay {
  const date = toValidDate(createdAt);
  if (!date) {
    return {
      text: CTC_FALLBACK,
      datePart: CTC_FALLBACK,
      timePart: CTC_FALLBACK,
    };
  }
  const text =
    `${String(date.toDateString())} | ${formatDistanceToNow(date, { addSuffix: true })}`
      .split(" ")
      .slice(1)
      .join(" ");
  const parts = text.split(" | ");
  return {
    text,
    datePart: parts[0] || "",
    timePart: parts[1]?.trim() ?? "",
  };
}

export function formatJobHeaderDateDisplay(
  dateInput?: string | Date | null
): string {
  const date = toValidDate(dateInput ?? null);
  if (!date) {
    return CTC_FALLBACK;
  }
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = String(date.getUTCFullYear());
  return `${day}-${month}-${year}`;
}

export function formatPostedDateDisplay(createdAt: DateInput): string {
  const date = toValidDate(createdAt);
  if (!date) {
    return CTC_FALLBACK;
  }
  return `Posted on ${format(date, STYLE_PATTERNS.long)}`;
}

export function formatExperienceDisplay(
  min?: string | number | null,
  max?: string | number | null,
  param?: string | null
): string {
  const unit = (param || "").trim() || "Years";
  const minText = min == null ? "" : String(min).trim();
  const maxText = max == null ? "" : String(max).trim();
  const hasMin = minText !== "" && minText !== "0";
  const hasMax =
    maxText !== "" && maxText !== "0" && maxText.toLowerCase() !== "null";
  if (hasMin && hasMax) {
    return `${minText}-${maxText} ${unit}`;
  }
  if (hasMin || hasMax) {
    return `${hasMin ? minText : maxText} ${unit}`;
  }
  return CTC_FALLBACK;
}
