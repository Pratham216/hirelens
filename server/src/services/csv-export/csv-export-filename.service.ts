import { sanitizeHeaderFilename } from "../../utils/csv-filename.util";

export function buildJobCsvFilename(
  jobTitle: string | null | undefined,
  stageFilter: string | null | undefined
): string {
  const normalizedStage =
    stageFilter && stageFilter.length > 0
      ? stageFilter.toLowerCase()
      : "all candidates";
  const safeTitle =
    typeof jobTitle === "string" && jobTitle.trim().length > 0
      ? jobTitle.trim()
      : "job";
  const rawName = `hirelens_${safeTitle}_${normalizedStage}.csv`;
  return sanitizeHeaderFilename(rawName);
}
