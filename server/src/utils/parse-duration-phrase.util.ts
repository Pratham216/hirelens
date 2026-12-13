export interface DurationYearsMonths {
  years: number;
  month: number;
}

const YEARS_AND_MONTHS_REGEX =
  /(\d+)\s*(?:years?|yrs?\.?)\s*(?:and\s*)?(\d+)\s*(?:months?|mos?\.?)/i;
const DECIMAL_YEARS_REGEX = /(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?\.?)/i;
const MONTHS_ONLY_REGEX = /(\d+)\+?\s*(?:months?|mos?\.?)/i;

export const parseDurationPhrase = (
  text: string | null | undefined
): DurationYearsMonths | null => {
  if (!text?.trim()) {
    return null;
  }

  const yearsAndMonths = text.match(YEARS_AND_MONTHS_REGEX);
  if (yearsAndMonths) {
    const years = Number.parseInt(yearsAndMonths[1], 10);
    const month = Number.parseInt(yearsAndMonths[2], 10);
    if (years >= 0 && month >= 0) {
      return { years, month };
    }
  }

  const decimalYears = text.match(DECIMAL_YEARS_REGEX);
  if (decimalYears) {
    const totalMonths = Math.round(Number.parseFloat(decimalYears[1]) * 12);
    if (totalMonths > 0) {
      return {
        years: Math.floor(totalMonths / 12),
        month: totalMonths % 12,
      };
    }
  }

  const monthsOnly = text.match(MONTHS_ONLY_REGEX);
  if (monthsOnly) {
    const totalMonths = Number.parseInt(monthsOnly[1], 10);
    if (totalMonths > 0) {
      return {
        years: Math.floor(totalMonths / 12),
        month: totalMonths % 12,
      };
    }
  }

  return null;
};
