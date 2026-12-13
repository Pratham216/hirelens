

export function formatMoneyInput(value: string): string {
  const numeric = value.replace(/\D/g, "");
  if (!numeric) {
    return "";
  }
  if (numeric.length <= 3) {
    return numeric;
  }
  const lastThree = numeric.slice(-3);
  const remaining = numeric.slice(0, -3);
  return `${remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${lastThree}`;
}

export const CTC_FALLBACK = "Not disclosed";

const CTC_MISSING_TOKENS = new Set([
  "",
  "unknown",
  "null",
  "undefined",
  "n/a",
  "na",
  "not disclosed",
]);

function normalizeMoneyNumber(
  raw: string | number | null | undefined
): number | null {
  if (raw == null) {
    return null;
  }
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw <= 0) {
      return null;
    }
    return raw;
  }
  const text = String(raw).trim();
  if (CTC_MISSING_TOKENS.has(text.toLowerCase())) {
    return null;
  }
  const digitsOnly = text.replace(/[^\d.]/g, "");
  if (!digitsOnly) {
    return null;
  }
  const num = Number.parseFloat(digitsOnly);
  if (!Number.isFinite(num) || num <= 0) {
    return null;
  }
  return num;
}

export function formatMoneyValue(
  raw: string | number | null | undefined
): string | null {
  const num = normalizeMoneyNumber(raw);
  if (num == null) {
    return null;
  }
  return `₹${num.toLocaleString("en-IN")}`;
}

export function getSalaryPeriodLabel(
  salaryParam: string | null | undefined
): string {
  const lower = (salaryParam || "").toLowerCase().trim();
  if (lower.includes("month") || lower === "pm") {
    return "per month";
  }
  // "Per Year", "Yearly", "Per Annum", "Annually", "PA", "LPA" all mean yearly.
  if (
    lower.includes("year") ||
    lower.includes("annum") ||
    lower.includes("annual") ||
    lower === "pa" ||
    lower === "lpa"
  ) {
    return "per year";
  }
  return "";
}

export interface CtcDisplayInput {
  min?: string | number | null;
  max?: string | number | null;
  salaryParam?: string | null;
  shouldVisible?: boolean;
}

export function formatCtcDisplay(input: CtcDisplayInput): string {
  if (input.shouldVisible === false) {
    return CTC_FALLBACK;
  }
  const maxFormatted = formatMoneyValue(input.max ?? null);
  if (maxFormatted) {
    const period = getSalaryPeriodLabel(input.salaryParam);
    return period ? `${maxFormatted} ${period}` : maxFormatted;
  }
  const minFormatted = formatMoneyValue(input.min ?? null);
  if (minFormatted) {
    const period = getSalaryPeriodLabel(input.salaryParam);
    return period ? `${minFormatted} ${period}` : minFormatted;
  }
  return CTC_FALLBACK;
}

export function splitCtcDisplay(input: CtcDisplayInput): {
  text: string;
  amount: string;
  period: string;
} {
  const text = formatCtcDisplay(input);
  if (text === CTC_FALLBACK) {
    return { text, amount: CTC_FALLBACK, period: "" };
  }
  const period = getSalaryPeriodLabel(input.salaryParam);
  if (period && text.endsWith(` ${period}`)) {
    return {
      text,
      amount: text.slice(0, -period.length - 1),
      period,
    };
  }
  return { text, amount: text, period: "" };
}

export function formatSalaryRangeDisplay(input: CtcDisplayInput): string {
  if (input.shouldVisible === false) {
    return CTC_FALLBACK;
  }
  const minFormatted = formatMoneyValue(input.min ?? null);
  const maxFormatted = formatMoneyValue(input.max ?? null);
  const period = getSalaryPeriodLabel(input.salaryParam);
  const suffix = period ? ` ${period}` : "";
  if (minFormatted && maxFormatted) {
    return `${minFormatted}-${maxFormatted}${suffix}`;
  }
  if (minFormatted || maxFormatted) {
    return `${minFormatted || maxFormatted}${suffix}`;
  }
  return CTC_FALLBACK;
}

