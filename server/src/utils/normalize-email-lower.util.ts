export const normalizeEmailLower = (email: unknown): string => {
  if (typeof email !== "string") {
    return "";
  }
  return email.toLowerCase().trim().replace(/\s+/g, "");
};
