import { normalizeMobileNumbers } from "@hirelens/shared-utils/normalize-mobile-numbers";

const extractParserMobiles = (
  contentItem: Record<string, unknown> | null | undefined
): string[] => {
  if (!contentItem) {
    return [];
  }
  const resume = contentItem.resume as
    | { About?: { Mobile?: string[] | string | null } | null }
    | undefined;
  return normalizeMobileNumbers(resume?.About?.Mobile ?? null);
};

export const resolveApplicationContact = (
  contentItem: Record<string, unknown> | null | undefined,
  graderContact: string | null | undefined
): string | null => {
  const phones = normalizeMobileNumbers([
    ...extractParserMobiles(contentItem),
    graderContact,
  ]);
  return phones.length > 0 ? phones.join(", ") : null;
};
