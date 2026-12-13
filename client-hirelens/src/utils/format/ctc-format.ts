
const CURRENCY_AND_COMMA_REGEX = /[₹,]/g;
export const parseFormattedCTC = (value: string): string => {
  return value.replace(CURRENCY_AND_COMMA_REGEX, "");
};
