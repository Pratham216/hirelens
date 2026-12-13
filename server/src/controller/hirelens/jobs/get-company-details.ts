import { companyDetailsResponseSchema } from "@hirelens/contracts/rest-applications";
import { jobIdParamsSchema } from "@hirelens/contracts/rest-jobs";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { getCompanyRecordFlow } from "../../../services/application-reads/job-reads.service";
import { signOrganisationImageFields } from "../../../services/aws-s3/sign-organisation-images.util";
import { buildCompanyDetails } from "../../../utils/build-company-details.util";

import { respondWith } from "../../../utils/respond-with.util";

export const getCompanyDetails = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { job_id } = jobIdParamsSchema.parse(req.params);

    const record = await getCompanyRecordFlow(job_id);

    const companyDetails = await signOrganisationImageFields(
      buildCompanyDetails(
        record.organisationProfile,
        record.jobCode,
        record.viewCount,
        record.totalApplications
      )
    );

    respondWith(
      res,
      companyDetailsResponseSchema,
      {
        message: "Company details fetched successfully!",
        data: companyDetails,
      },
      StatusCodes.OK
    );
  }
);
