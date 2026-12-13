export const extractParserAboutName = (
  contentItem: Record<string, unknown> | null | undefined
): string | null => {
  if (!contentItem) {
    return null;
  }

  const resume = contentItem.resume as
    | { About?: { Name?: string | null } | null }
    | undefined;
  const name = resume?.About?.Name;
  return typeof name === "string" ? name : null;
};
