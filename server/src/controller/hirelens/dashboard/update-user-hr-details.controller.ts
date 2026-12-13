import { updateUserHrDetailsSchema } from "@hirelens/contracts/rest-dashboard";
import { updateUserHrDetailsResponseSchema } from "@hirelens/contracts/rest-hr-profile";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getHrProfileContextFlow } from "../../../services/hr-profile/hr-dashboard.service";
import {
  assertAgencyBrandingEditor,
  updateOrganisationWithS3Urls,
} from "../../../services/hr-profile/update-organisation.service";
import { parseProfileIndex } from "../../../utils/profile-index.util";
import { respondWith } from "../../../utils/respond-with.util";

export const updateUserHrDetails = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const body = updateUserHrDetailsSchema.parse(req.body);

    const context = await getHrProfileContextFlow(userId);
    assertAgencyBrandingEditor(context.role);

    const response = await updateOrganisationWithS3Urls({
      userHrOrganisationId: context.organisationId,
      profileIndex: parseProfileIndex(body.profileIndex),
      organization_name: body.organization_name,
      website: body.website,
      linkedIn: body.linkedIn,
      instagram: body.instagram,
      facebook: body.facebook,
      description: body.description,
      industry: body.industry,
      companySize: body.companySize,
      foundedIn: body.foundedIn,
      headquarters: body.headquarters,
      primaryColor: body.primaryColor,
      secondaryColor: body.secondaryColor,
      profilePictureUrl: body.profilePictureUrl,
      bannerImageUrl: body.bannerImageUrl,
    });

    respondWith(
      res,
      updateUserHrDetailsResponseSchema,
      response,
      StatusCodes.OK
    );
  }
);
