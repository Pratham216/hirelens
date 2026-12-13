import { formatRelativeAppliedDate } from "@hirelens/shared-utils/date-utils";
import { CANDIDATE_TYPES } from "@/constants/candidate-filter-options.constants";
import type { Candidate, NameCellData } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import { formatExperienceSummaryForName } from "@/utils/map/experience";

export function buildNameCellData(
  candidate: Candidate,
  jobDetails: JobDetails | null
): NameCellData {
  const fullName = `${candidate.firstName} ${candidate.middleName ?? ""} ${
    candidate.lastName ?? ""
  }`.trim();

  return {
    displayName: fullName,
    experienceSummary: formatExperienceSummaryForName(candidate, jobDetails),
    id: candidate._id,
    sourceTag: getSourceLabel(candidate),
    score: candidate.screeningScore,
    appliedDate: candidate.createdAt
      ? formatRelativeAppliedDate(candidate.createdAt)
      : "Unknown date",
    email: candidate.email,
  };
}
function getSourceLabel(candidate: Candidate): string {
  if (candidate.isImported === true || candidate.sourcedFrom === "Job Import") {
    return "Imported";
  }
  return CANDIDATE_TYPES.UPLOADED;
}
