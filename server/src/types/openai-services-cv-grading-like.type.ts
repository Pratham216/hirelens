import type { CVProfileDetails } from "./openai-services-cv-profile-details.type";

export interface CVGradingLike {
  profile_details?: CVProfileDetails;
  experience?: unknown[];
  technicalSkills?: unknown[];
  education?: unknown[];
  softSkills?: unknown[];
  [key: string]: unknown;
}
