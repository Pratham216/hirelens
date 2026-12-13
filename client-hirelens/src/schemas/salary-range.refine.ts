const SALARY_CLEANUP_REGEX = /[₹,]/g;

export interface SalaryRangeFields {
  minSalary?: string | number | null;
  maxSalary?: string | number | null;
}

function parseSalaryBound(
  value: string | number | null | undefined
): number | null {
  if (value == null || value === "") {
    return null;
  }
  const parsed = Number.parseFloat(
    String(value).replace(SALARY_CLEANUP_REGEX, "").trim()
  );
  return Number.isNaN(parsed) ? null : parsed;
}

export const isSalaryRangeValid = (data: SalaryRangeFields): boolean => {
  const minSal = parseSalaryBound(data.minSalary);
  const maxSal = parseSalaryBound(data.maxSalary);

  if (minSal == null || maxSal == null) {
    return true;
  }

  return maxSal >= minSal;
};

export const SALARY_RANGE_MESSAGE =
  "Maximum salary must be greater than or equal to minimum salary.";
