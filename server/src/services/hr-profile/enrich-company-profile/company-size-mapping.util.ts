function extractMaxNumericValue(str: string): number | null {
  const digits = str.match(/\d+/g);
  if (!digits || digits.length === 0) {
    return null;
  }
  const nums = digits
    .map((d) => Number.parseInt(d, 10))
    .filter((n) => !Number.isNaN(n));
  return nums.length > 0 ? Math.max(...nums) : null;
}

function mapEmployeeCountToBracket(maxNum: number): string {
  if (maxNum <= 10) {
    return "2-10 Employees";
  }
  if (maxNum <= 50) {
    return "11-50 Employees";
  }
  if (maxNum <= 200) {
    return "51-200 Employees";
  }
  return "200+ Employees";
}

function mapTextRangeToBracket(str: string): string | null {
  if (str.includes("200+") || str.includes("201")) {
    return "200+ Employees";
  }
  if (str.includes("51-200") || str.includes("51 to 200")) {
    return "51-200 Employees";
  }
  if (str.includes("11-50") || str.includes("11 to 50")) {
    return "11-50 Employees";
  }
  if (str.includes("2-10") || str.includes("1-10")) {
    return "2-10 Employees";
  }
  return null;
}

export function mapToCompanySizeOption(
  countOrRange: string | number | undefined
): string | null {
  if (!countOrRange) {
    return null;
  }
  const str = String(countOrRange).toLowerCase().trim();
  if (!str) {
    return null;
  }
  const maxNum = extractMaxNumericValue(str);
  if (maxNum !== null) {
    return mapEmployeeCountToBracket(maxNum);
  }
  return mapTextRangeToBracket(str);
}
