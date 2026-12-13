import type { JobPostingResponse } from "@hirelens/contracts/rest-onboarding";
import { captureError } from "@/services/analytics";
import {
  createJobPosting,
  updateJobPosting,
} from "@/services/job-posting-service";
import { prepareJobPostingData } from "@/services/job-posting-submission/prepare-job-posting-data.util";
import { validateJobPostingData } from "@/services/job-posting-submission/validate-job-posting-data.util";
import type {
  JobPostingSubmissionData,
  JobPostingSubmissionResult,
} from "@/types/job";
import { jobDetailPathFor } from "@/utils/validate/links";
export async function submitJobPosting(
  data: JobPostingSubmissionData,
  jobId?: string,
  draftId?: string,
  options: { isDuplicate?: boolean } = {}
): Promise<JobPostingSubmissionResult> {
  const validationError = validateJobPostingData(data);
  if (validationError) {
    return {
      success: false,
      error: validationError,
    };
  }

  const dataToSend = {
    ...prepareJobPostingData(data),
    ...(options.isDuplicate ? { isDuplicate: true } : {}),
  };

  const postJobPosting = (): Promise<JobPostingResponse> => {
    if (jobId) {
      return updateJobPosting(jobId, dataToSend);
    }
    if (draftId) {
      return createJobPosting({ ...dataToSend, draftId });
    }
    return createJobPosting(dataToSend);
  };

  return await postJobPosting().then(
    (response: JobPostingResponse) => {
      const link = jobDetailPathFor(response.data);

      return {
        success: true,
        link,
        jobId: String(response.data),
      };
    },
    (error: unknown) => {
      captureError(error, { method: "submitJobPosting" });

      return {
        success: false,
        error: jobId
          ? "Failed to update job posting. Please check the console for details."
          : "Failed to create job posting. Please check the console for details.",
      };
    }
  );
}
