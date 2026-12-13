import { normalizeAboutFields } from "../../utils/normalize-about-fields.util";
import { whiteTableService } from "../external/adapters/whitetable-external.adapter";
import type { ParsedResume } from "../openai/utils/gpt-resume-post-processing/post-processor-types.util";
import {
  calculateTotalInternshipExperience,
  calculateTotalWorkExperience,
} from "../openai/utils/gpt-resume-post-processing/timeline-duration.util";

export async function parseResumeWithWhiteTableOnly(
  fileUrl: string
): Promise<ParsedResume> {
  const parsed = await whiteTableService.parseResume(fileUrl);
  normalizeAboutFields(parsed);
  calculateTotalWorkExperience(parsed);
  calculateTotalInternshipExperience(parsed);
  return parsed;
}
