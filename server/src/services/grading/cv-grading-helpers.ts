import { findApplicationForGrading } from "@queries/job-application.queries";
import { findJobLeanById } from "@queries/job-description.queries";
import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading-helpers-job-app-doc.type";
import type { RateCVForContentOptions } from "../../types/controller-hirelens-onboarding-utils-cv-grading-helpers-rate-cv-for-content-options.type";
import type { CVGradingLike } from "../../types/openai-services-cv-grading-like.type";
import { initialRateCV } from "../openai/initial-rate-cv.service";
import { extractUniqueSkills } from "./extract-unique-skills.util";

const getJobApplicationId = (jobApp: JobAppDoc | undefined): string =>
  jobApp?._id?.toString() || "";

const getUserId = (
  user: { _id?: { toString(): string } } | undefined
): string => user?._id?.toString() || "";

const resolveJobIdParam = (jobId: string | string[] | undefined): string => {
  if (Array.isArray(jobId)) {
    return jobId[0] ?? "";
  }
  return jobId ?? "";
};

export const rateCVForContent = async (
  options: RateCVForContentOptions
): Promise<CVGradingLike> => {
  const {
    content,
    index,
    jdGrading,
    isBulkUpload,
    jobApplications,
    req,
    currentTimeEpoch,
    gradingEngine,
    signal,
  } = options;

  const technicalSkill = extractUniqueSkills(content);

  const meta = isBulkUpload
    ? {
        jobApplicationId: getJobApplicationId(jobApplications[index]),
        isBulkUpload: true,
        isCreateInterviewByJdAndCv: false,
        userId: getUserId(req.user),
      }
    : null;
  if (meta) {
    return await initialRateCV({
      jdGrading,
      cvContent: JSON.stringify(content),
      technicalSkill,
      nowEpoch: currentTimeEpoch,
      gradingEngine,
      signal,
      meta,
    });
  }

  await findJobLeanById(resolveJobIdParam(req.params.job_id)).orFail();
  const requesterId = req.user?._id;
  if (!requesterId) {
    await findJobLeanById("000000000000000000000000").orFail();
  }

  const job_application_id = await findApplicationForGrading(
    resolveJobIdParam(req.params.job_id),
    requesterId
  ).orFail();

  return await initialRateCV({
    jdGrading,
    cvContent: JSON.stringify(content),
    technicalSkill,
    nowEpoch: currentTimeEpoch,
    gradingEngine,
    signal,
    meta: {
      jobApplicationId: job_application_id?._id?.toString() || "",
      isBulkUpload: false,
      isCreateInterviewByJdAndCv: false,
      userId: req.user?._id?.toString(),
    },
  });
};
