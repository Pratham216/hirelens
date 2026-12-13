import { isCvProcessingSummaryReady } from "./is-cv-processing-summary-ready.util";
import { pickDefined, slimmedOrUndefined } from "./slim-cv-grading-skill.util";

type ProfileDetailsSource = Record<string, unknown>;

const LIST_PROFILE_KEYS = [
  "college",
  "name",
  "email",
  "education_degree_and_field_name",
] as const;

function pickProfileDetailsForList(
  profileDetails: ProfileDetailsSource | undefined
): ProfileDetailsSource | undefined {
  if (!profileDetails) {
    return undefined;
  }

  const slim = pickDefined(profileDetails, LIST_PROFILE_KEYS);

  const summary = profileDetails.summary;
  if (Array.isArray(summary) && summary.length > 0) {
    slim.summary = [summary[0]];
  }

  return slimmedOrUndefined(slim);
}

export function slimCvGradingForJobList(
  cvGrading: unknown
): Record<string, unknown> | undefined {
  if (cvGrading == null || typeof cvGrading !== "object") {
    return undefined;
  }

  const source = cvGrading as Record<string, unknown>;
  const rawProfileDetails = source.profile_details as
    | ProfileDetailsSource
    | undefined;

  const processingSummaryReady = isCvProcessingSummaryReady(
    rawProfileDetails?.summary
  );

  const profileDetails = pickProfileDetailsForList(rawProfileDetails);

  const slim = pickDefined(source, [
    "backgroundProcessingCompleted",
    "backgroundProcessingFailed",
  ]);

  if (processingSummaryReady) {
    slim.processingSummaryReady = true;
  }
  if (profileDetails) {
    slim.profile_details = profileDetails;
  }

  return slimmedOrUndefined(slim);
}
