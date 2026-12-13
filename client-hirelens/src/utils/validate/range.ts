import type { Range } from "@/types/candidate";

export function isRangeInvalid(range: Range | undefined): boolean {
  if (!range) {
    return false;
  }
  const { min, max } = range;
  if (min === "" || max === "" || min === undefined || max === undefined) {
    return false;
  }
  const minNum = Number(min);
  const maxNum = Number(max);
  return !(Number.isNaN(minNum) || Number.isNaN(maxNum)) && minNum > maxNum;
}

export function validateMinMaxRange(
  range: Range | undefined,
  fieldLabel: string
): string | null {
  if (!range) {
    return null;
  }
  const { min, max } = range;
  if (min === "" || max === "" || min === undefined || max === undefined) {
    return null;
  }
  const minNum = Number(min);
  const maxNum = Number(max);
  if (!(Number.isNaN(minNum) || Number.isNaN(maxNum)) && minNum > maxNum) {
    return `Minimum ${fieldLabel.toLowerCase()} cannot exceed maximum`;
  }
  return null;
}

export function sanitizeNumericInput(val: string): string {
  return val.replace(/[^0-9.]/g, "").replace(/(\..*?)\..*/g, "$1");
}
