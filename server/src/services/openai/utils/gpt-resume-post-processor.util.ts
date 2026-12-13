import { enrichExperienceDurationFromRawText } from "../../../utils/enrich-experience-duration-from-raw-text.util";
import { normalizeAboutFields } from "../../../utils/normalize-about-fields.util";
import { cleanParsedData } from "./gpt-resume-post-processing/data-cleaning.util";
import {
  processExperienceLists,
  routeWorkAndInternships,
} from "./gpt-resume-post-processing/experience-processing.util";
import { cleanRedundantMisc } from "./gpt-resume-post-processing/personal-details-filtering.util";
import type { ParsedResume } from "./gpt-resume-post-processing/post-processor-types.util";
import { aggregateCandidateSkills } from "./gpt-resume-post-processing/skills-aggregation.util";
import {
  calculateTotalInternshipExperience,
  calculateTotalWorkExperience,
} from "./gpt-resume-post-processing/timeline-duration.util";
import {
  isValidUrl,
  syncWeblinksAndLinkedIn,
} from "./gpt-resume-post-processing/weblink-validation.util";

export function postProcessParsedResume(
  result: ParsedResume,
  rawText?: string | null
): void {
  if (!result?.resume) {
    return;
  }

  cleanParsedData(result.resume);

  normalizeAboutFields(result);

  routeWorkAndInternships(result);

  processExperienceLists(result);

  if (rawText?.trim()) {
    enrichExperienceDurationFromRawText(
      result.resume.WorkExperience || [],
      rawText
    );
    enrichExperienceDurationFromRawText(
      result.resume.Internships || [],
      rawText
    );
  }

  calculateTotalWorkExperience(result);
  calculateTotalInternshipExperience(result);

  aggregateCandidateSkills(result);

  syncWeblinksAndLinkedIn(result);

  if (result.resume.CandidateOverall?.Certificates) {
    for (const cert of result.resume.CandidateOverall.Certificates) {
      if (cert.url && !isValidUrl(cert.url)) {
        cert.url = null;
      }
    }
  }

  cleanRedundantMisc(result);
}
