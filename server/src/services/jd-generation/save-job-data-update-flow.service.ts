import { saveDocument } from "@queries/cross-model/transactions.queries";
import {
  canUseLegacyProfileIndex,
  resolveOrganizationProfile,
  resolveOrganizationProfileById,
  verifyJobUpdateAccess,
} from "@queries/job-description-job-posting.queries";
import { findOrganisationLeanTypedById } from "@queries/organisation.queries";
import { saveCompanyScopedJob } from "@queries/save-company-scoped-job.queries";
import { StatusCodes } from "../../constants/status-codes";
import { httpError } from "../../utils/http-error.util";

import { mergeJdGradingWithExisting } from "../job-posting/jd-grading.service";
import {
  prepareJobUpdateData,
  updateJobFields,
} from "../job-posting/job-update-payload.service";

function hasDraftContent(body: Record<string, unknown>): boolean {
  return (
    body.inputData !== undefined ||
    body.generatedJD !== undefined ||
    body.processedCriteriaData !== undefined ||
    body.processedJDUploadData !== undefined ||
    typeof body.plainTextJD === "string"
  );
}

async function saveDraftContent(
  existingJob: Awaited<ReturnType<typeof verifyJobUpdateAccess>>["existingJob"],
  body: Record<string, unknown>
): Promise<string> {
  const draft = existingJob.draft;
  const nextDraft: Record<string, unknown> = { ...(draft ?? {}) };
  for (const key of [
    "inputData",
    "generatedJD",
    "processedCriteriaData",
    "processedJDUploadData",
  ] as const) {
    if (body[key] !== undefined) {
      nextDraft[key] = body[key];
    }
  }
  if (typeof body.plainTextJD === "string") {
    nextDraft.plainTextJD = body.plainTextJD;
  }
  nextDraft.version =
    typeof draft?.version === "number" ? draft.version + 1 : 1;
  existingJob.set("draft", nextDraft);
  existingJob.markModified("draft");
  await saveDocument(existingJob);
  return existingJob._id.toString();
}

export async function runUpdateJobDataFlow(input: {
  jobId: string;
  body: Record<string, unknown>;
  userId: unknown;
}): Promise<string> {
  const { jobId, body, userId } = input;

  const { existingJob } = await verifyJobUpdateAccess(jobId, userId);
  if (existingJob.status === "drafted" && hasDraftContent(body)) {
    return saveDraftContent(existingJob, body);
  }

  const {
    requestedOrganizationProfileIndex,
    requestedOrganizationProfileId,
    jdDataPayload,
    screeningCriteriaDataPayload,
    newJdGrading,
    totalMarks,
    idealCandidateSummary,
  } = prepareJobUpdateData(body);
  const organisationDoc = await findOrganisationLeanTypedById<
    Record<string, unknown>
  >(existingJob.organisationId).orFail();
  if (
    !requestedOrganizationProfileId &&
    requestedOrganizationProfileIndex !== null &&
    !canUseLegacyProfileIndex(organisationDoc)
  ) {
    return Promise.reject(
      httpError(
        "Select a company using its stable ID; refresh and try again",
        StatusCodes.CONFLICT
      )
    );
  }
  const legacyProfile =
    requestedOrganizationProfileIndex === null
      ? null
      : resolveOrganizationProfile(
          organisationDoc,
          requestedOrganizationProfileIndex
        );
  const selectedProfile = requestedOrganizationProfileId
    ? resolveOrganizationProfileById(
        organisationDoc,
        requestedOrganizationProfileId
      )
    : legacyProfile;
  if (requestedOrganizationProfileId && !selectedProfile) {
    return Promise.reject(
      httpError(
        "Selected company profile no longer exists",
        StatusCodes.CONFLICT
      )
    );
  }

  const finalIdealCandidateSummary =
    idealCandidateSummary && idealCandidateSummary.trim() !== ""
      ? idealCandidateSummary
      : existingJob.idealCandidateSummary || "";

  const mergedJdGrading = mergeJdGradingWithExisting(
    newJdGrading,
    existingJob.jdGrading
  );

  updateJobFields(
    existingJob,
    jdDataPayload,
    mergedJdGrading,
    totalMarks,
    finalIdealCandidateSummary,
    screeningCriteriaDataPayload
  );
  if (selectedProfile) {
    existingJob.organizationProfileId = selectedProfile.profileId;
    existingJob.organizationProfileIndex = selectedProfile.profileIndex;
    existingJob.organizationProfileName = selectedProfile.profileName ?? "";
  }

  await saveCompanyScopedJob(existingJob);

  return existingJob._id.toString();
}
