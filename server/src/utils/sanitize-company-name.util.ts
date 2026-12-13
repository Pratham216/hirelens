export const sanitizeCompanyName = (name?: string | null): string => {
  if (!name) {
    return "";
  }
  if (name.startsWith("Default Organisation for UserHr")) {
    return "";
  }
  if (name.toLowerCase() === "unknown company") {
    return "";
  }
  return name;
};
