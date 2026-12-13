export const canParseUrl = (value: string, base?: string): boolean => {
  try {
    new URL(value, base);
    return true;
  } catch {
    return false;
  }
};
