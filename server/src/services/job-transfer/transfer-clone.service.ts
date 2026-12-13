import {
  createJobDescription,
  ensureJobCode,
  findJobDocByTitleAuthor,
  type JobDescriptionHydrated,
} from "@queries/job-description.queries";
import { saveCompanyScopedJob } from "@queries/save-company-scoped-job.queries";
import { findUserHrLeanByUserId } from "@queries/user-hr.queries";
import mongoose from "mongoose";
import { StatusCodes } from "../../constants/status-codes";
import type { OrganisationProfileFields } from "../../types/organisation-profile-fields.type";
import { httpError } from "../../utils/http-error.util";
import { ensureCompanyProfileOnOrganisation } from "../agency/ensure-company-profile-on-org.util";

type TransferJobDoc = JobDescriptionHydrated;

export async function getTransferringUserName(
  userId: string | undefined,
  fallbackName: string | undefined
): Promise<string> {
  if (userId) {
    const hr = await findUserHrLeanByUserId(userId).orFail();
    return `${hr.firstName} ${hr.lastName}`;
  }
  if (fallbackName) {
    return fallbackName;
  }
  await findUserHrLeanByUserId(userId).orFail();
  return "";
}

export async function getOrCreateClonedJob(
  originalJob: TransferJobDoc,
  targetUserId: mongoose.Types.ObjectId,
  targetUserOrganisationId: mongoose.Types.ObjectId,
  transferringUserName: string,
  loggedInEmail: string,
  loggedInUserId: string | undefined,
  sourceCompanyProfile: OrganisationProfileFields | null
): Promise<TransferJobDoc> {
  const ensuredProfile = await ensureCompanyProfileOnOrganisation(
    targetUserOrganisationId,
    sourceCompanyProfile
  );
  if (!ensuredProfile) {
    return Promise.reject(
      httpError(
        "The destination company could not be resolved",
        StatusCodes.CONFLICT
      )
    );
  }

  let targetJob = await findJobDocByTitleAuthor(
    originalJob.job_title,
    targetUserId
  );

  if (targetJob) {
    targetJob.transferredBy = {
      userId: loggedInUserId
        ? new mongoose.Types.ObjectId(loggedInUserId)
        : undefined,
      email: loggedInEmail,
      name: transferringUserName,
      transferredAt: new Date(),
    };
    if (ensuredProfile) {
      targetJob.organizationProfileId = ensuredProfile.profileId;
      targetJob.organizationProfileIndex = ensuredProfile.profileIndex;
      targetJob.organizationProfileName =
        ensuredProfile.organizationProfileName;
    }
    await saveCompanyScopedJob(targetJob);
  } else {
    const clonedJobData = {
      job_title: originalJob.job_title,
      job_description: originalJob.job_description,
      job_descp_file: originalJob.job_descp_file,
      min_experience: originalJob.min_experience,
      max_experience: originalJob.max_experience,
      experience_param: originalJob.experience_param,
      min_salary_range: originalJob.min_salary_range,
      max_salary_range: originalJob.max_salary_range,
      salary_param: originalJob.salary_param,
      should_salary_visible: originalJob.should_salary_visible,
      job_location: originalJob.job_location,
      job_type: originalJob.job_type,
      jdGrading: originalJob.jdGrading,
      total_marks: originalJob.total_marks,
      idealCandidateSummary: originalJob.idealCandidateSummary,
      criteriaQuestions: originalJob.criteriaQuestions,
      screeningQuestions: originalJob.screeningQuestions,
      aiInterviewEnabled: originalJob.aiInterviewEnabled,
      status: "active",
      added_by: targetUserId,
      organisationId: targetUserOrganisationId,
      organizationProfileId: ensuredProfile?.profileId,
      organizationProfileIndex: ensuredProfile?.profileIndex,
      organizationProfileName: ensuredProfile?.organizationProfileName,
      applied_applications: [],
      transferredBy: {
        userId: loggedInUserId
          ? new mongoose.Types.ObjectId(loggedInUserId)
          : undefined,
        email: loggedInEmail,
        name: transferringUserName,
        transferredAt: new Date(),
      },
    };

    targetJob = createJobDescription(clonedJobData);
    await ensureJobCode(targetJob);
    await saveCompanyScopedJob(targetJob);
  }

  return targetJob;
}

export function recordTransferHistory(
  originalJob: TransferJobDoc,
  targetUserId: mongoose.Types.ObjectId,
  targetEmail: string,
  targetName: string,
  copiedCount: number
): void {
  if (!originalJob.transferredTo) {
    originalJob.set("transferredTo", []);
  }

  if (originalJob.transferredTo) {
    originalJob.transferredTo.push({
      userId: targetUserId,
      email: targetEmail,
      name: targetName,
      count: copiedCount,
      transferredAt: new Date(),
    });
  }
}
