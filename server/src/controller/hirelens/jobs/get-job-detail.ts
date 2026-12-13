import { jobDetailReadResponseSchema } from "@hirelens/contracts/rest-applications";
import { jobIdParamsSchema } from "@hirelens/contracts/rest-jobs";
import { buildJobDetailSummary } from "@services/application-reads/job-detail.service";
import { getJobWithOrgFlow } from "@services/application-submission/job-submit.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { respondWith } from "../../../utils/respond-with.util";

interface OrganisationSummary {
  organization_name?: string;
  profilePicture?: string;
  organizationProfiles?: Array<{
    organization_name?: string;
    profilePicture?: string;
  }>;
}

function resolveOrganisation(value: unknown): OrganisationSummary | null {
  if (value === null || typeof value !== "object") {
    return null;
  }
  const record = value as Partial<OrganisationSummary>;
  if (
    typeof record.organization_name === "string" ||
    typeof record.profilePicture === "string" ||
    Array.isArray(record.organizationProfiles)
  ) {
    return record as OrganisationSummary;
  }
  return null;
}

export const getJobDetail = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { job_id } = jobIdParamsSchema.parse(req.params);

    const jobDescription = await getJobWithOrgFlow(job_id);

    const rawOrganisation: unknown = jobDescription.organisationId;
    const organisation = resolveOrganisation(rawOrganisation);

    const jobRecord: Record<string, unknown> = { ...jobDescription };

    const jobDetailSummary = await buildJobDetailSummary(
      jobRecord,
      organisation
    );

    respondWith(
      res,
      jobDetailReadResponseSchema,
      {
        message: "Job Detail Summary Generated Successfully.",
        data: jobDetailSummary,
      },
      StatusCodes.OK
    );
  }
);
