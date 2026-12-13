export const ensureAbsoluteUrl = (
  url: string | undefined | null | unknown
): string => {
  if (typeof url !== "string") {
    return "";
  }
  const trimmedUrl = url.trim();
  if (
    trimmedUrl.startsWith("http://") ||
    trimmedUrl.startsWith("https://") ||
    trimmedUrl.startsWith("mailto:") ||
    trimmedUrl.startsWith("tel:")
  ) {
    return trimmedUrl;
  }
  return `https://${trimmedUrl}`;
};
