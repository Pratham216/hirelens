import {
  createJobDescription,
  ensureJobCode,
} from "@queries/job-description.queries";
import {
  resolveJobPostingContext,
  verifyJobUpdateAccess,
} from "@queries/job-description-job-posting.queries";
import { saveCompanyScopedJob } from "@queries/save-company-scoped-job.queries";

import { assertCanCreateJobPosting } from "../job-posting/assert-job-posting-limit.util";
import {
  buildJobDescriptionToSave,
  extractJobPostingPayload,
  prepareNormalizedGrading,
  validateJobData,
} from "../job-posting/job-create-payload.service";

export async function runPostJobDataFlow(input: {
  body: Record<string, unknown>;
  userId: unknown;
}): Promise<string> {
  const { body, userId } = input;
  const {
    jdDataPayload,
    screeningCriteriaDataPayload,
    jdGrading,
    requestedOrganizationProfileIndex,
    requestedOrganizationProfileId,
  } = extractJobPostingPayload(body);

  const { newJdGrading, totalMarks, idealCandidateSummary } =
    prepareNormalizedGrading(jdGrading);

  validateJobData(jdDataPayload);

  const { userHr, profileIndex, profileName, profileId } =
    await resolveJobPostingContext(
      userId,
      requestedOrganizationProfileIndex,
      requestedOrganizationProfileId
    );

  const jobDescriptionToSave = buildJobDescriptionToSave({
    userHr,
    userId,
    jdData: jdDataPayload,
    organizationProfileId: profileId,
    organizationProfileIndex: profileIndex,
    organizationProfileName: profileName,
    newJdGrading,
    totalMarks,
    idealCandidateSummary,
    screeningCriteriaData: screeningCriteriaDataPayload,
  });

  const draftId =
    typeof body.draftId === "string" && body.draftId.trim().length > 0
      ? body.draftId
      : undefined;
  if (draftId) {
    const { existingJob } = await verifyJobUpdateAccess(draftId, userId);
    if (existingJob.status !== "drafted") {
      return existingJob._id.toString();
    }
    await assertCanCreateJobPosting(userId);
    Object.assign(existingJob, jobDescriptionToSave);
    existingJob.status = "active";
    await ensureJobCode(existingJob);
    await saveCompanyScopedJob(existingJob);

    return existingJob._id.toString();
  }

  await assertCanCreateJobPosting(userId);

  const jobDescriptionModel = createJobDescription(jobDescriptionToSave);
  await ensureJobCode(jobDescriptionModel);
  await saveCompanyScopedJob(jobDescriptionModel);

  return jobDescriptionModel._id.toString();
}
