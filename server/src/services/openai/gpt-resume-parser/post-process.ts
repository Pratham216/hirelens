import { enrichCandidateEmailFromRawText } from "../../../utils/enrich-candidate-email-from-raw-text.util";
import { enrichCandidateNameFromLinkedIn } from "../../../utils/enrich-candidate-name-from-linkedin.util";
import { enrichCandidateNameFromRawText } from "../../../utils/enrich-candidate-name-from-raw-text.util";
import { isFabricatedResumeParse } from "../../../utils/is-fabricated-resume-parse.util";
import type { ParsedResume } from "../utils/gpt-resume-post-processing/post-processor-types.util";
import { postProcessParsedResume } from "../utils/gpt-resume-post-processor.util";

export function applyPostProcessing(
  result: ParsedResume,
  rawText: string
): ParsedResume {
  postProcessParsedResume(result, rawText);

  if (result.resume?.About) {
    if (rawText?.trim()) {
      result.resume.About.Name = enrichCandidateNameFromRawText(
        result.resume.About.Name,
        rawText
      );
      const emailEnrichment = enrichCandidateEmailFromRawText(
        result.resume.About.Email,
        rawText
      );
      result.resume.About.Email = emailEnrichment.email;
    }
    result.resume.About.Name = enrichCandidateNameFromLinkedIn(
      result.resume.About.Name,
      result.resume.About.Linkedin
    );
  }
  return result;
}

export function isParseFabricated(
  result: Record<string, unknown> | ParsedResume,
  rawText: string | null | undefined,
  enabled: boolean
): boolean {
  if (!enabled) {
    return false;
  }
  return isFabricatedResumeParse(
    result as Parameters<typeof isFabricatedResumeParse>[0],
    rawText
  );
}
