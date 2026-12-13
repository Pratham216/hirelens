export type CsvValue = string | number | null | undefined;

const CSV_NEEDS_QUOTES_REGEX = /[",\n\r]/;
const CSV_QUOTE_REGEX = /"/g;

const CSV_FORMULA_PREFIX_REGEX = /^[=+\-@]/;

const csvEscape = (value: CsvValue): string => {
  const str = value === null || value === undefined ? "N/A" : String(value);
  const safe = CSV_FORMULA_PREFIX_REGEX.test(str) ? `'${str}` : str;

  if (CSV_NEEDS_QUOTES_REGEX.test(safe)) {
    return `"${safe.replace(CSV_QUOTE_REGEX, '""')}"`;
  }
  return safe;
};

export const joinRow = (cols: CsvValue[]): string =>
  cols.map(csvEscape).join(",");
