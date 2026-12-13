const PHONE_SPLIT_REGEX = /[,;/|]+/;
const NON_DIGIT_REGEX = /\D/g;

export const normalizeMobileNumbers = (
  values: (string | null | undefined)[] | string | null | undefined
): string[] => {
  let list: (string | null | undefined)[];
  if (Array.isArray(values)) {
    list = values;
  } else if (values) {
    list = [values];
  } else {
    list = [];
  }

  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of list) {
    if (!value || typeof value !== "string") {
      continue;
    }

    const parts = value
      .split(PHONE_SPLIT_REGEX)
      .map((part) => part.trim())
      .filter(Boolean);

    for (const part of parts) {
      const digits = part.replace(NON_DIGIT_REGEX, "");
      if (digits.length < 7 || seen.has(digits)) {
        continue;
      }
      seen.add(digits);
      result.push(part);
    }
  }

  return result;
};
