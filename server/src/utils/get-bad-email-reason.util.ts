const COMMON_PROVIDER_TRUNCATIONS = [
  /@gmail\.co$/i,
  /@googlemail\.co$/i,
  /@yahoo\.co$/i,
  /@hotmail\.co$/i,
  /@outlook\.co$/i,
  /@live\.co$/i,
  /@icloud\.co$/i,
  /@protonmail\.co$/i,
  /@rediffmail\.co$/i,
];

const PLACEHOLDER_EMAIL_DOMAINS = [
  /@example\.com$/i,
  /@email\.com$/i,
  /@test\.com$/i,
  /@domain\.com$/i,
  /@sample\.com$/i,
  /@placeholder\.com$/i,
];

const EMAIL_SHAPE_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type BadEmailReason =
  | "null"
  | "not_string"
  | "empty"
  | "invalid_shape"
  | "truncated_provider"
  | "placeholder_domain";

export function getBadEmailReason(
  email: string | null | undefined
): BadEmailReason | null {
  if (email === null || email === undefined) {
    return "null";
  }
  if (typeof email !== "string") {
    return "not_string";
  }

  const trimmed = email.trim();
  if (!trimmed) {
    return "empty";
  }
  if (!EMAIL_SHAPE_REGEX.test(trimmed)) {
    return "invalid_shape";
  }
  if (PLACEHOLDER_EMAIL_DOMAINS.some((re) => re.test(trimmed))) {
    return "placeholder_domain";
  }
  if (COMMON_PROVIDER_TRUNCATIONS.some((re) => re.test(trimmed))) {
    return "truncated_provider";
  }

  return null;
}
