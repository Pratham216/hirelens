import { captureError } from "@/services/analytics";
import type { CandidateData } from "@/types/candidate-profile";

export function validatePdfGenerationInputs(
  candidateData: CandidateData
): string | null {
  if (!candidateData) {
    return "Candidate data is required";
  }

  return null;
}

export function logPdfGenerationError(
  error: unknown,
  candidateData: CandidateData | null
): void {
  captureError(error, {
    method: "logPdfGenerationError",
    candidateName: candidateData?.name,
  });
}
