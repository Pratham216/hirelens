import { cvQueue } from "../../queues/cv-processing.queue-worker";
import { toBullJobId } from "../../queues/utils/bull-job-id.util";
import { buildQueueDefaultJobOptions } from "../../queues/utils/queue-reliability.util";
import type {
  JobAppDoc,
  QueueBackgroundJobOptions,
} from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { fingerprintHash } from "../../utils/fingerprint-hash.util";

function buildEnrichmentJobOptions(jobName: string): {
  delay: number;
  jobId: string;
} & ReturnType<typeof buildQueueDefaultJobOptions> {
  return {
    delay: 1 * 1000,
    jobId: toBullJobId(jobName),
    ...buildQueueDefaultJobOptions(),
  };
}

function buildEnrichmentDedupKey(
  application: JobAppDoc,
  fingerprintSource: unknown
): string {
  const rawJobId = application.jobId;
  const jobPart =
    typeof rawJobId === "string"
      ? rawJobId
      : (rawJobId as { toString?: () => string } | undefined)?.toString?.() ||
        application._id.toString();
  const hash = fingerprintHash(JSON.stringify(fingerprintSource ?? null));
  return `grade:${jobPart}:${hash}`;
}

export const queueBackgroundJobForApplication = async (
  options: QueueBackgroundJobOptions
): Promise<void> => {
  const {
    application,
    index,
    response,
    technicalSkillArray: technicalSkillArrayOpt,
    contentArray: contentArrayOpt,
    fileUrl: fileUrlOpt,
    jdGrading: jdGradingOpt,
    isBulkUpload: isBulkUploadOpt,
    req: reqOpt,
  } = options;
  const isBulkUpload = isBulkUploadOpt === true;
  if (!(isBulkUpload || (!isBulkUpload && index === 0))) {
    return;
  }

  const cvContentFingerprint =
    typeof contentArrayOpt[index] === "string"
      ? (contentArrayOpt[index] as string)
      : JSON.stringify(contentArrayOpt[index] ?? null);
  const jobName = buildEnrichmentDedupKey(application, {
    cvContent: cvContentFingerprint,
    cvUrl: typeof fileUrlOpt[index] === "string" ? fileUrlOpt[index] : null,
  });
  await cvQueue.add(
    jobName,
    {
      JDGrading: jdGradingOpt,
      finalCVGrading: response,
      job_application_id: application._id.toString(),
      technical_skill: technicalSkillArrayOpt[index] || [],
      _isBulkUpload: isBulkUpload,
      isCreateInterviewByJDandCV: false,
      _cvContent: JSON.stringify(contentArrayOpt[index]),
      userId:
        typeof reqOpt.user?._id === "string"
          ? reqOpt.user._id
          : reqOpt.user?._id?.toString() || "",
      jdUrl: undefined,
      cvUrl:
        typeof fileUrlOpt[index] === "string" ? fileUrlOpt[index] : undefined,
    },
    buildEnrichmentJobOptions(jobName)
  );
};
