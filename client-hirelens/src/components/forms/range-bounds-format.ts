import {
  isSalaryRangeValid,
  SALARY_RANGE_MESSAGE,
} from "@/schemas/salary-range.refine";
import { EXPERIENCE_RANGE_MESSAGE } from "@/schemas/skill-based-jd-create-jd-create-jd-form-schema";

const CURRENCY_AND_COMMA_REGEX = /[₹,]/g;
const DIGITS_ONLY_REGEX = /^\d*$/;
const NON_DIGITS_REGEX = /\D/g;
const COMMA_POSITION_REGEX = /\B(?=(\d{2})+(?!\d))/g;

function formatIndianCommas(digits: string): string {
  if (digits.length <= 3) {
    return digits;
  }
  const lastThree = digits.slice(-3);
  const remaining = digits.slice(0, -3);
  return `${remaining.replace(COMMA_POSITION_REGEX, ",")},${lastThree}`;
}

export function formatInrBound(rawInput: string): string | null {
  const numericValue = rawInput.replace(CURRENCY_AND_COMMA_REGEX, "");
  if (!DIGITS_ONLY_REGEX.test(numericValue)) {
    return null;
  }
  if (!numericValue) {
    return "";
  }
  return `₹${formatIndianCommas(numericValue)}`;
}

export function formatPlainBound(rawInput: string): string {
  return rawInput.replace(NON_DIGITS_REGEX, "");
}

export function parsePlainBound(value: string): number | null {
  if (!value) {
    return null;
  }
  const parsed = Number.parseFloat(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export function isRangeSchemaMessage(message?: string): boolean {
  return (
    message === SALARY_RANGE_MESSAGE || message === EXPERIENCE_RANGE_MESSAGE
  );
}

export function resolveImmediateRangeError(
  rangeKind: "salary" | "experience" | undefined,
  minValue: string,
  maxValue: string
): string | null {
  if (rangeKind === "salary") {
    return isSalaryRangeValid({
      minSalary: minValue,
      maxSalary: maxValue,
    })
      ? null
      : SALARY_RANGE_MESSAGE;
  }
  if (rangeKind === "experience") {
    const minExp = parsePlainBound(minValue);
    const maxExp = parsePlainBound(maxValue);
    return minExp != null && maxExp != null && minExp >= maxExp
      ? EXPERIENCE_RANGE_MESSAGE
      : null;
  }
  return null;
}
