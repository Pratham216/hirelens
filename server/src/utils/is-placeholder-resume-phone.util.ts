export const EXACT_FAKE_PHONES = new Set([
  "9876543210",
  "1234567890",
  "0123456789",
  "9999999999",
  "8888888888",
  "7777777777",
  "6666666666",
  "1111111111",
  "0000000000",
  "9701111111",
  "992211133",
  "9922111333",
]);

export const DIGITS_ONLY_REGEX = /\D/g;

export const PAIRED_REPEATING_DIGITS_REGEX = /^(\d)\1+(\d)\2+(\d)\3+/;

export function phoneDigitVariants(digits: string): string[] {
  const variants = [digits];
  if (digits.startsWith("91") && digits.length >= 10 && digits.length <= 13) {
    variants.push(digits.slice(2));
  }
  if (digits.startsWith("0") && digits.length >= 9 && digits.length <= 11) {
    variants.push(digits.slice(1));
  }
  return variants;
}

export function isPlaceholderResumePhone(phone: string): boolean {
  const digits = phone.replace(DIGITS_ONLY_REGEX, "");
  if (digits.length < 8) {
    return false;
  }

  for (const national of phoneDigitVariants(digits)) {
    if (EXACT_FAKE_PHONES.has(national)) {
      return true;
    }

    const unique = new Set(national.split(""));
    if (unique.size <= 2 && national.length >= 9) {
      return true;
    }

    if (PAIRED_REPEATING_DIGITS_REGEX.test(national) && unique.size <= 4) {
      return true;
    }
  }

  return false;
}
