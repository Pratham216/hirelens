import { enrichCompanySchema } from "@hirelens/contracts/rest-dashboard";
import { enrichCompanyResponseSchema } from "@hirelens/contracts/rest-hr-profile";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import {
  enrichHrCompanyProfile,
  resolveEnrichmentLinkedIn,
} from "../../../services/hr-profile/company-enrichment.service";
import {
  getHrOrganisationSnapshotFlow,
  getHrProfileContextFlow,
} from "../../../services/hr-profile/hr-dashboard.service";
import { parseProfileIndex } from "../../../utils/profile-index.util";
import { respondWith } from "../../../utils/respond-with.util";

export const enrichCompanyController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const body = enrichCompanySchema.parse(req.body);

    const context = await getHrProfileContextFlow(userId);
    const profileIndex = parseProfileIndex(body.profileIndex);
    const targetLinkedIn = resolveEnrichmentLinkedIn(
      body.companyLinkedIn,
      context.organisation.companyLinkedin ?? context.organisation.linkedIn
    );

    await enrichHrCompanyProfile(
      context.organisationId,
      targetLinkedIn,
      profileIndex
    );

    const updatedOrg = await getHrOrganisationSnapshotFlow(
      context.organisationId
    );

    respondWith(
      res,
      enrichCompanyResponseSchema,
      {
        message: "Company profile enriched successfully",
        data: updatedOrg,
        statusCode: StatusCodes.OK,
      },
      StatusCodes.OK
    );
  }
);
