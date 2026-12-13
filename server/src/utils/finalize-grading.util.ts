import type { UnknownRecord } from "../types/common-unknown-record.type";
import type { CVGradingLike } from "../types/openai-services-cv-grading-like.type";
import { deduplicateSkills } from "./candidate-report-unique-skill-algo/deduplicate-skills";

const asRecord = (value: unknown): UnknownRecord =>
  typeof value === "object" && value !== null ? (value as UnknownRecord) : {};

const PENDING_SUMMARY =
  "Initial CV analysis completed. Detailed summary will be generated in some time.";

export function finalizeGrading(
  jdGrading: unknown,
  rating: unknown,
  technicalSkill: string[]
): CVGradingLike {
  const ratingRecord = asRecord(rating) as CVGradingLike;
  if (ratingRecord?.profile_details) {
    ratingRecord.profile_details.technical_skill = technicalSkill;
  }

  const finalCVGrading = deduplicateSkills(
    asRecord(jdGrading),
    asRecord(ratingRecord)
  ) as CVGradingLike;

  const cvGrading = asRecord(finalCVGrading) as CVGradingLike;
  if (cvGrading?.profile_details && !cvGrading.profile_details.summary) {
    cvGrading.profile_details.summary = [PENDING_SUMMARY];
  }
  return finalCVGrading;
}
