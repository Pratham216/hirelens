import {
  createJobApplication,
  insertManyJobApplications,
} from "@queries/job-application.queries";
import { resolveJobOrganisationId } from "@queries/job-description.queries";
import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";

export const processBulkUploadApplications = async (
  contentArray: Record<string, unknown>[],
  fileUrl: unknown[],
  job_id: string,
  stage: unknown,
  sourcedFrom?: unknown
): Promise<JobAppDoc[]> => {
  const organisationId = await resolveJobOrganisationId(job_id);
  const jobApplications = contentArray.map((_content: unknown, index: number) =>
    createJobApplication({
      jobId: job_id,
      organisationId,
      isBulkUploadApplication: true,
      stage,
      sourcedFrom: sourcedFrom || null,
      firstName: null,
      lastName: null,
      resume: fileUrl[index],
    })
  );

  return insertManyJobApplications(jobApplications);
};
