import { formatMoneyInput } from "@hirelens/shared-utils/money";
import { parseFormattedCTC } from "@/utils/format/ctc-format";

export const formatSalaryWithRupeeAndCommas = (value: string): string => {
  const formatted = formatMoneyInput(value);
  return formatted ? `₹${formatted}` : "";
};

export const convertCTCToNumber = (
  ctcValue: string | number
): string | number => {
  if (typeof ctcValue === "string") {
    if (ctcValue === "") {
      return "";
    }
    return Number(parseFormattedCTC(ctcValue));
  }
  return ctcValue;
};

