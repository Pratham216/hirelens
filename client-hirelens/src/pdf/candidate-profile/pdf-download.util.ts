import type { CandidateData } from "@/types/candidate-profile";

const FILENAME_SAFE_CHARS_REGEX = /[^a-zA-Z0-9\s]/g;
const SPACES_TO_UNDERSCORE_REGEX = /\s+/g;

export function buildCandidateReportFilename(
  candidateData: CandidateData
): string {
  const candidateName =
    candidateData?.name
      ?.replace(FILENAME_SAFE_CHARS_REGEX, "")
      .replace(SPACES_TO_UNDERSCORE_REGEX, "_") || "Unknown_Candidate";
  return `HireLens_${candidateName}.pdf`;
}
